/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.59 - Offline Mesh Status Indicator & Inspector Modal
 */

import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  Database,
  RefreshCw,
  HardDrive,
  Cpu,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  X,
  Radio,
  Sliders,
  Play
} from 'lucide-react';
import { useOfflineMeshSync } from '../services/useOfflineMeshSync';
import { VoiceApiService } from '../services/voiceApi';
import { RoutingDecision } from '../types';

interface MeshOfflineIndicatorProps {
  variant?: 'pill' | 'banner' | 'hud';
}

export const MeshOfflineIndicator: React.FC<MeshOfflineIndicatorProps> = ({ variant = 'pill' }) => {
  const {
    isOnline,
    isMeshOffline,
    isSimulatedOffline,
    toggleSimulateOffline,
    syncStatus,
    stats,
    forceSync,
    clearCache,
    serviceWorkerReady
  } = useOfflineMeshSync();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTestingRouter, setIsTestingRouter] = useState(false);
  const [testResult, setTestResult] = useState<RoutingDecision | null>(null);

  const handleRunOfflineTest = async () => {
    setIsTestingRouter(true);
    try {
      const res = await VoiceApiService.routeVoice({
        text: 'Zero-trust decentralized mesh offline verification sequence.',
        targetEmotion: 'excited',
        preferredDialect: 'scottish',
        maxLatencyMs: 50,
        speakerPersona: 'Puck'
      });
      setTestResult(res);
    } catch (err) {
      console.error('Offline test error:', err);
    } finally {
      setIsTestingRouter(false);
    }
  };

  // Compact Pill for FilterBar or Header
  return (
    <>
      <button
        id="mesh-offline-status-button"
        onClick={() => setIsModalOpen(true)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${
          isMeshOffline
            ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20 shadow-sm shadow-amber-500/10'
            : syncStatus === 'syncing'
            ? 'bg-blue-500/15 border-blue-500/50 text-blue-300 hover:bg-blue-500/25 shadow-sm shadow-blue-500/10'
            : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-white'
        }`}
        title={isMeshOffline ? 'Mesh Offline: Operating via Local IndexedDB' : syncStatus === 'syncing' ? 'Syncing with backend...' : 'Mesh Synced: IndexedDB Ready'}
      >
        <span className="relative flex h-2 w-2">
          {isMeshOffline ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </>
          ) : syncStatus === 'syncing' ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </>
          ) : (
            <>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </>
          )}
        </span>

        {isMeshOffline ? (
          <div className="flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-amber-200">Mesh Offline</span>
            <span className="hidden sm:inline text-[10px] text-amber-400/80 px-1.5 py-0.5 rounded bg-amber-400/10 border border-amber-400/20">
              IndexedDB Active
            </span>
          </div>
        ) : syncStatus === 'syncing' ? (
          <div className="flex items-center gap-1.5 text-blue-300">
            <RefreshCw className="w-3.5 h-3.5 text-blue-400 animate-spin" />
            <span className="font-semibold text-blue-200">Syncing...</span>
            <span className="hidden sm:inline text-[10px] text-blue-300/90 px-1.5 py-0.5 rounded bg-blue-400/15 border border-blue-400/30">
              Pushing Cache
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-zinc-400" />
            <span>Mesh Synced</span>
            {stats && (
              <span className="hidden sm:inline text-[10px] text-zinc-400 bg-zinc-800/60 px-1.5 py-0.5 rounded border border-zinc-700/40">
                {stats.warrantsCount} Warrants
              </span>
            )}
          </div>
        )}
      </button>

      {/* Floating Syncing Notification Toast when pushing changes */}
      {syncStatus === 'syncing' && (
        <div
          id="mesh-syncing-toast"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-900/95 border border-blue-500/40 text-blue-200 shadow-xl backdrop-blur-md animate-fade-in"
        >
          <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
          <div className="text-xs">
            <div className="font-semibold text-blue-300 flex items-center gap-1.5">
              <span>Syncing...</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-blue-500/20 text-blue-300">Online</span>
            </div>
            <div className="text-[11px] text-zinc-400">Pushing pending IndexedDB cache to backend</div>
          </div>
        </div>
      )}

      {/* Floating Alert Banner if Mesh is Offline */}
      {isMeshOffline && variant !== 'pill' && (
        <div
          id="mesh-offline-hud-banner"
          className="bg-gradient-to-r from-amber-950/80 via-zinc-900/90 to-amber-950/80 border-y border-amber-500/30 px-4 py-2 flex items-center justify-between text-xs text-amber-200 backdrop-blur-md z-40"
        >
          <div className="flex items-center gap-2 max-w-3xl">
            <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
            <span className="font-semibold text-amber-300">⚡ Mesh Offline Active:</span>
            <span className="text-zinc-300">
              Local SQLite cache mirrored to IndexedDB. Neural router, audio PCM synthesis, and Excalibur zero-trust warrants remain 100% operational with zero internet connection.
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {isSimulatedOffline && (
              <button
                onClick={toggleSimulateOffline}
                className="px-2 py-1 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 font-medium transition"
              >
                Restore Online
              </button>
            )}
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-2.5 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 hover:bg-zinc-700 transition"
            >
              Inspect Mesh
            </button>
          </div>
        </div>
      )}

      {/* Detailed Offline Mesh Inspector Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div
            id="mesh-offline-modal"
            className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-200 animate-slide-up"
          >
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${
                  isMeshOffline 
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}>
                  {isMeshOffline ? <WifiOff className="w-5 h-5" /> : <Database className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    Offline Mesh Sync & IndexedDB Engine
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider border ${
                      isMeshOffline
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    }`}>
                      {isMeshOffline ? 'Mesh Offline' : 'Mesh Online'}
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Continuous SQLite CRDT mirror to local browser IndexedDB for zero-dependency operation.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
              {/* Status Alert Banner */}
              <div className={`p-4 rounded-xl border ${
                isMeshOffline
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  : 'bg-zinc-950/70 border-zinc-800 text-zinc-300'
              }`}>
                <div className="flex items-start gap-3">
                  {isMeshOffline ? (
                    <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-white">
                      {isMeshOffline
                        ? 'Operating via Local IndexedDB Cache (Zero Internet Dependency)'
                        : 'Decentralized Mesh Sync Active & Healthy'}
                    </p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {isMeshOffline
                        ? 'The neural voice router is routing requests via local browser Softmax, generating WAV waveforms & visemes via Web Audio, and storing Excalibur zero-trust warrants in local IndexedDB.'
                        : 'The service worker and local SQLite CRDT mirror are synchronized with all 15 topology nodes. If internet connection is cut, the application continues operating seamlessly.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Simulation Toggle & Service Worker Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">Simulate Offline Mode</div>
                    <div className="text-[11px] text-zinc-400">Force router to disconnect from server</div>
                  </div>
                  <button
                    id="simulate-offline-toggle"
                    onClick={toggleSimulateOffline}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      isSimulatedOffline ? 'bg-amber-500' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isSimulatedOffline ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">Service Worker Status</div>
                    <div className="text-[11px] text-zinc-400">
                      {serviceWorkerReady ? 'Active (Intercepting /api/*)' : 'Standby / Pre-registered'}
                    </div>
                  </div>
                  <span className={`h-2.5 w-2.5 rounded-full ${serviceWorkerReady ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                </div>
              </div>

              {/* IndexedDB Cache Metrics Grid */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-zinc-400" />
                  Local SQLite-to-IndexedDB Mirror Metrics
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-zinc-950/40 border border-zinc-800/70">
                    <div className="text-xs text-zinc-400">Mirrored Warrants</div>
                    <div className="text-lg font-mono font-semibold text-amber-300 mt-1">
                      {stats ? stats.warrantsCount : '...'}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">SQLite CRDT Ledger</div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-950/40 border border-zinc-800/70">
                    <div className="text-xs text-zinc-400">Cached Topologies</div>
                    <div className="text-lg font-mono font-semibold text-emerald-300 mt-1">
                      {stats ? stats.enginesCount : '...'}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">15 Topology Nodes</div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-950/40 border border-zinc-800/70">
                    <div className="text-xs text-zinc-400">Cached Routes</div>
                    <div className="text-lg font-mono font-semibold text-sky-300 mt-1">
                      {stats ? stats.cachedRoutesCount : '...'}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">Softmax Decisions</div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-950/40 border border-zinc-800/70">
                    <div className="text-xs text-zinc-400">Audio Synth Cache</div>
                    <div className="text-lg font-mono font-semibold text-indigo-300 mt-1">
                      {stats ? stats.cachedSynthesisCount : '...'}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">WAV & Visemes</div>
                  </div>
                </div>
              </div>

              {/* Pending Sync Mutations & Last Sync Info */}
              <div className="p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-800/60 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="text-zinc-400">Last Mirror Snapshot: </span>
                  <span className="text-zinc-200 font-mono">
                    {stats && stats.lastSyncTimestamp ? new Date(stats.lastSyncTimestamp).toLocaleTimeString() : 'Initial sync complete'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">Pending Sync Queue: </span>
                  <span className="font-mono px-2 py-0.5 rounded bg-zinc-800 text-amber-300 border border-zinc-700">
                    {stats ? stats.pendingJournalCount : 0} mutations
                  </span>
                </div>
              </div>

              {/* Live Offline Router Test Section */}
              <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Verify Offline Softmax Router In Action
                  </div>
                  <button
                    id="run-offline-router-test-btn"
                    onClick={handleRunOfflineTest}
                    disabled={isTestingRouter}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    <Play className="w-3 h-3" />
                    {isTestingRouter ? 'Computing...' : 'Run Offline Test'}
                  </button>
                </div>

                {testResult && (
                  <div className="p-3 rounded-lg bg-black/50 border border-zinc-800/90 text-xs space-y-2 font-mono">
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>Winner Engine: {testResult.selectedEngine}</span>
                      <span>Confidence: {(testResult.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="text-zinc-400 text-[11px] font-sans">
                      {testResult.rationale}
                    </div>
                    <div className="text-zinc-500 text-[10px]">
                      Fallback: {testResult.fallbackEngine} | Est. Latency: {testResult.computedLatencyEst}ms
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-between">
              <button
                onClick={clearCache}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-rose-400 hover:bg-rose-500/10 border border-zinc-700/60 text-xs transition"
              >
                Clear Local Cache
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={forceSync}
                  disabled={syncStatus === 'syncing' || isMeshOffline}
                  className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  {syncStatus === 'syncing' ? 'Syncing...' : 'Sync SQLite Ledger'}
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-xs transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
