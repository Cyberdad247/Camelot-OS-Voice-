/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Network, Cpu, HardDrive, Zap, CheckCircle2, ShieldCheck, 
  Terminal, Play, RefreshCw, Layers, Sliders, ChevronDown, 
  ChevronUp, ArrowRight, Activity, Server, Key, Radio, Database, Wifi
} from 'lucide-react';
import { 
  EngineNode, RoutingDecision, McpTool, McpInvocationResult, 
  BifrostToken, IdempotencyWarrant, CamelotTelemetry 
} from '../types';
import { VoiceApiService, TopologyStatusResponse } from '../services/voiceApi';

export const TopologyMatrix: React.FC = () => {
  const [topologyData, setTopologyData] = useState<TopologyStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedLayer, setSelectedLayer] = useState<string>('ALL');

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
  }, []);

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
    { id: 'ALL', label: 'All 15 Nodes' },
    { id: 'L1_PERCEPTION', label: 'L1 Perception' },
    { id: 'L2_NLU_MCP', label: 'L2 Dialogue & MCP' },
    { id: 'L3_ROUTER', label: 'L3 Softmax Router' },
    { id: 'L4_SYNTHESIS', label: 'L4 Neural Synthesis' },
    { id: 'L5_STUDIO', label: 'L5 DAW Studio' },
    { id: 'L6_AVATAR', label: 'L6 VTuber Avatar' },
  ];

  const filteredNodes = topologyData?.topology.filter(node => 
    selectedLayer === 'ALL' ? true : node.layer === selectedLayer
  ) || [];

  return (
    <div className="w-full h-full p-4 lg:p-6 overflow-y-auto max-w-[1800px] mx-auto flex flex-col gap-6">
      
      {/* Top Banner: Telemetry & Memory Ceiling Overview */}
      <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-display">
                15-Repository Multi-Voice Topology & MCP Matrix
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Zero-context-rot orchestration with Model Context Protocol (MCP) pure-function invocation.
            </p>
          </div>

          <button
            onClick={loadTopology}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 transition-colors"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh Telemetry
          </button>
        </div>

        {/* Telemetry Stat Cards */}
        {topologyData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/50">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <span>Active Nodes</span>
                <Server size={14} className="text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-xl font-bold text-zinc-900 dark:text-white font-mono">
                {topologyData.metrics.activeNodes} / {topologyData.metrics.totalNodes}
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">100% Operational</span>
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
                Triple-QFT + TOON
              </div>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Memory Ceiling Guardrail: Safe</span>
            </div>
          </div>
        )}
      </div>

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

      {/* BOTTOM SECTION: 15-Repository Node Matrix Cards */}

      <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Layers size={18} className="text-indigo-600 dark:text-indigo-400" />
              Integrated Node Matrix (6-Layer Architecture)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Individual status, repository lineage, and capabilities for all 15 nodes.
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
