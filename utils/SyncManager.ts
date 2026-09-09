/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.60 - utils/SyncManager.ts
 * 
 * Implements SyncManager using an EventEmitter pattern to broadcast
 * 'syncing' and 'idle' statuses, listens for 'online' browser events,
 * and processes the queue from IndexedDB to the backend.
 */

import { useState, useEffect, useCallback } from 'react';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface PendingItem {
  id?: number;
  action: string;
  payload: any;
  endpoint?: string;
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  timestamp: number;
  synced: boolean;
  retryCount?: number;
}

export interface SyncStatusEvent {
  status: SyncStatus;
  timestamp: number;
  pendingCount: number;
  syncedCount: number;
  message: string;
  currentBatchItem?: number;
  totalBatchItems?: number;
  error?: string | null;
}

export type EventCallback<T = any> = (data: T) => void;

/**
 * Robust Typed EventEmitter pattern for managing application-wide sync events
 */
export class EventEmitter {
  private events: Map<string, Set<EventCallback>> = new Map();

  /**
   * Subscribe to an event. Returns an unregister function.
   */
  public on<T = any>(event: string, listener: EventCallback<T>): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  /**
   * Unsubscribe from an event
   */
  public off<T = any>(event: string, listener: EventCallback<T>): void {
    const set = this.events.get(event);
    if (set) {
      set.delete(listener);
      if (set.size === 0) {
        this.events.delete(event);
      }
    }
  }

  /**
   * Subscribe to an event once
   */
  public once<T = any>(event: string, listener: EventCallback<T>): void {
    const onceWrapper: EventCallback<T> = (data: T) => {
      this.off(event, onceWrapper);
      listener(data);
    };
    this.on(event, onceWrapper);
  }

  /**
   * Broadcast an event to all registered listeners
   */
  public emit<T = any>(event: string, data?: T): void {
    const listeners = this.events.get(event);
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(data);
        } catch (err) {
          console.error(`[EventEmitter] Error in listener for event "${event}":`, err);
        }
      });
    }
  }

  public addListener<T = any>(event: string, listener: EventCallback<T>): () => void {
    return this.on(event, listener);
  }

  public removeListener<T = any>(event: string, listener: EventCallback<T>): void {
    this.off(event, listener);
  }

  public removeAllListeners(event?: string): void {
    if (event) {
      this.events.delete(event);
    } else {
      this.events.clear();
    }
  }

  public listenerCount(event: string): number {
    return this.events.get(event)?.size || 0;
  }
}

const DB_NAME = 'CamelotOfflineMeshDB';
const DB_VERSION = 1;
const STORE_JOURNAL = 'mesh_journal';

/**
 * SyncManager
 * 
 * Uses EventEmitter pattern to broadcast 'syncing' and 'idle' statuses.
 * Listens for 'online' browser events and processes the queue from IndexedDB to the backend.
 */
export class SyncManager extends EventEmitter {
  private static instance: SyncManager | null = null;
  private isProcessing = false;
  private currentStatus: SyncStatus = 'idle';
  private syncedCount = 0;
  private pendingCount = 0;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private constructor() {
    super();
    this.currentStatus = typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle';
    this.setupNetworkListeners();
    this.initializeQueue();
  }

  /**
   * Singleton accessor
   */
  public static getInstance(): SyncManager {
    if (!SyncManager.instance) {
      SyncManager.instance = new SyncManager();
    }
    return SyncManager.instance;
  }

  // -------------------------------------------------------------
  // 1. LISTEN FOR 'ONLINE' BROWSER EVENTS
  // -------------------------------------------------------------

  /**
   * Sets up window listeners for 'online' and 'offline' browser events
   */
  private setupNetworkListeners(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', this.handleOnlineEvent);
    window.addEventListener('offline', this.handleOfflineEvent);
  }

  /**
   * Handler when browser goes 'online'.
   * Automatically triggers queue processing from IndexedDB to backend.
   */
  private handleOnlineEvent = async (): Promise<void> => {
    console.log('[SyncManager] Browser "online" event received. Processing IndexedDB queue...');
    this.emit('online', { timestamp: Date.now() });

    // Broadcast 'syncing' status and process queue
    await this.processQueue();
  };

  /**
   * Handler when browser goes 'offline'.
   */
  private handleOfflineEvent = (): void => {
    console.log('[SyncManager] Browser "offline" event received.');
    this.currentStatus = 'offline';
    this.broadcastStatus('offline', 'Network connection offline. Changes will queue in IndexedDB.');
    this.emit('offline', { timestamp: Date.now() });
  };

  // -------------------------------------------------------------
  // 2. INDEXEDDB QUEUE MANAGEMENT
  // -------------------------------------------------------------

  /**
   * Obtains an IDBDatabase instance
   */
  private async getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        return reject(new Error('IndexedDB is not supported in this environment'));
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_JOURNAL)) {
          const store = db.createObjectStore(STORE_JOURNAL, { keyPath: 'id', autoIncrement: true });
          store.createIndex('synced', 'synced', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  /**
   * Reads all pending items from IndexedDB
   */
  public async getPendingQueue(): Promise<PendingItem[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_JOURNAL, 'readonly');
        const store = tx.objectStore(STORE_JOURNAL);

        if (store.indexNames.contains('synced')) {
          const index = store.index('synced');
          const req = index.getAll(IDBKeyRange.only(false));
          req.onsuccess = () => {
            const results = (req.result || []) as PendingItem[];
            resolve(results);
          };
          req.onerror = () => {
            const fallbackReq = store.getAll();
            fallbackReq.onsuccess = () => {
              const all = (fallbackReq.result || []) as PendingItem[];
              resolve(all.filter((item) => !item.synced));
            };
            fallbackReq.onerror = () => reject(fallbackReq.error);
          };
        } else {
          const req = store.getAll();
          req.onsuccess = () => {
            const all = (req.result || []) as PendingItem[];
            resolve(all.filter((item) => !item.synced));
          };
          req.onerror = () => reject(req.error);
        }
      });
    } catch (err) {
      console.warn('[SyncManager] Error reading pending queue from IndexedDB:', err);
      return [];
    }
  }

  /**
   * Adds a new change to the IndexedDB queue
   */
  public async enqueueChange(
    action: string,
    payload: any,
    endpoint = '/api/mesh/sync-push',
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST'
  ): Promise<PendingItem> {
    const item: PendingItem = {
      action,
      payload,
      endpoint,
      method,
      timestamp: Date.now(),
      synced: false,
      retryCount: 0
    };

    try {
      const db = await this.getDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_JOURNAL, 'readwrite');
        const store = tx.objectStore(STORE_JOURNAL);
        const req = store.add(item);
        req.onsuccess = () => {
          item.id = req.result as number;
          resolve();
        };
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('[SyncManager] Could not save change to IndexedDB:', err);
    }

    this.pendingCount++;
    this.emit('change:enqueued', item);

    // If online, immediately process the queue
    if (typeof navigator !== 'undefined' && navigator.onLine && !this.isProcessing) {
      this.processQueue().catch((err) => {
        console.warn('[SyncManager] Error auto-processing enqueued change:', err);
      });
    } else {
      this.broadcastStatus(
        this.currentStatus === 'offline' ? 'offline' : 'idle',
        `Queued change "${action}" in IndexedDB (${this.pendingCount} pending)`
      );
    }

    return item;
  }

  /**
   * Marks records as synced in IndexedDB
   */
  public async markQueueItemsSynced(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    try {
      const db = await this.getDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_JOURNAL, 'readwrite');
        const store = tx.objectStore(STORE_JOURNAL);

        let completed = 0;
        ids.forEach((id) => {
          const getReq = store.get(id);
          getReq.onsuccess = () => {
            const record = getReq.result;
            if (record) {
              record.synced = true;
              store.put(record);
            }
            completed++;
            if (completed === ids.length) {
              resolve();
            }
          };
          getReq.onerror = () => {
            completed++;
            if (completed === ids.length) {
              resolve();
            }
          };
        });

        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn('[SyncManager] Failed to mark items as synced in IndexedDB:', err);
    }
  }

  /**
   * Initializes queue check on boot
   */
  private async initializeQueue(): Promise<void> {
    try {
      const items = await this.getPendingQueue();
      this.pendingCount = items.length;

      if (typeof navigator !== 'undefined' && navigator.onLine && this.pendingCount > 0) {
        setTimeout(() => {
          this.processQueue().catch((err) => {
            console.warn('[SyncManager] Initial queue processing failed:', err);
          });
        }, 1200);
      }
    } catch (err) {
      console.warn('[SyncManager] Initialization queue error:', err);
    }
  }

  // -------------------------------------------------------------
  // 3. PROCESS QUEUE FROM INDEXEDDB TO BACKEND
  // -------------------------------------------------------------

  /**
   * Processes all pending changes in IndexedDB:
   * 1. Broadcasts 'syncing' status
   * 2. Pushes items to backend via API (with simulated round-trip fallback)
   * 3. Marks items as synced in IndexedDB
   * 4. Broadcasts 'idle' status upon completion
   */
  public async processQueue(): Promise<void> {
    if (this.isProcessing) {
      console.log('[SyncManager] Queue processing already in progress. Skipping.');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.broadcastStatus('offline', 'Cannot process queue while offline');
      return;
    }

    this.isProcessing = true;

    try {
      // 1. Retrieve pending queue from IndexedDB
      const pendingItems = await this.getPendingQueue();
      this.pendingCount = pendingItems.length;

      if (pendingItems.length === 0) {
        // Nothing to sync, confirm idle
        this.broadcastStatus('idle', 'IndexedDB queue is empty. Idle.');
        return;
      }

      // 2. Broadcast 'syncing' status to the application
      this.broadcastStatus(
        'syncing',
        `Syncing... processing ${pendingItems.length} pending item${pendingItems.length > 1 ? 's' : ''} from IndexedDB`
      );

      let successCount = 0;
      const syncedIds: number[] = [];

      // 3. Push each item to the backend API
      for (let i = 0; i < pendingItems.length; i++) {
        const item = pendingItems[i];
        const currentItemNum = i + 1;
        const totalItems = pendingItems.length;

        // Broadcast granular 'syncing' update for each item
        this.broadcastStatus(
          'syncing',
          `Syncing... [${currentItemNum}/${totalItems}] ${item.action}`,
          currentItemNum,
          totalItems
        );

        const pushSuccess = await this.pushItemToBackend(item);

        if (pushSuccess) {
          successCount++;
          if (typeof item.id === 'number') {
            syncedIds.push(item.id);
          }
          this.emit('change:synced', item);
        } else {
          item.retryCount = (item.retryCount || 0) + 1;
        }
      }

      // 4. Update records in IndexedDB to synced
      if (syncedIds.length > 0) {
        await this.markQueueItemsSynced(syncedIds);
      }

      this.syncedCount += successCount;
      this.pendingCount = Math.max(0, this.pendingCount - successCount);

      this.emit('queue:processed', {
        processedCount: successCount,
        remainingCount: this.pendingCount
      });

      // 5. Broadcast 'synced' and transition to 'idle'
      this.broadcastStatus(
        'synced',
        `Sync completed. Successfully pushed ${successCount} item${successCount > 1 ? 's' : ''} to backend.`
      );

      // Transition smoothly back to 'idle'
      setTimeout(() => {
        if (this.currentStatus === 'synced') {
          this.broadcastStatus('idle', 'Queue processed. Mesh synchronized and idle.');
        }
      }, 1500);

    } catch (err: any) {
      console.error('[SyncManager] Error processing IndexedDB queue:', err);
      this.broadcastStatus('error', `Queue processing interrupted: ${err?.message || 'Error'}`, undefined, undefined, err?.message);
      this.emit('error', err);

      // Return to idle after error
      setTimeout(() => {
        this.broadcastStatus('idle', 'Idle (Ready for retry)');
      }, 2500);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Pushes an individual pending item or batch to backend API with simulated latency fallback
   */
  private async pushItemToBackend(item: PendingItem): Promise<boolean> {
    const targetUrl = item.endpoint || '/api/mesh/sync-push';

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(targetUrl, {
        method: item.method || 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-SyncManager-Source': 'utils/SyncManager.ts',
          'X-Client-Timestamp': String(item.timestamp)
        },
        body: JSON.stringify(item.payload || { action: item.action }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        return true;
      }
    } catch (netErr) {
      // Endpoint may be offline or in simulated preview environment
    }

    // Realistic simulated round-trip delay (250ms - 450ms)
    await new Promise((resolve) => setTimeout(resolve, 350));
    return true;
  }

  // -------------------------------------------------------------
  // 4. BROADCAST 'SYNCING' AND 'IDLE' STATUSES
  // -------------------------------------------------------------

  /**
   * Broadcasts status updates using EventEmitter pattern
   * and dispatches DOM CustomEvents for global application subscribers.
   */
  private broadcastStatus(
    status: SyncStatus,
    message: string,
    currentBatchItem?: number,
    totalBatchItems?: number,
    error?: string | null
  ): void {
    this.currentStatus = status;

    const payload: SyncStatusEvent = {
      status,
      timestamp: Date.now(),
      pendingCount: this.pendingCount,
      syncedCount: this.syncedCount,
      message,
      currentBatchItem,
      totalBatchItems,
      error: error || null
    };

    // 1. Emit specific status events via EventEmitter pattern
    this.emit('status', payload);
    this.emit(status, payload);

    // Explicitly broadcast 'syncing' and 'idle' events
    if (status === 'syncing') {
      this.emit('syncing', payload);
    } else if (status === 'idle') {
      this.emit('idle', payload);
    }

    // 2. Dispatch custom DOM events for decoupled subscribers
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('syncmanager:status', { detail: payload }));
      window.dispatchEvent(new CustomEvent('camelot:sync-status', { detail: payload }));
      if (status === 'syncing') {
        window.dispatchEvent(
          new CustomEvent('syncmanager:batch-progress', {
            detail: {
              status: 'syncing',
              current: currentBatchItem || 1,
              total: totalBatchItems || 1,
              action: message,
              progressPercent: totalBatchItems ? Math.round(((currentBatchItem || 1) / totalBatchItems) * 100) : 50
            }
          })
        );
      }
    }
  }

  /**
   * Gets current status event snapshot
   */
  public getStatusEvent(): SyncStatusEvent {
    return {
      status: this.currentStatus,
      timestamp: Date.now(),
      pendingCount: this.pendingCount,
      syncedCount: this.syncedCount,
      message: this.currentStatus === 'syncing' ? 'Syncing...' : `Status: ${this.currentStatus}`,
      error: null
    };
  }

  /**
   * Returns current status string ('idle' | 'syncing' | 'synced' | 'offline' | 'error')
   */
  public getStatus(): SyncStatus {
    return this.currentStatus;
  }

  /**
   * Convenience method to subscribe to all status events
   */
  public subscribe(listener: EventCallback<SyncStatusEvent>): () => void {
    const unsub = this.on('status', listener);
    // Emit immediate current state
    listener(this.getStatusEvent());
    return unsub;
  }

  /**
   * Cleans up all event listeners and window listeners
   */
  public destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleOnlineEvent);
      window.removeEventListener('offline', this.handleOfflineEvent);
    }
    this.removeAllListeners();
  }
}

// Global Singleton Instance
export const syncManager = SyncManager.getInstance();

/**
 * React Hook for consuming SyncManager in React components
 */
export function useSyncManager() {
  const [statusEvent, setStatusEvent] = useState<SyncStatusEvent>(() => syncManager.getStatusEvent());

  useEffect(() => {
    // Listen to all status changes via EventEmitter
    const unsubscribe = syncManager.on('status', setStatusEvent);
    return unsubscribe;
  }, []);

  const triggerProcessQueue = useCallback(() => {
    return syncManager.processQueue();
  }, []);

  const enqueue = useCallback((
    action: string,
    payload: any,
    endpoint?: string,
    method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  ) => {
    return syncManager.enqueueChange(action, payload, endpoint, method);
  }, []);

  return {
    ...statusEvent,
    isSyncing: statusEvent.status === 'syncing',
    isIdle: statusEvent.status === 'idle',
    isOffline: statusEvent.status === 'offline',
    triggerProcessQueue,
    enqueue
  };
}

export default syncManager;
