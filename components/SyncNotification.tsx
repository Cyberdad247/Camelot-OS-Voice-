/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.60 - Sync Notification Component
 * 
 * Listens to SyncManager status events (both subscription & DOM CustomEvents)
 * and updates visual state to 'Syncing...' during the batch update process.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  WifiOff,
  CloudUpload,
  Database,
  Layers,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { SyncManager } from '../services/SyncManager';
import { SyncNotificationState } from '../types';

export const SyncNotification: React.FC = () => {
  // Sync state tracking SyncManager events
  const [syncState, setSyncState] = useState<SyncNotificationState>(() => SyncManager.getState());
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [testActionName, setTestActionName] = useState<string>('');
  const [batchTestPending, setBatchTestPending] = useState<boolean>(false);

  // -------------------------------------------------------------
  // LISTEN TO SYNCMANAGER STATUS EVENTS & BATCH PROGRESS
  // -------------------------------------------------------------
  useEffect(() => {
    // 1. Direct SyncManager subscription listener
    const unsubscribe = SyncManager.subscribe((updatedState) => {
      setSyncState(updatedState);
    });

    // 2. Custom DOM event listeners for decoupled status events
    const handleStatusEvent = (event: Event) => {
      const customEvent = event as CustomEvent<SyncNotificationState>;
      if (customEvent.detail) {
        setSyncState(customEvent.detail);
      }
    };

    const handleBatchProgressEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{
        status: string;
        current: number;
        total: number;
        action: string;
        progressPercent: number;
      }>;

      if (customEvent.detail) {
        const { status, current, total, action, progressPercent } = customEvent.detail;
        setSyncState((prev) => ({
          ...prev,
          status: (status as any) || 'syncing',
          currentBatchItem: current,
          totalBatchItems: total,
          batchActionName: action,
          batchProgressPercent: progressPercent,
          message: `Syncing... [${current}/${total}] ${action}`
        }));
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('camelot:sync-status', handleStatusEvent);
      window.addEventListener('syncmanager:status', handleStatusEvent);
      window.addEventListener('syncmanager:batch-progress', handleBatchProgressEvent);
    }

    return () => {
      unsubscribe();
      if (typeof window !== 'undefined') {
        window.removeEventListener('camelot:sync-status', handleStatusEvent);
        window.removeEventListener('syncmanager:status', handleStatusEvent);
        window.removeEventListener('syncmanager:batch-progress', handleBatchProgressEvent);
      }
    };
  }, []);

  const {
    status,
    message,
    isOnline,
    pendingCount,
    syncedCount,
    lastSyncedTimestamp,
    currentBatchItem,
    totalBatchItems,
    batchActionName,
    batchProgressPercent
  } = syncState;

  const isSyncing = status === 'syncing';
  const isRecentlySynced = status === 'synced';
  const hasPendingOffline = pendingCount > 0;

  // Manual single mutation enqueue
  const handleAddMockChange = async () => {
    const action = testActionName.trim() || 'Voice Preference Mutation';
    await SyncManager.enqueueChange(action, {
      note: 'User updated voice routing parameter',
      timestamp: Date.now(),
      vfsTarget: '/vfs/genes/skillscript'
    });
    setTestActionName('');
  };

  // Batch Test: Enqueue multiple pending changes simultaneously
  // to clearly demonstrate batch updating visual state to 'Syncing...'
  const handleTriggerBatchUpdateTest = async () => {
    setBatchTestPending(true);
    try {
      const batchItems = [
        { action: 'Batch Item 1: Audio Spectrum Config', payload: { sampleRate: 48000, fftSize: 2048 } },
        { action: 'Batch Item 2: VTuber Expression Morph', payload: { emotion: 'joy', mouthOpen: 0.8 } },
        { action: 'Batch Item 3: Routing Warrant Signature', payload: { warrantId: `war_${Date.now()}`, signature: '0xfa39' } },
        { action: 'Batch Item 4: Edge Topology Cache', payload: { nodeCount: 12, peer: 'browser-webrtc-node' } }
      ];

      for (const item of batchItems) {
        await SyncManager.enqueueChange(item.action, item.payload);
      }

      // Trigger batch sync push immediately
      await SyncManager.syncPendingChanges();
    } finally {
      setBatchTestPending(false);
    }
  };

  const handleForceSync = () => {
    SyncManager.syncPendingChanges();
  };

  // Do not render anything if idle with 0 pending
  if (!isSyncing && !isRecentlySynced && (!hasPendingOffline || isOnline)) {
    return null;
  }

  // Calculate batch progress percentage
  const computedPercent =
    typeof batchProgressPercent === 'number'
      ? batchProgressPercent
      : totalBatchItems && currentBatchItem
      ? Math.round((currentBatchItem / totalBatchItems) * 100)
      : isSyncing
      ? 50
      : isRecentlySynced
      ? 100
      : 0;

  return (
    <>
      {/* Floating Dynamic Sync Notification Status */}
      <div
        id="sync-notification-container"
        className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 pointer-events-auto"
        aria-live="polite"
      >
        {/* Main Notification Card */}
        <div
          id="sync-notification-card"
          className={`flex flex-col gap-2 min-w-[320px] max-w-[420px] p-3.5 rounded-2xl shadow-2xl backdrop-blur-xl border transition-all duration-300 animate-slide-up ${
            isSyncing
              ? 'bg-zinc-950/95 border-amber-500/60 text-amber-200 shadow-amber-500/15 ring-1 ring-amber-500/30'
              : isRecentlySynced
              ? 'bg-zinc-950/95 border-emerald-500/50 text-emerald-200 shadow-emerald-500/15'
              : 'bg-zinc-950/95 border-zinc-700 text-zinc-300'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Status Icon */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center">
                {isSyncing ? (
                  <>
                    <RefreshCw className="w-5 h-5 text-amber-400 animate-spin" />
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-40" />
                  </>
                ) : isRecentlySynced ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <WifiOff className="w-5 h-5 text-zinc-400" />
                )}
              </div>

              {/* Title & Badge */}
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span
                    id="sync-notification-title"
                    className={`font-bold text-xs tracking-wide ${
                      isSyncing ? 'text-amber-300' : isRecentlySynced ? 'text-emerald-300' : 'text-zinc-200'
                    }`}
                  >
                    {isSyncing ? 'Syncing...' : isRecentlySynced ? 'Sync Complete' : 'Offline Queue'}
                  </span>

                  {/* Visual State Tag during Batch Update Process */}
                  {isSyncing && (
                    <span
                      id="sync-notification-batch-badge"
                      className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/25 text-amber-300 border border-amber-500/40 animate-pulse flex items-center gap-1"
                    >
                      <Layers size={10} />
                      BATCH UPDATE
                    </span>
                  )}
                  {isRecentlySynced && (
                    <span
                      id="sync-notification-complete-badge"
                      className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"
                    >
                      <CheckCircle2 size={10} />
                      VERIFIED
                    </span>
                  )}
                </div>

                {/* Subtitle / Batch Item Progress */}
                <p
                  id="sync-notification-message"
                  className="text-[11px] text-zinc-400 max-w-[260px] truncate mt-0.5"
                  title={message}
                >
                  {isSyncing && totalBatchItems && totalBatchItems > 0
                    ? `[${currentBatchItem || 1}/${totalBatchItems}] ${batchActionName || 'Pushing batch changes to API...'}`
                    : message || 'Synchronizing with backend API...'}
                </p>
              </div>
            </div>

            {/* Quick Actions / Expand Toggle */}
            <div className="flex items-center gap-2 border-l border-zinc-800 pl-2">
              {pendingCount > 0 && (
                <span
                  id="sync-notification-pending-pill"
                  className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-zinc-800/90 text-zinc-300 border border-zinc-700"
                >
                  {pendingCount} left
                </span>
              )}
              {isOnline && !isSyncing && (
                <button
                  id="sync-notification-resync-btn"
                  onClick={handleForceSync}
                  title="Force re-sync"
                  className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <RefreshCw size={13} />
                </button>
              )}
              <button
                id="sync-notification-toggle-details-btn"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-[10px] font-medium text-amber-400/90 hover:text-amber-300 underline underline-offset-2 ml-1"
              >
                {isExpanded ? 'Hide' : 'Details'}
              </button>
            </div>
          </div>

          {/* Batch Progress Bar during Syncing */}
          {isSyncing && (
            <div
              id="sync-notification-progress-bar-container"
              className="w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden border border-zinc-800/60 mt-1"
            >
              <div
                id="sync-notification-progress-bar-fill"
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(12, computedPercent))}%` }}
              />
            </div>
          )}
        </div>

        {/* Detailed Drawer / Inspector Modal */}
        {isExpanded && (
          <div
            id="sync-manager-details-panel"
            className="w-88 p-4 rounded-2xl bg-zinc-950/98 border border-zinc-800 shadow-2xl backdrop-blur-xl text-xs text-zinc-300 flex flex-col gap-3 animate-fade-in"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div className="flex items-center gap-2">
                <Database size={14} className="text-amber-400" />
                <span className="font-bold text-zinc-100 font-mono">SyncManager Batch Monitor</span>
              </div>
              <span
                id="sync-details-network-badge"
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                }`}
              >
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>

            {/* Live Visual State Indicator in Details Panel */}
            <div
              id="sync-details-visual-state-box"
              className={`p-2.5 rounded-xl border flex items-center justify-between ${
                isSyncing
                  ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                  : isRecentlySynced
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {isSyncing ? (
                  <RefreshCw size={14} className="text-amber-400 animate-spin" />
                ) : isRecentlySynced ? (
                  <CheckCircle2 size={14} className="text-emerald-400" />
                ) : (
                  <AlertCircle size={14} className="text-zinc-400" />
                )}
                <div>
                  <span className="font-bold text-xs block">
                    Visual State: {isSyncing ? 'Syncing...' : isRecentlySynced ? 'Synced' : 'Idle / Queued'}
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {isSyncing ? 'Batch update in progress' : 'Listening to SyncManager status events'}
                  </span>
                </div>
              </div>

              {isSyncing && (
                <span className="font-mono text-xs font-bold text-amber-300">
                  {computedPercent}%
                </span>
              )}
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/80">
                <span className="text-zinc-500 block text-[10px]">Queue Pending:</span>
                <span id="sync-details-pending-metric" className="font-bold text-amber-400 font-mono text-sm">
                  {pendingCount}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/80">
                <span className="text-zinc-500 block text-[10px]">Successfully Synced:</span>
                <span id="sync-details-synced-metric" className="font-bold text-emerald-400 font-mono text-sm">
                  {syncedCount}
                </span>
              </div>
            </div>

            {lastSyncedTimestamp && (
              <div className="text-[10px] text-zinc-400 flex justify-between font-mono px-1">
                <span>Last Verified Push:</span>
                <span>{new Date(lastSyncedTimestamp).toLocaleTimeString()}</span>
              </div>
            )}

            {/* Test Batch Update Process Button */}
            <div className="p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800 flex flex-col gap-2">
              <span className="text-[10px] font-semibold text-zinc-200 flex items-center gap-1.5">
                <Layers size={12} className="text-amber-400" />
                Test Batch Update Process (4 Changes)
              </span>
              <p className="text-[10px] text-zinc-400">
                Enqueues a batch of 4 changes and triggers immediate synchronization to verify the &apos;Syncing...&apos; visual state.
              </p>
              <button
                id="sync-test-batch-btn"
                onClick={handleTriggerBatchUpdateTest}
                disabled={batchTestPending || isSyncing || !isOnline}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-colors disabled:opacity-50"
              >
                <Sparkles size={13} />
                {batchTestPending || isSyncing ? 'Batch Updating in Progress...' : 'Run Batch Update Test'}
              </button>
            </div>

            {/* Single Action Test Enqueue */}
            <div className="p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800 flex flex-col gap-2">
              <span className="text-[10px] font-semibold text-zinc-300">Custom Offline Mutation:</span>
              <div className="flex gap-1.5">
                <input
                  id="sync-single-action-input"
                  type="text"
                  placeholder="Action name (e.g. Prompt Mutation)"
                  value={testActionName}
                  onChange={(e) => setTestActionName(e.target.value)}
                  className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1 text-[11px] text-zinc-200 focus:outline-none focus:border-amber-500"
                />
                <button
                  id="sync-single-action-queue-btn"
                  onClick={handleAddMockChange}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-[11px] transition-colors flex items-center gap-1"
                >
                  <CloudUpload size={12} />
                  Queue
                </button>
              </div>
            </div>

            {/* Manual Sync & Close */}
            <div className="flex items-center gap-2 pt-1 border-t border-zinc-800">
              <button
                id="sync-details-force-sync-btn"
                onClick={handleForceSync}
                disabled={isSyncing || !isOnline}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
              >
                <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                {isSyncing ? 'Syncing Now...' : 'Force Sync Push'}
              </button>
              <button
                id="sync-details-close-btn"
                onClick={() => setIsExpanded(false)}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
