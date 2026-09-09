/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.59 - Offline Mesh Synchronization Hook & Controller
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { OfflineMeshDb } from './offlineMeshDb';
import { SyncManager } from './SyncManager';
import { OfflineMeshSyncStats } from '../types';

let globalSimulatedOffline = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

export function setGlobalSimulatedOffline(val: boolean) {
  globalSimulatedOffline = val;
  notifyListeners();
}

export function isOfflineMeshActive(): boolean {
  if (typeof navigator === 'undefined') return false;
  return !navigator.onLine || globalSimulatedOffline;
}

export function useOfflineMeshSync() {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(globalSimulatedOffline);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline' | 'error'>('idle');
  const [stats, setStats] = useState<OfflineMeshSyncStats | null>(null);
  const [serviceWorkerReady, setServiceWorkerReady] = useState<boolean>(false);
  const isSyncingRef = useRef<boolean>(false);

  const refreshStats = useCallback(async () => {
    try {
      const s = await OfflineMeshDb.getStats();
      s.isMeshOffline = !isOnline || globalSimulatedOffline;
      s.isSimulatedOffline = globalSimulatedOffline;
      s.serviceWorkerActive = typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller;
      setStats(s);
    } catch (err) {
      console.warn('Failed to refresh offline mesh stats:', err);
    }
  }, [isOnline]);

  // Synchronize state with SyncManager and global listener
  useEffect(() => {
    const handleUpdate = () => {
      setIsSimulatedOffline(globalSimulatedOffline);
    };
    listeners.add(handleUpdate);

    const unsubscribeSyncManager = SyncManager.subscribe((syncState) => {
      setSyncStatus(syncState.status);
      refreshStats();
    });

    return () => {
      listeners.delete(handleUpdate);
      unsubscribeSyncManager();
    };
  }, [refreshStats]);

  // Bidirectional Synchronization via SyncManager
  const forceSync = useCallback(async () => {
    if (isSyncingRef.current) return;
    if (!navigator.onLine || globalSimulatedOffline) {
      setSyncStatus('offline');
      await refreshStats();
      return;
    }

    isSyncingRef.current = true;
    try {
      await SyncManager.syncPendingChanges();
      await refreshStats();
    } catch (err) {
      console.warn('[OfflineMeshSync] Sync attempt failed:', err);
      setSyncStatus('error');
    } finally {
      isSyncingRef.current = false;
    }
  }, [refreshStats]);

  // Service Worker Registration
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        setServiceWorkerReady(true);

        // Check for updates
        reg.addEventListener('updatefound', () => {
          const installingWorker = reg.installing;
          if (installingWorker) {
            installingWorker.onstatechange = () => {
              if (installingWorker.state === 'installed') {
                if (navigator.serviceWorker.controller) {
                  installingWorker.postMessage({ type: 'SKIP_WAITING' });
                }
              }
            };
          }
        });
      })
      .catch((err) => {
        console.warn('[ServiceWorker] Registration soft warning:', err);
      });

    // Handle messages from service worker
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'TRIGGER_INDEXEDDB_SERVER_SYNC') {
        forceSync();
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, [forceSync]);

  // Network Connectivity Event Listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      forceSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
      refreshStats();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial sync
    forceSync();

    // Periodic background sync interval (every 45s if online)
    const interval = setInterval(() => {
      if (navigator.onLine && !globalSimulatedOffline) {
        forceSync();
      }
    }, 45000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [forceSync, refreshStats]);

  const toggleSimulateOffline = useCallback(() => {
    const nextVal = !globalSimulatedOffline;
    setGlobalSimulatedOffline(nextVal);
    setIsSimulatedOffline(nextVal);
    if (nextVal) {
      setSyncStatus('offline');
    } else {
      forceSync();
    }
  }, [forceSync]);

  const clearCache = useCallback(async () => {
    await OfflineMeshDb.clearCache();
    await refreshStats();
  }, [refreshStats]);

  const isMeshOffline = !isOnline || isSimulatedOffline;

  return {
    isOnline,
    isMeshOffline,
    isSimulatedOffline,
    toggleSimulateOffline,
    syncStatus,
    stats,
    forceSync,
    clearCache,
    serviceWorkerReady,
    refreshStats
  };
}
