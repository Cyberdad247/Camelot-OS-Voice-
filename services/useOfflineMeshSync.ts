/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.59 - Offline Mesh Synchronization Hook & Controller
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { OfflineMeshDb } from './offlineMeshDb';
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

  // Synchronize state with global listener
  useEffect(() => {
    const handleUpdate = () => {
      setIsSimulatedOffline(globalSimulatedOffline);
    };
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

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

  // Bidirectional Synchronization: Mirror Server SQLite -> IndexedDB, Push Pending Journal -> Server
  const forceSync = useCallback(async () => {
    if (isSyncingRef.current) return;
    if (!navigator.onLine || globalSimulatedOffline) {
      setSyncStatus('offline');
      await refreshStats();
      return;
    }

    isSyncingRef.current = true;
    setSyncStatus('syncing');

    try {
      // 1. Pull server SQLite CRDT ledger dump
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

      // 2. Push any client-side offline journal mutations back to server
      const pendingJournal = await OfflineMeshDb.getPendingJournalEntries();
      if (pendingJournal.length > 0) {
        const offlineWarrants = pendingJournal
          .filter(j => j.action === 'warrant_commit' && j.payload)
          .map(j => j.payload);

        const pushRes = await fetch('/api/mesh/sync-push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            offlineWarrants,
            journalEntries: pendingJournal
          })
        });

        if (pushRes.ok) {
          const ids = pendingJournal.map(j => j.id!).filter(id => id !== undefined);
          await OfflineMeshDb.markJournalEntriesSynced(ids);
        }
      }

      setSyncStatus('synced');
      await refreshStats();
    } catch (err) {
      console.warn('[OfflineMeshSync] Sync attempt failed, falling back to local cache:', err);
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
