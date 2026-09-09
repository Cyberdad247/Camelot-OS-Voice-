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

// -------------------------------------------------------------
// ASSIMILATION PROTOCOL & SQUAD ORCHESTRATION TYPES
// -------------------------------------------------------------
export interface AssimilatedRepoInfo {
  id: string;
  repo: string;
  name: string;
  target_layer: string;
  topology_layer: TopologyLayer;
  role: string;
  capabilities: string[];
  latency_ms: number;
  vram_mb: number;
  status: 'assimilated_active' | 'syncing' | 'offline_cached';
}

export interface AssimilationCrystal {
  crystal_id: string;
  version: string;
  identity: string;
  architecture: string;
  system_state: string;
  timestamp: string;
  assimilated_repositories: AssimilatedRepoInfo[];
  execution_constraints: {
    hardware_floor: string;
    isolation_mechanic: string;
    heimdall_governance: string;
    airgap_trigger: string;
    neurosymbolic_proof: string;
  };
  commit_directive: string;
  sealed_status: string;
}

export interface SquadAgentTask {
  id: string;
  agentRole: 'Sir_Codex' | 'Sir_Boris' | 'Sir_Stitch' | 'Sir_Hydron' | 'Sir_Helio' | 'Sir_Octavian' | 'Lukas' | 'Anya_Ω' | 'Merlin_Ω';
  title: string;
  squadType: 'frontend' | 'security' | 'voice_synthesis' | 'research' | 'bare_metal';
  targetRepo: string;
  status: 'queued' | 'executing' | 'completed' | 'verified';
  latencyMs: number;
  ramDeltaMB: number;
  outputPayload?: string;
}

export interface SquadDagExecutionResult {
  dagId: string;
  initiative: string;
  status: 'SEALED_AND_VERIFIED';
  totalTasks: number;
  completedTasks: number;
  executionTimeMs: number;
  tasks: SquadAgentTask[];
  consensusScore: number;
  memoryDeltaTotalMB: number;
  enterpriseChannelBroadcast: {
    channel: string;
    messageId: string;
    delivered: boolean;
  };
}

export interface AmbientMemoryNode {
  id: string;
  timestamp: number;
  sourceDevice: 'OMI_Wearable_BLE' | 'Realtime_Voice_Mic' | 'Desktop_SenseVoice';
  transcript: string;
  extractedSlots: Record<string, string>;
  spatialContext: string;
  importanceWeight: number;
  vadLatencyMs: number;
}

export interface CyberdadNodeInfo {
  repo: string;
  name: string;
  layer: string;
  vfs_mount: string;
  tier: string;
  role: string;
  latency_ms: number;
  vram_mb: number;
  status: string;
}

export interface CyberdadCrystal {
  crystal_id: string;
  version: string;
  identity: string;
  architecture: string;
  system_state: string;
  operators: string[];
  timestamp: string;
  integrated_nodes: Record<string, CyberdadNodeInfo>;
  hardware_and_safety_constraints: {
    hardware_ceiling: string;
    isolation: string;
    governance: string;
    airgap_trigger: string;
    proof_check: string;
  };
  commit_directive: string;
  sealed_status: string;
}

export interface SkillscriptTrialResult {
  runId: string;
  macroScript: string;
  sandbox: string;
  status: 'MUTATION_VERIFIED' | 'FAILED';
  mutationTarget: string;
  astDiffLines: number;
  executionTimeMs: number;
  ramDeltaMB: number;
  operator: string;
  proofHash: string;
  gepPatchApplied: boolean;
  logs: string[];
}

export interface GoLockResult {
  command: '//GO';
  status: 'COMMITTED_AND_SEALED';
  targetBranch: 'main';
  activeNodesCount: number;
  crystalId: string;
  warrantSignature: string;
  timestamp: number;
  committedRepositories: string[];
  message: string;
}

// -------------------------------------------------------------
// SYNC MANAGER & LOCAL STORAGE / INDEXEDDB INTEGRATION TYPES
// -------------------------------------------------------------
export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface PendingChange {
  id: string;
  source: 'local_storage' | 'indexed_db';
  action: string;
  endpoint?: string;
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  payload: any;
  timestamp: number;
  retryCount: number;
}

export interface SyncNotificationState {
  status: SyncStatus;
  message: string;
  isOnline: boolean;
  pendingCount: number;
  syncedCount: number;
  lastSyncedTimestamp: number | null;
  error?: string | null;
  currentBatchItem?: number;
  totalBatchItems?: number;
  batchActionName?: string;
  batchProgressPercent?: number;
}

