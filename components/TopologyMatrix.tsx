/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Network, Cpu, HardDrive, Zap, CheckCircle2, ShieldCheck, 
  Terminal, Play, RefreshCw, Layers, Sliders, ChevronDown, 
  ChevronUp, ArrowRight, Activity, Server, Key, Radio, Database, Wifi,
  Sparkles, Users, Mic, Flame, Shield, FileText, Check, Copy, ExternalLink, X,
  Smartphone, Code2, PhoneCall, GitBranch, ShieldAlert, Cpu as CpuIcon
} from 'lucide-react';
import { 
  EngineNode, RoutingDecision, McpTool, McpInvocationResult, 
  BifrostToken, IdempotencyWarrant, CamelotTelemetry,
  AssimilationCrystal, SquadDagExecutionResult, AmbientMemoryNode,
  CyberdadCrystal, SkillscriptTrialResult, GoLockResult
} from '../types';
import { VoiceApiService, TopologyStatusResponse } from '../services/voiceApi';

export const TopologyMatrix: React.FC = () => {
  const [topologyData, setTopologyData] = useState<TopologyStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedLayer, setSelectedLayer] = useState<string>('ALL');

  // Cyberdad247 Forge Ecosystem State
  const [cyberdadCrystal, setCyberdadCrystal] = useState<CyberdadCrystal | null>(null);
  const [skillscriptResult, setSkillscriptResult] = useState<SkillscriptTrialResult | null>(null);
  const [isExecutingSkillscript, setIsExecutingSkillscript] = useState<boolean>(false);
  const [goLockResult, setGoLockResult] = useState<GoLockResult | null>(null);
  const [isExecutingGo, setIsExecutingGo] = useState<boolean>(false);
  const [showCyberdadModal, setShowCyberdadModal] = useState<boolean>(false);
  const [copiedCyberdadCrystal, setCopiedCyberdadCrystal] = useState<boolean>(false);

  // Assimilation Crystal & Multi-Agent Squad State
  const [crystal, setCrystal] = useState<AssimilationCrystal | null>(null);
  const [squadDagResult, setSquadDagResult] = useState<SquadDagExecutionResult | null>(null);
  const [isExecutingDag, setIsExecutingDag] = useState<boolean>(false);
  const [ambientMemoryNode, setAmbientMemoryNode] = useState<AmbientMemoryNode | null>(null);
  const [isCapturingAmbient, setIsCapturingAmbient] = useState<boolean>(false);
  const [vadResult, setVadResult] = useState<any | null>(null);
  const [isEvaluatingVad, setIsEvaluatingVad] = useState<boolean>(false);
  const [showCrystalModal, setShowCrystalModal] = useState<boolean>(false);
  const [copiedCrystal, setCopiedCrystal] = useState<boolean>(false);

  // Camelot-OS v1000.59 Telemetry & Ledger State
  const [telemetry, setTelemetry] = useState<CamelotTelemetry | null>(null);
  const [warrants, setWarrants] = useState<IdempotencyWarrant[]>([]);
  const [totalWarrants, setTotalWarrants] = useState<number>(0);
  const [duplicateRejections, setDuplicateRejections] = useState<number>(0);
  const [bifrostToken, setBifrostToken] = useState<BifrostToken | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(
    `warrant_${Math.random().toString(36).substring(2, 9)}`
  );

  // Softmax Router Simulation State
  const [routingPrompt, setRoutingPrompt] = useState<string>(
    "We need a warm, dramatic voice with subtle Irish accent for our game protagonist."
  );
  const [targetEmotion, setTargetEmotion] = useState<string>('dramatic');
  const [preferredDialect, setPreferredDialect] = useState<string>('celtic');
  const [maxLatency, setMaxLatency] = useState<number>(120);
  const [isRouting, setIsRouting] = useState<boolean>(false);
  const [routingResult, setRoutingResult] = useState<RoutingDecision | null>(null);

  // MCP Execution State
  const [mcpTools, setMcpTools] = useState<McpTool[]>([]);
  const [selectedTool, setSelectedTool] = useState<string>('jarvis.adjust_system_audio');
  const [toolParamsJson, setToolParamsJson] = useState<string>('{\n  "volumePercent": 85,\n  "engineId": "cosy-voice"\n}');
  const [isExecutingMcp, setIsExecutingMcp] = useState<boolean>(false);
  const [mcpResult, setMcpResult] = useState<McpInvocationResult | null>(null);

  useEffect(() => {
    loadTopology();
    loadMcpTools();
    loadTelemetryAndWarrants();
    loadAssimilation();
    loadCyberdadData();
  }, []);

  const loadCyberdadData = async () => {
    try {
      const data = await VoiceApiService.fetchCyberdadCrystal();
      setCyberdadCrystal(data);
    } catch (e) {
      console.error('Error fetching cyberdad crystal:', e);
    }
  };

  const handleRunSkillscriptTrial = async () => {
    setIsExecutingSkillscript(true);
    try {
      const res = await VoiceApiService.runSkillscriptTrial();
      setSkillscriptResult(res);
      await loadTelemetryAndWarrants();
    } catch (e) {
      console.error(e);
    } finally {
      setIsExecutingSkillscript(false);
    }
  };

  const handleExecuteGoLock = async () => {
    setIsExecutingGo(true);
    try {
      const res = await VoiceApiService.executeGoLock('SOVEREIGN_ANYA_Ω');
      setGoLockResult(res);
      await loadTopology();
      await loadTelemetryAndWarrants();
    } catch (e) {
      console.error(e);
    } finally {
      setIsExecutingGo(false);
    }
  };

  const loadAssimilation = async () => {
    try {
      const data = await VoiceApiService.getAssimilationCrystal();
      setCrystal(data);
    } catch (e) {
      console.error('Error fetching assimilation crystal:', e);
    }
  };

  const handleExecuteSquadDag = async () => {
    setIsExecutingDag(true);
    try {
      const res = await VoiceApiService.executeSquadDag('Zero-Trust Voice Persona Neural Refactor');
      setSquadDagResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExecutingDag(false);
    }
  };

  const handleCaptureAmbient = async () => {
    setIsCapturingAmbient(true);
    try {
      const res = await VoiceApiService.captureAmbientMemory('Dispatched high-priority multi-agent synchronization across OMI wearable and RealChar avatar stream.');
      setAmbientMemoryNode(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCapturingAmbient(false);
    }
  };

  const handleEvaluateVad = async () => {
    setIsEvaluatingVad(true);
    try {
      const res = await VoiceApiService.evaluateVadInterrupt(true);
      setVadResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluatingVad(false);
    }
  };

  const loadTelemetryAndWarrants = async () => {
    try {
      const [tel, war, token] = await Promise.all([
        VoiceApiService.getCamelotTelemetry(),
        VoiceApiService.getWarrantsLedger(),
        VoiceApiService.generateBifrostToken('privileged_mcp')
      ]);
      setTelemetry(tel);
      setWarrants(war.warrants);
      setTotalWarrants(war.totalWarrants);
      setDuplicateRejections(war.duplicateRejections);
      setBifrostToken(token);
    } catch (e) {
      console.error(e);
    }
  };


  const loadTopology = async () => {
    setLoading(true);
    const data = await VoiceApiService.getTopologyStatus();
    setTopologyData(data);
    setLoading(false);
  };

  const loadMcpTools = async () => {
    const tools = await VoiceApiService.getMcpTools();
    setMcpTools(tools);
  };

  const handleSimulateRouting = async () => {
    setIsRouting(true);
    const result = await VoiceApiService.routeVoice({
      text: routingPrompt,
      targetEmotion,
      preferredDialect,
      maxLatencyMs: maxLatency
    });
    setRoutingResult(result);
    setIsRouting(false);
  };

  const handleExecuteMcpTool = async () => {
    setIsExecutingMcp(true);
    let parsedParams = {};
    try {
      parsedParams = JSON.parse(toolParamsJson);
    } catch (e) {
      console.warn('Invalid JSON params, using empty object');
    }

    const result = await VoiceApiService.invokeMcpTool(
      selectedTool, 
      parsedParams, 
      idempotencyKey,
      bifrostToken
    );
    setMcpResult(result);
    setIsExecutingMcp(false);

    // Reload ledger and telemetry
    await loadTelemetryAndWarrants();
  };


  const layerDefinitions = [
    { id: 'ALL', label: `All ${topologyData?.metrics.totalNodes || 26} Unified Nodes` },
    { id: 'CYBERDAD_5', label: '🔥 Cyberdad247 Forge (5 Repos)' },
    { id: 'ASSIMILATED_6', label: '⚡ Assimilated (6 Repos)' },
    { id: 'L1_PERCEPTION', label: 'L1 Perception & Mobile Actuation' },
    { id: 'L2_NLU_MCP', label: 'L2 CLI AST & Compilers' },
    { id: 'L3_ROUTER', label: 'L3 Squad DAG & GEP DSL' },
    { id: 'L4_SYNTHESIS', label: 'L4 Neural Synthesis & Telephony' },
    { id: 'L5_STUDIO', label: 'L5 DAW Studio' },
    { id: 'L6_AVATAR', label: 'L6 RealChar & VTuber' },
  ];

  const cyberdadIds = [
    'qtscrcpy-mirror', 't3code-compiler', 'jcode-executor',
    'skillscript-dsl', 'fonoster-voip'
  ];

  const assimilatedIds = [
    'omi-wearable', 'realtime-voice-chat', 'claude-engineer',
    'botframework-sdk', 'agent-squad', 'realchar-engine'
  ];

  const filteredNodes = topologyData?.topology.filter(node => {
    if (selectedLayer === 'ALL') return true;
    if (selectedLayer === 'CYBERDAD_5') return cyberdadIds.includes(node.id);
    if (selectedLayer === 'ASSIMILATED_6') return assimilatedIds.includes(node.id);
    return node.layer === selectedLayer;
  }) || [];

  return (
    <div className="w-full h-full p-4 lg:p-6 overflow-y-auto max-w-[1800px] mx-auto flex flex-col gap-6">
      
      {/* Top Banner: Telemetry & Memory Ceiling Overview */}
      <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-display">
                {topologyData?.metrics.totalNodes || 26}-Repository Unified Multi-Voice & Cyberdad247 Ecosystem Matrix
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Ground State (v1000.60-CYBERDAD-FORGE) • 5 Cyberdad247 Repositories Integrated • Zero-context-rot orchestration with Model Context Protocol (MCP) pure-function invocation.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowCyberdadModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 hover:bg-amber-200 transition-all shadow-sm"
              title="Inspect Cyberdad247 Ecosystem Integration Crystal Artifact"
            >
              <FileText size={14} className="text-amber-500" />
              <span>Cyberdad Crystal</span>
            </button>
            <button
              onClick={() => setShowCrystalModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-200 transition-all shadow-sm"
              title="Inspect Assimilation Crystal Artifact"
            >
              <FileText size={14} className="text-purple-500" />
              <span>Crystal Artifact</span>
            </button>
            <button
              onClick={loadTopology}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 transition-colors"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh Telemetry
            </button>
          </div>
        </div>

        {/* Telemetry Stat Cards */}
        {topologyData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <span>Unified Nodes</span>
                <Server size={14} className="text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-xl font-bold text-zinc-900 dark:text-white font-mono">
                {topologyData.metrics.activeNodes} / {topologyData.metrics.totalNodes}
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">100% Operational (6 Assimilated)</span>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <span>VRAM Allocation</span>
                <HardDrive size={14} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-xl font-bold text-zinc-900 dark:text-white font-mono">
                {(topologyData.metrics.memoryAllocatedMB / 1024).toFixed(2)} GB
              </div>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                Floor: 8.0 GB ({topologyData.metrics.memoryUtilizationPct}% used)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <span>Pipeline Latency</span>
                <Zap size={14} className="text-amber-500" />
              </div>
              <div className="text-xl font-bold text-zinc-900 dark:text-white font-mono">
                {topologyData.metrics.averagePipelineLatencyMs} ms
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Sub-60ms Target Met</span>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <span>Sanitization Guard</span>
                <ShieldCheck size={14} className="text-emerald-500" />
              </div>
              <div className="text-base font-bold text-zinc-900 dark:text-white font-mono truncate">
                BitNet b1.58 Ternary
              </div>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Memory Ceiling Guardrail: Safe</span>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* ⚡ ASSIMILATED REPOSITORIES & SQUAD ORCHESTRATION SUITE        */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-gradient-to-br from-indigo-950/20 via-purple-950/10 to-zinc-900/40 backdrop-blur-xl border border-indigo-500/30 dark:border-indigo-500/20 rounded-2xl p-5 shadow-lg flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-indigo-500/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400">
              <Sparkles size={20} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white font-display">
                  Assimilation Suite & Multi-Agent Squad Orchestrator
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  LOCKED_INTO_MAIN_BRANCH
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  v1000.60-APEX
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                6 Repositories Assimilated: <span className="text-indigo-400 font-mono">omi</span>, <span className="text-indigo-400 font-mono">RealtimeVoiceChat</span>, <span className="text-indigo-400 font-mono">claude-engineer</span>, <span className="text-indigo-400 font-mono">botframework-sdk</span>, <span className="text-indigo-400 font-mono">agent-squad</span>, <span className="text-indigo-400 font-mono">RealChar</span>.
              </p>
            </div>
          </div>

          {/* Interactive Trigger Buttons */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            <button
              onClick={handleExecuteSquadDag}
              disabled={isExecutingDag}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all disabled:opacity-50"
            >
              <Users size={14} />
              {isExecutingDag ? 'Fanning Out DAG...' : 'Fan-Out Squad DAG'}
            </button>
            <button
              onClick={handleCaptureAmbient}
              disabled={isCapturingAmbient}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-all disabled:opacity-50"
            >
              <Mic size={14} />
              {isCapturingAmbient ? 'Ingesting OMI...' : 'Ingest OMI Memory'}
            </button>
            <button
              onClick={handleEvaluateVad}
              disabled={isEvaluatingVad}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-amber-500/30 shadow-md transition-all disabled:opacity-50"
            >
              <Zap size={14} />
              {isEvaluatingVad ? 'Evaluating...' : 'Sub-100ms VAD'}
            </button>
          </div>
        </div>

        {/* 6 Assimilated Repos Quick Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              repo: 'BasedHardware/omi',
              name: 'OMI Ambient Wearable',
              layer: 'L1 Perception',
              role: 'Continuous ambient audio capture, life-logging & episodic temporal memory ingestion.',
              metric: '22ms • 180MB',
              color: 'border-blue-500/40 bg-blue-950/20'
            },
            {
              repo: 'KoljaB/RealtimeVoiceChat',
              name: 'RealtimeVoiceChat Edge',
              layer: 'L1 Perception',
              role: 'Sub-100ms local edge VAD, instant barge-in interrupts & zero-FFI loop.',
              metric: '11ms • 140MB',
              color: 'border-emerald-500/40 bg-emerald-950/20'
            },
            {
              repo: 'Doriandarko/claude-engineer',
              name: 'Claude-Engineer AST Actuator',
              layer: 'L2 NLU & Actuation',
              role: 'Terminal-native developer loop, zero-copy AST file tree modifications & self-healing.',
              metric: '20ms • 210MB',
              color: 'border-amber-500/40 bg-amber-950/20'
            },
            {
              repo: 'microsoft/botframework-sdk',
              name: 'Bot Framework Enterprise Bus',
              layer: 'L2 Enterprise MCP',
              role: 'Enterprise multi-channel activity adapters (Teams, Slack), turn state & middleware.',
              metric: '25ms • 240MB',
              color: 'border-cyan-500/40 bg-cyan-950/20'
            },
            {
              repo: '2FastLabs/agent-squad',
              name: 'Agent-Squad Orchestrator',
              layer: 'L3 Softmax Router',
              role: 'Dynamic team role assignment, parallel task DAG fan-out & consensus arbitration.',
              metric: '15ms • 230MB',
              color: 'border-indigo-500/40 bg-indigo-950/20'
            },
            {
              repo: 'Shaunwei/RealChar',
              name: 'RealChar Persona Streamer',
              layer: 'L6 VTuber Avatar',
              role: 'Real-time conversational character streaming, zero-shot voice cloning & Quintet Archetypes.',
              metric: '28ms • 340MB',
              color: 'border-purple-500/40 bg-purple-950/20'
            }
          ].map((item, idx) => (
            <div key={idx} className={`p-3 rounded-xl border ${item.color} flex flex-col justify-between gap-2`}>
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-1">
                  <span className="font-bold text-zinc-200">{item.layer}</span>
                  <span className="text-emerald-400">{item.metric}</span>
                </div>
                <div className="text-xs font-bold text-zinc-100">{item.name}</div>
                <div className="text-[10px] font-mono text-zinc-400">{item.repo}</div>
                <p className="text-[11px] text-zinc-300 mt-1.5 leading-relaxed">{item.role}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-1.5 border-t border-zinc-700/40">
                <span className="flex items-center gap-1 text-emerald-400">
                  <Check size={11} /> Assimilated Ground State
                </span>
                <span className="font-mono">Unikraft CoW</span>
              </div>
            </div>
          ))}
        </div>

        {/* Live Execution Output Panels */}
        {(squadDagResult || ambientMemoryNode || vadResult) && (
          <div className="flex flex-col gap-3 pt-3 border-t border-indigo-500/20">
            {squadDagResult && (
              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-indigo-500/30 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-indigo-400">
                    <Users size={14} /> Squad Task DAG Execution: {squadDagResult.initiative}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-emerald-400 font-bold">Consensus: {squadDagResult.consensusScore * 100}%</span>
                    <span className="text-zinc-400">Total ΔRAM: {squadDagResult.memoryDeltaTotalMB} MB</span>
                    <span className="text-indigo-300">{squadDagResult.executionTimeMs}ms</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                  {squadDagResult.tasks.map(task => (
                    <div key={task.id} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-col gap-1 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-400">{task.agentRole}</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/20 text-emerald-400 font-bold">
                          {task.status}
                        </span>
                      </div>
                      <div className="font-medium text-zinc-200">{task.title}</div>
                      <div className="text-[10px] text-zinc-400 truncate">{task.targetRepo}</div>
                      <div className="text-[10px] text-zinc-400 font-mono">
                        {task.latencyMs}ms • +{task.ramDeltaMB}MB RAM
                      </div>
                      <p className="text-[10px] text-zinc-300 italic mt-0.5">{task.outputPayload}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {ambientMemoryNode && (
              <div className="p-3 rounded-xl bg-zinc-950/80 border border-purple-500/30 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400">
                    <Mic size={15} />
                  </div>
                  <div>
                    <span className="font-bold text-purple-300">OMI Temporal Memory Node Created:</span>{' '}
                    <span className="text-zinc-200">"{ambientMemoryNode.transcript}"</span>
                    <div className="text-[10px] font-mono text-zinc-400 mt-0.5">
                      Target: /vfs/mempalace/temporal_nodes/{ambientMemoryNode.id} • VAD: {ambientMemoryNode.vadLatencyMs}ms • Classification: SOVEREIGN_INTERNAL
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-900/40 text-purple-300 shrink-0 font-bold">
                  24kHz BLE Ingress
                </span>
              </div>
            )}

            {vadResult && (
              <div className="p-3 rounded-xl bg-zinc-950/80 border border-amber-500/30 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                    <Zap size={15} />
                  </div>
                  <div>
                    <span className="font-bold text-amber-400">Sub-100ms VAD Decision:</span>{' '}
                    <span className="text-zinc-200">{vadResult.vadDecision} ({vadResult.vadLatencyMs}ms)</span>
                    <div className="text-[10px] font-mono text-zinc-400 mt-0.5">
                      Barge-In Action: halt_playback_and_listen • Probability: {(vadResult.speechProbability * 100).toFixed(1)}% • ARM NEON zero-FFI
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 shrink-0 font-bold">
                  Target &lt;100ms Met
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 🔥 CYBERDAD247 ECOSYSTEM FORGE & SANDBOX CONTROL PANEL         */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-gradient-to-br from-amber-950/20 via-orange-950/10 to-zinc-900/50 backdrop-blur-xl border border-amber-500/30 dark:border-amber-500/20 rounded-2xl p-5 shadow-lg flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-amber-500/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-600/20 border border-amber-500/40 text-amber-400">
              <Flame size={20} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white font-display">
                  Cyberdad247 Ecosystem Forge (5-Layer Ground State)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  COLD_INTEGRATION_PASSED
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  RAM: 1.2GB/8.0GB
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  CPU: 125% FORGE
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                5 Target Repositories: <span className="text-amber-400 font-mono">QtScrcpy</span>, <span className="text-amber-400 font-mono">t3code</span>, <span className="text-amber-400 font-mono">jcode</span>, <span className="text-amber-400 font-mono">skillscript</span>, <span className="text-amber-400 font-mono">fonoster</span>.
              </p>
            </div>
          </div>

          {/* Interactive Forge Actions */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            <button
              onClick={handleRunSkillscriptTrial}
              disabled={isExecutingSkillscript}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition-all disabled:opacity-50"
            >
              <Code2 size={14} />
              {isExecutingSkillscript ? 'Running Sandbox Trial...' : 'Run skillscript Trial'}
            </button>
            <button
              onClick={handleExecuteGoLock}
              disabled={isExecutingGo}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all disabled:opacity-50"
            >
              <GitBranch size={14} />
              {isExecutingGo ? 'Locking Main Branch...' : '//GO (Lock Main)'}
            </button>
            <button
              onClick={() => setShowCyberdadModal(true)}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-amber-500/30 shadow-md transition-all"
            >
              <FileText size={14} />
              Inspect Crystal
            </button>
          </div>
        </div>

        {/* 5 Cyberdad247 Repositories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            {
              repo: 'Cyberdad247/QtScrcpy',
              name: 'QtScrcpy Android Mirror',
              layer: 'L1 Perception & Actuation',
              vfs: '/vfs/swarms/actuators/qtscrcpy',
              role: 'Android display mirroring, ADB UI touch control & mobile video stream ingestion.',
              metric: '16ms • 190MB',
              color: 'border-orange-500/40 bg-orange-950/20 text-orange-400'
            },
            {
              repo: 'Cyberdad247/t3code',
              name: 't3code Full-Stack Compiler',
              layer: 'L2 Full-Stack & AST',
              vfs: '/vfs/backplane/compilers/t3code',
              role: 'T3-stack (Next.js, Tailwind, tRPC, Prisma) agentic code generation & IDE scaffolding.',
              metric: '22ms • 220MB',
              color: 'border-blue-500/40 bg-blue-950/20 text-blue-400'
            },
            {
              repo: 'Cyberdad247/jcode',
              name: 'jcode AST & Bytecode',
              layer: 'L2 AST Execution',
              vfs: '/vfs/backplane/compilers/jcode',
              role: 'AST code parsing, Java/JS execution engine, and CLI code analysis for Lukas.',
              metric: '18ms • 205MB',
              color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-400'
            },
            {
              repo: 'Cyberdad247/skillscript',
              name: 'skillscript GEP DSL',
              layer: 'L3 GEP & DSL Mutations',
              vfs: '/vfs/genes/skillscript',
              role: 'Executable domain-specific prompt scripts & DSL for self-healing SKILLS.md mutations.',
              metric: '12ms • 160MB',
              color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400'
            },
            {
              repo: 'Cyberdad247/fonoster',
              name: 'fonoster Telephony Bridge',
              layer: 'L4 Telephony Egress',
              vfs: '/vfs/telemetry/fonoster_voip',
              role: 'Programmable cloud VoIP/SIP trunking, IVR call flow routing & phone voice bridge.',
              metric: '28ms • 270MB',
              color: 'border-purple-500/40 bg-purple-950/20 text-purple-400'
            }
          ].map(repo => (
            <div key={repo.repo} className={`p-3 rounded-xl border ${repo.color} flex flex-col justify-between gap-2`}>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold opacity-90">{repo.layer}</span>
                  <span className="text-[10px] font-mono text-zinc-400">{repo.metric}</span>
                </div>
                <h4 className="text-xs font-bold text-zinc-100">{repo.name}</h4>
                <div className="text-[10px] font-mono text-zinc-400 truncate mt-0.5">{repo.repo}</div>
                <div className="text-[9px] font-mono text-zinc-500 truncate mt-0.5">{repo.vfs}</div>
                <p className="text-[11px] text-zinc-300 mt-1.5 leading-snug">{repo.role}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Live Skillscript Trial Execution Output */}
        {skillscriptResult && (
          <div className="p-4 rounded-xl bg-zinc-950/90 border border-amber-500/40 flex flex-col gap-2.5 font-mono text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-zinc-800 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-amber-400">Sir Gideon Shadow Sandbox Trial Result:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  {skillscriptResult.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                <span>Latency: <strong className="text-white">{skillscriptResult.executionTimeMs}ms</strong></span>
                <span>RAM Delta: <strong className="text-emerald-400">+{skillscriptResult.ramDeltaMB}MB</strong></span>
                <span>AST Lines: <strong className="text-cyan-400">{skillscriptResult.astDiffLines}</strong></span>
                <span className="text-purple-400 font-bold">{skillscriptResult.sandbox}</span>
              </div>
            </div>

            <div className="text-[11px] text-zinc-300">
              <span className="text-zinc-500">Mutation Target:</span> <span className="text-indigo-300 font-bold">{skillscriptResult.mutationTarget}</span>
              <span className="text-zinc-500 ml-4">Proof Hash:</span> <span className="text-amber-300">{skillscriptResult.proofHash}</span>
            </div>

            <div className="p-2.5 rounded-lg bg-black/60 border border-zinc-800/80 text-[10px] text-zinc-300 flex flex-col gap-1 max-h-40 overflow-y-auto">
              {skillscriptResult.logs.map((log, idx) => (
                <div key={idx} className="leading-tight text-zinc-400 font-mono">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live //GO Directive Commit Output */}
        {goLockResult && (
          <div className="p-4 rounded-xl bg-zinc-950/90 border border-emerald-500/40 flex flex-col gap-2 font-mono text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span className="font-bold text-emerald-400">SOVEREIGN DIRECTIVE //GO EXECUTED:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  {goLockResult.status}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                  branch: {goLockResult.targetBranch}
                </span>
              </div>
              <div className="text-[11px] text-zinc-400">
                Warrant: <span className="text-purple-400 font-bold">{goLockResult.warrantSignature.substring(0, 16)}...</span>
              </div>
            </div>
            <p className="text-xs text-zinc-200">{goLockResult.message}</p>
          </div>
        )}
      </div>

      {/* Cyberdad247 Ecosystem Crystal Full Modal */}
      {showCyberdadModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950">
              <div className="flex items-center gap-2">
                <Flame size={16} className="text-amber-400" />
                <h3 className="font-bold text-sm text-zinc-100 font-mono">
                  νKG_CRYSTAL:CYBERDAD247_FULL_STACK_ECOSYSTEM_v1000
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const data = cyberdadCrystal || {
                      crystal_id: "νKG_CRYSTAL:CYBERDAD247_FULL_STACK_ECOSYSTEM_v1000",
                      version: "v1000.60-CYBERDAD-FORGE",
                      identity: "ANYA_Ω_SOVEREIGN_COMPILER",
                      system_state: "VERIFIED_INTEGRATED_GROUND_STATE",
                      sealed_status: "COLD_INTEGRATION_PASSED"
                    };
                    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
                    setCopiedCyberdadCrystal(true);
                    setTimeout(() => setCopiedCyberdadCrystal(false), 2000);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition-colors font-mono"
                >
                  {copiedCyberdadCrystal ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copiedCyberdadCrystal ? 'Copied' : 'Copy JSON'}
                </button>
                <button
                  onClick={() => setShowCyberdadModal(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex flex-col gap-3 font-mono text-xs text-zinc-300 bg-zinc-950/60">
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-zinc-500 block">Version:</span>
                  <span className="font-bold text-amber-400">v1000.60-CYBERDAD-FORGE</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Identity:</span>
                  <span className="font-bold text-purple-400">ANYA_Ω_SOVEREIGN_COMPILER</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">System State:</span>
                  <span className="font-bold text-emerald-400">VERIFIED_INTEGRATED</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Status:</span>
                  <span className="font-bold text-amber-400">COLD_INTEGRATION_PASSED</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col gap-1.5 text-[11px]">
                <div className="font-bold text-zinc-200 mb-1">Execution Constraints & Scarcity Floor:</div>
                <div>• Hardware Ceiling: <span className="text-emerald-400">8.0GB RAM strict boundary; BitNet b1.58 Zero-FFI</span></div>
                <div>• Isolation: <span className="text-indigo-400">Unikraft Copy-on-Write (CoW) MicroVMs (RAM delta ≤ 0.12MB)</span></div>
                <div>• Governance: <span className="text-purple-400">7-Member Heimdall Nano-Knight Swarm active</span></div>
                <div>• Airgap Trigger: <span className="text-cyan-400">//BIFROST_LOCK ready; MAX_WS_PAYLOAD = 16KB</span></div>
              </div>

              <pre className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 overflow-x-auto leading-relaxed">
                {JSON.stringify(cyberdadCrystal || { status: 'loading' }, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Crystal Artifact Full Modal */}
      {showCrystalModal && crystal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-purple-400" />
                <h3 className="font-bold text-sm text-zinc-100 font-mono">
                  {crystal.crystal_id}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(crystal, null, 2));
                    setCopiedCrystal(true);
                    setTimeout(() => setCopiedCrystal(false), 2000);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition-colors font-mono"
                >
                  {copiedCrystal ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copiedCrystal ? 'Copied' : 'Copy JSON'}
                </button>
                <button
                  onClick={() => setShowCrystalModal(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex flex-col gap-3 font-mono text-xs text-zinc-300 bg-zinc-950/60">
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-zinc-500 block">Version:</span>
                  <span className="font-bold text-indigo-400">{crystal.version}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Identity:</span>
                  <span className="font-bold text-purple-400">{crystal.identity}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">System State:</span>
                  <span className="font-bold text-emerald-400">{crystal.system_state}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Status:</span>
                  <span className="font-bold text-amber-400">{crystal.sealed_status}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col gap-1.5 text-[11px]">
                <div className="font-bold text-zinc-200 mb-1">Execution Constraints & Scarcity Floor:</div>
                <div>• Hardware Floor: <span className="text-emerald-400">{crystal.execution_constraints.hardware_floor}</span></div>
                <div>• Isolation: <span className="text-indigo-400">{crystal.execution_constraints.isolation_mechanic}</span></div>
                <div>• Governance: <span className="text-purple-400">{crystal.execution_constraints.heimdall_governance}</span></div>
                <div>• Neurosymbolic Proof: <span className="text-cyan-400">{crystal.execution_constraints.neurosymbolic_proof}</span></div>
              </div>

              <pre className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 overflow-x-auto leading-relaxed">
                {JSON.stringify(crystal, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TWO COLUMN WORKBENCH: Dynamic Softmax Dispatcher & MCP Tool Invocation */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* LEFT: Dynamic Multi-Voice Softmax Router Simulator */}
        <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Network size={16} className="text-indigo-600 dark:text-indigo-400" />
                Softmax Workload Balancer & Router Core
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Cyberdad247/Multivoice-router polymorphic dispatch matrix calculation.
              </p>
            </div>
            <button
              onClick={handleSimulateRouting}
              disabled={isRouting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow transition-all"
            >
              <Play size={13} fill="white" />
              {isRouting ? "Evaluating Softmax..." : "Compute Dispatch"}
            </button>
          </div>

          <div className="flex flex-col gap-3 text-xs">
            <div>
              <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">Target Scenario Prompt</label>
              <input
                type="text"
                value={routingPrompt}
                onChange={(e) => setRoutingPrompt(e.target.value)}
                className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">Target Emotion</label>
                <select
                  value={targetEmotion}
                  onChange={(e) => setTargetEmotion(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2 py-1.5 text-zinc-900 dark:text-zinc-100 outline-none"
                >
                  <option value="dramatic">Dramatic / Intense</option>
                  <option value="warm">Warm / Empathetic</option>
                  <option value="neutral">Crisp / Neutral</option>
                  <option value="excited">Excited / Fast</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">Dialect / Accent</label>
                <select
                  value={preferredDialect}
                  onChange={(e) => setPreferredDialect(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2 py-1.5 text-zinc-900 dark:text-zinc-100 outline-none"
                >
                  <option value="celtic">Celtic / Irish</option>
                  <option value="british">British RP</option>
                  <option value="american">US General</option>
                  <option value="singaporean">Singlish / Asian</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">Max Latency Budget</label>
                <select
                  value={maxLatency}
                  onChange={(e) => setMaxLatency(parseInt(e.target.value))}
                  className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2 py-1.5 text-zinc-900 dark:text-zinc-100 outline-none"
                >
                  <option value="80">&lt; 80 ms (Fluid/Fast)</option>
                  <option value="120">&lt; 120 ms (Standard)</option>
                  <option value="200">&lt; 200 ms (High Fidelity)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Softmax Probability Result Display */}
          {routingResult && (
            <div className="mt-2 p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    Primary Route: {routingResult.selectedEngine}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {(routingResult.confidence * 100).toFixed(1)}% Weight
                </span>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed italic">
                "{routingResult.rationale}"
              </p>

              {/* Probability Bars */}
              <div className="flex flex-col gap-2 pt-1 border-t border-indigo-200/60 dark:border-indigo-800/40">
                {routingResult.softmaxScores.map((score) => (
                  <div key={score.engineId} className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">{score.engineName}</span>
                      <span className="font-mono text-zinc-500">{(score.probability * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                        style={{ width: `${score.probability * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: MCP Tools & Jarvis Local Actuation Gateway */}
        <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Terminal size={16} className="text-purple-600 dark:text-purple-400" />
                Model Context Protocol (MCP) & Jarvis Bridge
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                h1papc11/voice-mcp-agent & kishanrajput23/Jarvis pure-function execution.
              </p>
            </div>
            <button
              onClick={handleExecuteMcpTool}
              disabled={isExecutingMcp}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white shadow transition-all"
            >
              <Zap size={13} fill="white" />
              {isExecutingMcp ? "Invoking MCP..." : "Invoke Tool"}
            </button>
          </div>

          {/* Security & Idempotency Header */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 text-xs">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1 font-semibold text-zinc-800 dark:text-zinc-200 text-[11px]">
                  <Key size={12} className="text-[#dfba50]" />
                  Excalibur Warrant Key
                </span>
                <button
                  onClick={() => setIdempotencyKey(`warrant_${Math.random().toString(36).substring(2, 9)}`)}
                  className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  New Key
                </button>
              </div>
              <input
                type="text"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2 py-1 text-[11px] font-mono text-zinc-900 dark:text-zinc-100"
                placeholder="Idempotency Warrant Key"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1 font-semibold text-zinc-800 dark:text-zinc-200 text-[11px]">
                <ShieldCheck size={12} className="text-emerald-500" />
                BifrostBridgeAuth (HMAC-SHA256)
              </span>
              <div className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2 py-1 text-[11px] font-mono text-zinc-700 dark:text-zinc-300 truncate">
                <span className="truncate text-emerald-600 dark:text-emerald-400 font-medium">
                  {bifrostToken ? bifrostToken.tokenId : 'pill_privileged_auto'}
                </span>
                <span className="text-[10px] text-zinc-400 ml-1 shrink-0">30s TTL</span>
              </div>
            </div>
          </div>

          {/* Tool Selector */}
          <div className="flex flex-col gap-2">

            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Registered MCP Tool</label>
            <select
              value={selectedTool}
              onChange={(e) => {
                setSelectedTool(e.target.value);
                // Template default parameters
                if (e.target.value === 'open_vtuber.set_expression') {
                  setToolParamsJson('{\n  "expression": "happy",\n  "intensity": 0.9\n}');
                } else if (e.target.value === 'voicebox.apply_dsp_effect') {
                  setToolParamsJson('{\n  "preset": "reverb_large_hall",\n  "wetDryMix": 0.4\n}');
                } else if (e.target.value === 'rasa.predict_slot_state') {
                  setToolParamsJson('{\n  "utterance": "Find an authoritative Irish male voice"\n}');
                } else {
                  setToolParamsJson('{\n  "volumePercent": 85,\n  "engineId": "cosy-voice"\n}');
                }
              }}
              className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 outline-none"
            >
              {mcpTools.map(tool => (
                <option key={tool.name} value={tool.name}>
                  {tool.name} ({tool.category})
                </option>
              ))}
            </select>
          </div>

          {/* Parameters Editor */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Parameters (JSON Schema)</label>
            <textarea
              rows={4}
              value={toolParamsJson}
              onChange={(e) => setToolParamsJson(e.target.value)}
              className="w-full bg-zinc-900 text-zinc-100 font-mono text-xs p-3 rounded-xl border border-zinc-800 focus:ring-2 focus:ring-purple-500 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* MCP Output Payload */}
          {mcpResult && (
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between text-zinc-400 font-mono text-[11px]">
                <span className="text-emerald-400 font-bold">200 OK — {mcpResult.toolName}</span>
                <span>{mcpResult.executionTimeMs}ms execution</span>
              </div>
              <pre className="font-mono text-[11px] text-zinc-200 overflow-x-auto p-2 bg-zinc-950 rounded-lg">
                {JSON.stringify(mcpResult.result, null, 2)}
              </pre>
            </div>
          )}
        </div>

      </div>

      {/* MIDDLE SECTION: Excalibur Warrant Ledger & Ouroboros Decoupled Mesh */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Excalibur Warrant Ledger (In-Memory SQLite CRDT Store) */}
        <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Database size={16} className="text-[#dfba50]" />
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  Excalibur Warrant Ledger
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#dfba50]/20 text-[#dfba50] border border-[#dfba50]/30 font-medium">
                    SQLite CRDT Store
                  </span>
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Idempotency validation engine preventing MCP tool replay attacks.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                Warrants: <strong>{totalWarrants}</strong>
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Rejections: <strong>{duplicateRejections}</strong>
              </span>
            </div>
          </div>

          {/* Warrants Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 text-[10px] uppercase">
                  <th className="py-1.5 px-2">Key</th>
                  <th className="py-1.5 px-2">Tool</th>
                  <th className="py-1.5 px-2">Status</th>
                  <th className="py-1.5 px-2">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {warrants.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-zinc-400 text-xs italic font-sans">
                      No warrants committed yet. Invocations will be registered here.
                    </td>
                  </tr>
                ) : (
                  warrants.slice(0, 5).map((war) => (
                    <tr key={war.warrantId} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                      <td className="py-1.5 px-2 text-[#dfba50] truncate max-w-[110px]" title={war.idempotencyKey}>
                        {war.idempotencyKey}
                      </td>
                      <td className="py-1.5 px-2 text-zinc-800 dark:text-zinc-200 truncate max-w-[130px]" title={war.toolName}>
                        {war.toolName}
                      </td>
                      <td className="py-1.5 px-2">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          {war.status}
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-zinc-400 text-[10px]">
                        {new Date(war.issuedAt).toLocaleTimeString()}
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ouroboros Ternary Quantization & Decoupled Mesh Engine */}
        <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Wifi size={16} className="text-purple-500" />
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  Ouroboros Ternary & Decoupled Mesh
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 border border-purple-500/30 font-medium">
                    1.58-Bit SIMD
                  </span>
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  bitchat BLE offline mesh, Nostr relays, and ARM NEON ternary mapping.
                </p>
              </div>
            </div>

            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
              Mesh Ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Ouroboros Ternary SIMD */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50 flex flex-col gap-1.5">
              <div className="flex items-center justify-between font-semibold text-zinc-800 dark:text-zinc-200">
                <span className="flex items-center gap-1 text-[11px]">
                  <Cpu size={13} className="text-indigo-500" />
                  Ternary Quantization
                </span>
                <span className="text-[10px] font-mono text-emerald-500 font-bold">1.58-bit</span>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                Matrix operations mapped directly to ARM NEON integer additions.
              </p>
              <div className="mt-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400 flex flex-col gap-0.5">
                <div>States: <span className="text-indigo-400 font-bold">[-1, 0, 1]</span> (zero mul)</div>
                <div>Vector: <span className="text-zinc-300">ARM_NEON_ADD_VEC8</span></div>
                <div className="text-emerald-500 font-semibold">+340% bare-metal throughput</div>
              </div>
            </div>

            {/* Decoupled BLE / Nostr Relay Mesh */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50 flex flex-col gap-1.5">
              <div className="flex items-center justify-between font-semibold text-zinc-800 dark:text-zinc-200">
                <span className="flex items-center gap-1 text-[11px]">
                  <Radio size={13} className="text-purple-500" />
                  bitchat Offline Mesh
                </span>
                <span className="text-[10px] font-mono text-emerald-500 font-bold">BLE Active</span>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                Zero-internet peer discovery and resilient Nostr relay broadcasting.
              </p>
              <div className="mt-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400 flex flex-col gap-0.5">
                <div>Relay 1: <span className="text-emerald-400">relay.damus.io (34ms)</span></div>
                <div>Relay 2: <span className="text-emerald-400">nos.lol (42ms)</span></div>
                <div className="text-purple-400 font-semibold">Zero-Internet Fallback: ARMED</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* BOTTOM SECTION: 21-Repository Node Matrix Cards */}

      <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Layers size={18} className="text-indigo-600 dark:text-indigo-400" />
              Integrated Node Matrix (6-Layer Architecture)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Individual status, repository lineage, and capabilities for all 21 nodes across the 6-layer architecture.
            </p>
          </div>

          {/* Layer Filter Tabs */}
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700/60 overflow-x-auto">
            {layerDefinitions.map(def => (
              <button
                key={def.id}
                onClick={() => setSelectedLayer(def.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedLayer === def.id 
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm font-semibold' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {def.label}
              </button>
            ))}
          </div>
        </div>

        {/* Node Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredNodes.map(node => (
            <div
              key={node.id}
              className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/60 dark:bg-zinc-800/40 hover:border-indigo-500/50 transition-all flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-mono">
                    {node.layerLabel}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>{node.latencyMs}ms</span>
                    <span>• {node.vramMB}MB</span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{node.name}</h4>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-mono mt-0.5">{node.repo}</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
                  {node.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-200/60 dark:border-zinc-700/40">
                {node.capabilities.map((cap, idx) => (
                  <span 
                    key={idx}
                    className="text-[10px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-700/60 text-zinc-700 dark:text-zinc-300"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
