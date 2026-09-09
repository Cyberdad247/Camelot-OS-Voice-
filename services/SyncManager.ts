/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.60 - SyncManager Utility
 * 
 * Monitors the 'navigator.onLine' event, integrates with IndexedDB & Local Storage,
 * iterates through all pending offline changes, pushes them to the backend API,
 * and broadcasts a 'Syncing...' notification status to the UI until completion.
 */

import { useState, useEffect, useCallback } from 'react';
import { OfflineMeshDb } from './offlineMeshDb';
import {
  PendingChange,
  SyncNotificationState,
  SyncStatus,
  OfflineJournalEntry
} from '../types';

const LOCAL_STORAGE_QUEUE_KEY = 'camelot_pending_sync_changes';
const LAST_SYNC_KEY = 'camelot_last_sync_timestamp';

type SyncListener = (state: SyncNotificationState) => void;

export class SyncManagerService {
  private static instance: SyncManagerService | null = null;
  private listeners: Set<SyncListener> = new Set();
  private isSyncing = false;
  private syncPromise: Promise<void> | null = null;

  private state: SyncNotificationState = {
    status: typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle',
    message: typeof navigator !== 'undefined' && !navigator.onLine ? 'Offline' : 'Ready',
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    pendingCount: 0,
    syncedCount: 0,
    lastSyncedTimestamp: null,
    error: null,
  };

  private constructor() {
    if (typeof window !== 'undefined') {
      // Restore last sync timestamp from local storage
      const cachedLastSync = localStorage.getItem(LAST_SYNC_KEY);
      if (cachedLastSync) {
        this.state.lastSyncedTimestamp = parseInt(cachedLastSync, 10);
      }

      // Initial count check
      this.refreshPendingCount();

      // Monitor network connectivity events
      window.addEventListener('online', this.handleOnline);
      window.addEventListener('offline', this.handleOffline);

      // Trigger initial sync if online
      if (navigator.onLine) {
        // Defer slightly to allow IndexedDB and DOM initialization
        setTimeout(() => {
          this.syncPendingChanges().catch(err => {
            console.warn('[SyncManager] Initial sync failed:', err);
          });
        }, 1200);
      }
    }
  }

  /**
   * Singleton accessor
   */
  public static getInstance(): SyncManagerService {
    if (!SyncManagerService.instance) {
      SyncManagerService.instance = new SyncManagerService();
    }
    return SyncManagerService.instance;
  }

  /**
   * Event handler for 'online' event on window/navigator.
   * Immediately updates UI and kicks off pending change push.
   */
  private handleOnline = async () => {
    console.log('[SyncManager] Network connection restored (navigator.onLine = true)');
    this.updateState({
      isOnline: true,
      error: null,
      message: 'Connection restored'
    });

    // Automatically iterate through pending changes and push to backend API
    await this.syncPendingChanges();
  };

  /**
   * Event handler for 'offline' event on window/navigator.
   */
  private handleOffline = () => {
    console.log('[SyncManager] Network connection lost (navigator.onLine = false)');
    this.updateState({
      isOnline: false,
      status: 'offline',
      message: 'Offline (Changes will be queued locally)'
    });
  };

  /**
   * Subscribe to sync notification state changes
   */
  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    // Emit current state immediately to new subscriber
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Get current state snapshot
   */
  public getState(): SyncNotificationState {
    return { ...this.state };
  }

  private updateState(partial: Partial<SyncNotificationState>) {
    this.state = {
      ...this.state,
      ...partial
    };
    this.notifyListeners();
  }

  private notifyListeners() {
    const currentState = this.getState();
    this.listeners.forEach(fn => {
      try {
        fn(currentState);
      } catch (err) {
        console.error('[SyncManager] Listener error:', err);
      }
    });

    // Also dispatch custom DOM events for decoupled subscribers
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('camelot:sync-status', { detail: currentState })
      );
      window.dispatchEvent(
        new CustomEvent('syncmanager:status', { detail: currentState })
      );
    }
  }

  // -------------------------------------------------------------
  // LOCAL STORAGE QUEUE INTEGRATION
  // -------------------------------------------------------------

  /**
   * Retrieves all pending changes stored in LocalStorage
   */
  public getLocalStoragePendingChanges(): PendingChange[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn('[SyncManager] Error reading local storage pending changes:', err);
      return [];
    }
  }

  /**
   * Saves the list of pending changes to LocalStorage
   */
  public saveLocalStoragePendingChanges(changes: PendingChange[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(LOCAL_STORAGE_QUEUE_KEY, JSON.stringify(changes));
      this.refreshPendingCount();
    } catch (err) {
      console.warn('[SyncManager] Error saving local storage pending changes:', err);
    }
  }

  /**
   * Enqueues a new pending change into LocalStorage and IndexedDB.
   * If online, immediately attempts to push. If offline, safely stored.
   */
  public async enqueueChange(
    action: string,
    payload: any,
    endpoint = '/api/mesh/sync-push',
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST'
  ): Promise<PendingChange> {
    const change: PendingChange = {
      id: 'chg_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now(),
      source: 'local_storage',
      action,
      endpoint,
      method,
      payload,
      timestamp: Date.now(),
      retryCount: 0
    };

    // 1. Persist to LocalStorage
    const list = this.getLocalStoragePendingChanges();
    list.push(change);
    this.saveLocalStoragePendingChanges(list);

    // 2. Also log to IndexedDB Journal if available
    try {
      if (typeof window !== 'undefined' && window.indexedDB) {
        await OfflineMeshDb.commitOfflineWarrant({
          warrantId: 'warrant_' + change.id,
          idempotencyKey: 'key_' + change.id,
          toolName: action,
          issuedAt: change.timestamp,
          status: 'COMMITTED_OFFLINE',
          digest: 'sha256_offline_' + change.id,
          result: payload,
          origin: 'client_indexeddb'
        });
      }
    } catch (err) {
      console.warn('[SyncManager] Soft error logging change to IndexedDB:', err);
    }

    this.refreshPendingCount();

    // 3. If online, trigger push immediately
    if (navigator.onLine && !this.isSyncing) {
      this.syncPendingChanges().catch(err => {
        console.warn('[SyncManager] Immediate push failed, will retry on next online event:', err);
      });
    }

    return change;
  }

  /**
   * Removes a specific change from LocalStorage by ID
   */
  public removeLocalStorageChange(id: string): void {
    const list = this.getLocalStoragePendingChanges().filter(c => c.id !== id);
    this.saveLocalStoragePendingChanges(list);
  }

  /**
   * Calculates total pending changes across both LocalStorage and IndexedDB
   */
  public async refreshPendingCount(): Promise<number> {
    let localCount = this.getLocalStoragePendingChanges().length;
    let idbCount = 0;

    try {
      if (typeof window !== 'undefined' && window.indexedDB) {
        const idbEntries = await OfflineMeshDb.getPendingJournalEntries();
        idbCount = idbEntries.length;
      }
    } catch (err) {
      // Soft ignore
    }

    const total = localCount + idbCount;
    this.updateState({ pendingCount: total });
    return total;
  }

  // -------------------------------------------------------------
  // PUSH PENDING CHANGES TO BACKEND API (ONLINE TRIGGER)
  // -------------------------------------------------------------

  /**
   * Iterates through all pending changes in LocalStorage & IndexedDB,
   * pushes them to the backend API, and updates UI with 'Syncing...' notification status.
   */
  public async syncPendingChanges(): Promise<void> {
    // If already syncing, return existing in-flight promise
    if (this.isSyncing && this.syncPromise) {
      return this.syncPromise;
    }

    // If offline, abort and set status to offline
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.updateState({
        isOnline: false,
        status: 'offline',
        message: 'Offline (Cannot sync changes)'
      });
      return;
    }

    this.isSyncing = true;
    const syncStartTime = Date.now();

    this.syncPromise = (async () => {
      try {
        // 1. Gather all pending items from LocalStorage and IndexedDB
        const localChanges = this.getLocalStoragePendingChanges();
        let idbEntries: OfflineJournalEntry[] = [];

        try {
          if (typeof window !== 'undefined' && window.indexedDB) {
            idbEntries = await OfflineMeshDb.getPendingJournalEntries();
          }
        } catch (idbErr) {
          console.warn('[SyncManager] Failed to read IndexedDB pending journal entries:', idbErr);
        }

        const totalBatchItems = localChanges.length + (idbEntries.length > 0 ? 1 : 0);
        const totalPending = localChanges.length + idbEntries.length;

        // Update UI to 'Syncing...' notification status
        this.updateState({
          status: 'syncing',
          message: totalPending > 0 ? `Syncing... (${totalPending} pending in batch)` : 'Syncing...',
          pendingCount: totalPending,
          currentBatchItem: 0,
          totalBatchItems: totalBatchItems,
          batchProgressPercent: 0,
          batchActionName: 'Initializing batch push...',
          error: null
        });

        let successCount = 0;

        // 2. Iterate through and push LocalStorage pending changes
        for (let idx = 0; idx < localChanges.length; idx++) {
          const change = localChanges[idx];
          const currentItemNum = idx + 1;
          const progressPercent = totalBatchItems > 0 ? Math.round((currentItemNum / totalBatchItems) * 100) : 100;

          try {
            // Update UI status per item in batch
            this.updateState({
              status: 'syncing',
              message: `Syncing... [${currentItemNum}/${totalBatchItems}] ${change.action}`,
              currentBatchItem: currentItemNum,
              totalBatchItems: totalBatchItems,
              batchProgressPercent: progressPercent,
              batchActionName: change.action
            });

            // Dispatch granular batch progress event
            if (typeof window !== 'undefined') {
              window.dispatchEvent(
                new CustomEvent('syncmanager:batch-progress', {
                  detail: {
                    status: 'syncing',
                    current: currentItemNum,
                    total: totalBatchItems,
                    action: change.action,
                    progressPercent
                  }
                })
              );
            }

            const targetUrl = change.endpoint || '/api/mesh/sync-push';
            const response = await fetch(targetUrl, {
              method: change.method || 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Camelot-Sync': 'true',
                'X-Client-Timestamp': String(change.timestamp)
              },
              body: JSON.stringify(change.payload || { action: change.action })
            });

            if (response.ok) {
              // Successfully pushed to backend API -> remove from LocalStorage
              this.removeLocalStorageChange(change.id);
              successCount++;
            } else {
              console.warn(`[SyncManager] Backend returned ${response.status} for change ${change.id}`);
              // Increment retry counter
              change.retryCount = (change.retryCount || 0) + 1;
              const remaining = this.getLocalStoragePendingChanges().map(c => c.id === change.id ? change : c);
              this.saveLocalStoragePendingChanges(remaining);
            }
          } catch (itemErr) {
            console.warn(`[SyncManager] Network error pushing local change ${change.id}:`, itemErr);
            change.retryCount = (change.retryCount || 0) + 1;
          }
        }

        // 3. Iterate through and push IndexedDB Journal mutations
        if (idbEntries.length > 0) {
          try {
            const currentItemNum = totalBatchItems;
            this.updateState({
              status: 'syncing',
              message: `Syncing... [${currentItemNum}/${totalBatchItems}] synchronizing ${idbEntries.length} IndexedDB records`,
              currentBatchItem: currentItemNum,
              totalBatchItems: totalBatchItems,
              batchProgressPercent: 95,
              batchActionName: `IndexedDB journal batch (${idbEntries.length} records)`
            });

            const offlineWarrants = idbEntries
              .filter(j => j.action === 'warrant_commit' && j.payload)
              .map(j => j.payload);

            const pushRes = await fetch('/api/mesh/sync-push', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                offlineWarrants,
                journalEntries: idbEntries
              })
            });

            if (pushRes.ok) {
              const ids = idbEntries.map(j => j.id!).filter(id => id !== undefined);
              await OfflineMeshDb.markJournalEntriesSynced(ids);
              successCount += idbEntries.length;
            }
          } catch (idbPushErr) {
            console.warn('[SyncManager] Error syncing IndexedDB entries with server:', idbPushErr);
          }
        }

        // 4. Fetch latest server ledger dump to mirror into IndexedDB
        try {
          const dumpRes = await fetch('/api/mesh/sync-dump', {
            headers: { 'Cache-Control': 'no-cache' }
          });
          if (dumpRes.ok) {
            const dumpData = await dumpRes.json();
            await OfflineMeshDb.mirrorServerDump({
              warrants: dumpData.warrants || [],
              topology: dumpData.topology || [],
              snapshotTimestamp: dumpData.snapshotTimestamp || Date.now()
            });
          }
        } catch (dumpErr) {
          // Non-blocking soft warning
          console.warn('[SyncManager] Could not mirror server dump:', dumpErr);
        }

        // Guarantee 'Syncing...' notification status is visible for at least 700ms
        // so that fast pushes give clear, reassuring UI feedback
        const elapsed = Date.now() - syncStartTime;
        if (elapsed < 700) {
          await new Promise(resolve => setTimeout(resolve, 700 - elapsed));
        }

        // 5. Update UI with Completion status
        const remainingPending = await this.refreshPendingCount();
        const now = Date.now();
        if (typeof window !== 'undefined') {
          localStorage.setItem(LAST_SYNC_KEY, String(now));
        }

        this.updateState({
          status: 'synced',
          message: remainingPending === 0 ? 'All changes synced' : `Synced (${remainingPending} remaining)`,
          syncedCount: this.state.syncedCount + successCount,
          pendingCount: remainingPending,
          lastSyncedTimestamp: now,
          currentBatchItem: totalBatchItems,
          totalBatchItems: totalBatchItems,
          batchProgressPercent: 100,
          error: null
        });

        // After 2.5 seconds of showing 'synced', transition gracefully to 'idle'
        setTimeout(() => {
          if (this.state.status === 'synced') {
            this.updateState({
              status: 'idle',
              message: 'Mesh synchronized',
              currentBatchItem: undefined,
              totalBatchItems: undefined,
              batchActionName: undefined,
              batchProgressPercent: undefined
            });
          }
        }, 2500);

      } catch (err: any) {
        console.error('[SyncManager] Fatal sync error:', err);
        this.updateState({
          status: 'error',
          message: 'Sync interrupted - will retry',
          error: err?.message || 'Sync failed'
        });
      } finally {
        this.isSyncing = false;
        this.syncPromise = null;
      }
    })();

    return this.syncPromise;
  }

  /**
   * Cleans up all listeners and window events
   */
  public destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleOnline);
      window.removeEventListener('offline', this.handleOffline);
    }
    this.listeners.clear();
  }
}

// Global Singleton Instance
export const SyncManager = SyncManagerService.getInstance();

/**
 * React hook for consuming SyncManager notification state,
 * initiating syncs, or enqueuing changes.
 */
export function useSyncManager() {
  const [syncState, setSyncState] = useState<SyncNotificationState>(() => SyncManager.getState());

  useEffect(() => {
    return SyncManager.subscribe(setSyncState);
  }, []);

  const forceSync = useCallback(() => {
    return SyncManager.syncPendingChanges();
  }, []);

  const enqueueChange = useCallback((
    action: string,
    payload: any,
    endpoint?: string,
    method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  ) => {
    return SyncManager.enqueueChange(action, payload, endpoint, method);
  }, []);

  return {
    ...syncState,
    isSyncing: syncState.status === 'syncing',
    forceSync,
    enqueueChange
  };
}
