/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export interface VoiceAnalysis {
  gender: string;
  pitch: string;
  characteristics: string[];
  visualDescription: string;
}

export interface Voice {
  name: string;
  pitch: string;
  characteristics: string[];
  audioSampleUrl: string;
  fileUri: string;
  analysis: VoiceAnalysis;
  // Added for UI rendering
  imageUrl: string; 
}

export interface FilterState {
  gender: string | 'All';
  pitch: string | 'All';
  search: string;
}

export interface AiRecommendation {
  voiceNames: string[];
  systemInstruction: string;
  sampleText: string;
}

export type TopologyLayer = 
  | 'L1_PERCEPTION' 
  | 'L2_NLU_MCP' 
  | 'L3_ROUTER' 
  | 'L4_SYNTHESIS' 
  | 'L5_STUDIO' 
  | 'L6_AVATAR';

export interface EngineNode {
  id: string;
  name: string;
  repo: string;
  layer: TopologyLayer;
  layerLabel: string;
  status: 'online' | 'standby' | 'active' | 'syncing';
  latencyMs: number;
  vramMB: number;
  description: string;
  capabilities: string[];
}

export interface VisemeFrame {
  time: number;
  viseme: 'A' | 'E' | 'I' | 'O' | 'U' | 'M' | 'rest';
  weight: number;
}

export interface RoutingRequest {
  text: string;
  targetEmotion?: string;
  preferredDialect?: string;
  maxLatencyMs?: number;
  referenceVoiceName?: string;
  speakerPersona?: string;
}

export interface RoutingDecision {
  selectedEngine: string;
  selectedVoice: string;
  confidence: number;
  softmaxScores: { engineId: string; engineName: string; probability: number; rationale: string }[];
  rationale: string;
  fallbackEngine: string;
  computedLatencyEst: number;
}

export interface SynthesizeRequest {
  text: string;
  voiceName: string;
  engineId?: string;
  emotion?: string;
  pitch?: string;
  speed?: number;
  referenceAudioUrl?: string;
  secondaryVoice?: string;
  secondaryPitch?: string;
  blendRatio?: number;
  cloneProfile?: VoiceCloningProfile;
}

export interface SynthesizeResponse {
  audioBase64?: string;
  audioUrl?: string;
  format: string;
  duration: number;
  sampleRate: number;
  visemes: VisemeFrame[];
  engineUsed: string;
  voiceName?: string;
  secondaryVoice?: string | null;
  blendRatio?: number;
  latencyMs: number;
}

export interface TranscriptionResult {
  text: string;
  emotion: string;
  emotionConfidence: number;
  audioEvents: string[];
  language: string;
  latencyMs: number;
  speakerPitchHz?: number;
}

export interface McpTool {
  name: string;
  category: 'system' | 'dialogue' | 'avatar' | 'daw' | 'router';
  description: string;
  parameters: Record<string, string>;
}

export interface McpInvocationResult {
  toolName: string;
  success: boolean;
  result: Record<string, any>;
  executionTimeMs: number;
  warrantId?: string;
  idempotencyKey?: string;
  isIdempotentReplay?: boolean;
  bifrostVerified?: boolean;
  signature?: string;
}

export interface BifrostToken {
  tokenId: string;
  token: string;
  signature: string;
  issuedAt: number;
  expiresAt: number;
  ttlSeconds: number;
  nonce: string;
  isSpent: boolean;
  scope: 'audio_ingress' | 'privileged_mcp' | 'mesh_broadcast';
}

export interface IdempotencyWarrant {
  warrantId: string;
  idempotencyKey: string;
  toolName: string;
  issuedAt: number;
  status: 'PENDING' | 'COMMITTED' | 'REPLAY_GUARDED';
  digest: string;
  payloadHash: string;
}

export interface CamelotTelemetry {
  version: string;
  scarcityProtocol: {
    maxRamMB: number;
    allocatedRamMB: number;
    vramCeilingMB: number;
    vramCurrentMB: number;
    headroomPct: number;
  };
  bifrostAuth: {
    activeTokensCount: number;
    spentTokensCount: number;
    replaysPrevented: number;
    hmacAlgorithm: 'HMAC-SHA256';
    windowTtlSeconds: number;
  };
  warrantLedger: {
    totalWarrants: number;
    committedCount: number;
    duplicateRejections: number;
    ledgerStorage: 'sqlite_in_memory_cr_dt';
  };
  wasmExtractors: {
    target: 'wasm32-wasip1';
    zeroFfiStatus: 'optimal';
    gilBypass: boolean;
    acousticFrameTimeMs: number;
    semanticExtractionLatencyMs: number;
  };
  wgslCompute: {
    activeShader: 'lip_sync_viseme_interpolator.wgsl';
    frameRateFps: number;
    vramFootprintMB: number;
    offloadedFromJsThread: boolean;
  };
  ouroborosTernary: {
    quantizationBits: '1.58-bit';
    neonSimdMapping: 'ARM_NEON_ADD_VEC8';
    ternaryStates: [-1, 0, 1];
    cpuEfficiencyGain: string;
  };
  decoupledMesh: {
    bleMeshActive: boolean;
    nostrRelays: Array<{ url: string; latencyMs: number; connected: boolean }>;
    edgeNodesOnline: number;
    bitchatProtocolVersion: string;
    zeroInternetFallbackReady: boolean;
  };
}

export interface VoiceCloningProfile {
  id: string;
  name: string;
  sampleDurationSec: number;
  f0Hz: number;
  f1Hz: number;
  f2Hz: number;
  spectralCentroidHz: number;
  harmonicityRatio: number;
  timbreVector: number[];
  recordedAt: number;
}

export interface LatentBlendConfig {
  primaryVoice: string;
  secondaryVoice: string;
  blendRatio: number; // 0.0 = 100% primary, 1.0 = 100% secondary
}

export interface NostrKeypair {
  npub: string;
  nsec: string;
  pubkeyHex: string;
  relayUrls: string[];
  connectedPeers: number;
}

export interface ReplayAttackSimulationResult {
  targetWarrantKey: string;
  intercepted: boolean;
  securityVerdict: 'REPLAY_PREVENTED' | 'TOKEN_EXPIRED' | 'UNAUTHORIZED';
  detail: string;
  executionHalted: boolean;
  timestamp: number;
}

export interface OfflineMeshSyncStats {
  warrantsCount: number;
  enginesCount: number;
  cachedRoutesCount: number;
  cachedSynthesisCount: number;
  pendingJournalCount: number;
  lastSyncTimestamp: number;
  isMeshOffline: boolean;
  isSimulatedOffline: boolean;
  serviceWorkerActive: boolean;
  storageUsageBytes?: number;
}

export interface OfflineWarrantRecord {
  warrantId: string;
  idempotencyKey: string;
  toolName: string;
  issuedAt: number;
  status: 'COMMITTED' | 'COMMITTED_OFFLINE' | 'REPLAY_GUARDED';
  digest: string;
  result: Record<string, any>;
  origin: 'server_sqlite' | 'client_indexeddb';
}

export interface OfflineJournalEntry {
  id?: number;
  action: 'invoke_mcp' | 'route_voice' | 'synthesize_voice' | 'warrant_commit';
  payload: any;
  timestamp: number;
  synced: boolean;
}
