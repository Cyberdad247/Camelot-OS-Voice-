/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useMemo, useEffect } from 'react';
import { VOICE_DATA } from './constants';
import Carousel3D from './components/Carousel3D';
import GridView from './components/GridView';
import FilterBar, { ThemeMode } from './components/FilterBar';
import VoiceFinder from './components/VoiceFinder';
import AiResultCard from './components/AiResultCard';
import { VtuberStudio } from './components/VtuberStudio';
import { TopologyMatrix } from './components/TopologyMatrix';
import { MeshOfflineIndicator } from './components/MeshOfflineIndicator';
import { SyncNotification } from './components/SyncNotification';
import { FilterState, AiRecommendation } from './types';
import { Info, ShieldAlert, Check, X, Lock } from 'lucide-react';

const App: React.FC = () => {
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiRecommendation | null>(null);
  const [isAiCardVisible, setIsAiCardVisible] = useState(false);
  const [showVoiceFinder, setShowVoiceFinder] = useState(false);
  const [viewMode, setViewMode] = useState<'carousel' | 'grid' | 'vtuber' | 'topology'>('carousel');
  const [selectedVoiceForStudio, setSelectedVoiceForStudio] = useState<string>('Puck');
  
  // Theme Mode with local token caching: 'light' | 'dark' | 'obsidian-gold'
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const cached = localStorage.getItem('camelot_theme_token');
    return (cached as ThemeMode) || 'obsidian-gold';
  });

  // Human-in-the-Loop (HITL) Layout Shift Checkpoint State
  const [hitlCheckpoint, setHitlCheckpoint] = useState<{
    pendingView: 'carousel' | 'grid' | 'vtuber' | 'topology';
    timestamp: number;
    initiatedBy: 'agent' | 'user';
  } | null>(null);
  
  // Carousel state
  const [activeIndex, setActiveIndex] = useState(0);

  const [filters, setFilters] = useState<FilterState>({
    gender: 'All',
    pitch: 'All',
    search: '',
  });

  // Rigid Theme Token Synchronization
  useEffect(() => {
    localStorage.setItem('camelot_theme_token', themeMode);
    const root = document.documentElement;

    if (themeMode === 'obsidian-gold') {
      root.classList.add('dark', 'theme-obsidian-gold');
    } else if (themeMode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('theme-obsidian-gold');
    } else {
      root.classList.remove('dark', 'theme-obsidian-gold');
    }
  }, [themeMode]);

  // Aion UI Matrix: Atomic RequestAnimationFrame view mode changer with optional HITL guard
  const handleRequestViewModeChange = (targetMode: 'carousel' | 'grid' | 'vtuber' | 'topology', requiresHitlCheck: boolean = false) => {
    if (requiresHitlCheck) {
      setHitlCheckpoint({
        pendingView: targetMode,
        timestamp: Date.now(),
        initiatedBy: 'agent'
      });
      return;
    }

    // Batch structural DOM mutations using Atomic RequestAnimationFrame loop
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setViewMode(targetMode);
      });
    });
  };

  const handleAuthorizeHitlShift = () => {
    if (hitlCheckpoint) {
      window.requestAnimationFrame(() => {
        setViewMode(hitlCheckpoint.pendingView);
        setHitlCheckpoint(null);
      });
    }
  };

  const handleRejectHitlShift = () => {
    setHitlCheckpoint(null);
  };


  const uniqueGenders = useMemo(() => Array.from(new Set(VOICE_DATA.map(v => v.analysis.gender))).sort(), []);
  const uniquePitches = useMemo(() => Array.from(new Set(VOICE_DATA.map(v => v.analysis.pitch))).sort(), []);

  const filteredVoices = useMemo(() => {
    let baseData = VOICE_DATA;
    if (aiResult) {
       const recommended = aiResult.voiceNames
          .map(name => VOICE_DATA.find(v => v.name === name))
          .filter((v): v is typeof VOICE_DATA[0] => !!v);
       return recommended.length > 0 ? recommended : baseData;
    }

    return baseData.filter(voice => {
      const matchGender = filters.gender === 'All' || voice.analysis.gender === filters.gender;
      const matchPitch = filters.pitch === 'All' || voice.analysis.pitch === filters.pitch;
      
      const searchLower = filters.search.toLowerCase();
      const matchSearch = filters.search === '' || 
        voice.name.toLowerCase().includes(searchLower) || 
        voice.characteristics.some(c => c.toLowerCase().includes(searchLower)) ||
        voice.analysis.characteristics.some(c => c.toLowerCase().includes(searchLower)) ||
        voice.analysis.gender.toLowerCase().startsWith(searchLower) ||
        voice.pitch.toLowerCase().includes(searchLower) ||
        voice.analysis.pitch.toLowerCase().includes(searchLower);

      return matchGender && matchPitch && matchSearch;
    });
  }, [filters, aiResult]);

  useEffect(() => {
    setActiveIndex(0);
  }, [filteredVoices.length]);

  const handlePlayToggle = (voiceName: string) => {
    setPlayingVoice(current => current === voiceName ? null : voiceName);
    setSelectedVoiceForStudio(voiceName);
  };

  const clearAiResult = () => {
    setAiResult(null);
    setIsAiCardVisible(false);
    setFilters({ ...filters, search: '' });
  };

  const isModalOpen = showVoiceFinder || (aiResult && isAiCardVisible);

  return (
    <div className="h-screen w-screen bg-[#FDFDFD] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans overflow-hidden flex flex-col relative transition-colors duration-300">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-50 dark:bg-blue-900/20 blur-3xl opacity-60"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-50 dark:bg-purple-900/20 blur-3xl opacity-50"></div>
      </div>

      {/* Main App Content - aria-hidden and inert when modal is open */}
      <div 
        className="flex flex-col flex-1 overflow-hidden" 
        aria-hidden={isModalOpen}
        // @ts-ignore - 'inert' is a standard attribute but might not be in all TS types yet
        inert={isModalOpen ? '' : undefined}
        style={isModalOpen ? { pointerEvents: 'none' } : {}}
      >
        <FilterBar 
          filters={filters}
          onFilterChange={setFilters}
          uniqueGenders={uniqueGenders}
          uniquePitches={uniquePitches}
          onOpenAiCasting={() => setShowVoiceFinder(true)}
          viewMode={viewMode}
          onViewModeChange={(m) => handleRequestViewModeChange(m, false)}
          isDarkMode={themeMode !== 'light'}
          themeMode={themeMode}
          onThemeChange={setThemeMode}
        />

        {/* Decentralized Offline Mesh Alert Banner */}
        <MeshOfflineIndicator variant="banner" />

        {/* Aion UI Matrix: Human-In-The-Loop (HITL) Checkpoint Barrier */}
        {hitlCheckpoint && (
          <div className="bg-amber-500/10 dark:bg-amber-500/20 border-b border-amber-500/30 px-4 py-2 flex items-center justify-between text-xs animate-slide-down">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <ShieldAlert size={16} className="text-amber-500 shrink-0" />
              <span className="font-semibold">HITL Checkpoint:</span>
              <span>Aion UI layout matrix halted render frame. Agent requested structural shift to <strong className="uppercase">{hitlCheckpoint.pendingView}</strong> view.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAuthorizeHitlShift}
                className="flex items-center gap-1 px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded font-medium shadow-sm"
              >
                <Check size={13} />
                <span>Authorize Grid Shift</span>
              </button>
              <button
                onClick={handleRejectHitlShift}
                className="flex items-center gap-1 px-2.5 py-1 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded"
              >
                <X size={13} />
                <span>Revert to Canonical</span>
              </button>
            </div>
          </div>
        )}


        <main className="flex-1 relative flex flex-col overflow-hidden">
          {viewMode === 'vtuber' ? (
            <div className="flex-1 overflow-y-auto">
              <VtuberStudio 
                voices={VOICE_DATA}
                initialVoiceName={selectedVoiceForStudio}
                onSelectVoice={(v) => setSelectedVoiceForStudio(v.name)}
              />
            </div>
          ) : viewMode === 'topology' ? (
            <div className="flex-1 overflow-y-auto">
              <TopologyMatrix />
            </div>
          ) : filteredVoices.length > 0 ? (
            viewMode === 'carousel' ? (
              <div className="w-full flex-1 flex items-center justify-center pb-8 min-h-0">
                   <Carousel3D 
                      voices={filteredVoices}
                      activeIndex={activeIndex}
                      onChange={setActiveIndex}
                      playingVoice={playingVoice}
                      onPlayToggle={handlePlayToggle}
                      disabled={isModalOpen}
                   />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto">
                <GridView 
                    voices={filteredVoices}
                    playingVoice={playingVoice}
                    onPlayToggle={handlePlayToggle}
                />
              </div>
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center pb-24">
                <div className="text-center animate-fade-in">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 mb-6 shadow-sm">
                        <Info size={32} className="text-zinc-300 dark:text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-serif text-zinc-900 dark:text-white mb-2">No voices found</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 mb-6">Try adjusting your filters or use AI Match.</p>
                    <button 
                        onClick={() => setShowVoiceFinder(true)}
                        className="px-4 py-2 bg-zinc-900 dark:bg-indigo-600 text-white rounded-full text-sm font-medium hover:bg-zinc-800 dark:hover:bg-indigo-500 transition-colors"
                    >
                        Open AI Casting
                    </button>
                </div>
            </div>
          )}
              
          {!aiResult && filteredVoices.length > 0 && viewMode === 'carousel' && (
              <div className="absolute bottom-6 left-0 right-0 text-center pointer-events-none">
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium tracking-widest uppercase bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm inline-block px-3 py-1 rounded-full border border-white/50 dark:border-zinc-800">
                      {activeIndex + 1} / {filteredVoices.length}
                  </p>
              </div>
          )}
        </main>
      </div>

      {/* Modals are rendered outside the aria-hidden container */}
      {showVoiceFinder && (
        <VoiceFinder 
            voices={VOICE_DATA}
            onRecommendation={(rec) => {
                if (rec) {
                    setAiResult(rec);
                    setIsAiCardVisible(true);
                    setFilters(prev => ({ ...prev, search: '' })); 
                }
                setShowVoiceFinder(false);
            }}
            onClose={() => setShowVoiceFinder(false)}
        />
      )}

      {aiResult && isAiCardVisible && (
          <div 
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-sm animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-result-title"
          >
             <div className="absolute inset-0" onClick={clearAiResult}></div>
             <div className="relative w-full max-w-5xl animate-slide-up max-h-[90vh] overflow-hidden rounded-2xl">
                 <AiResultCard 
                    result={aiResult} 
                    voices={filteredVoices} 
                    onClose={clearAiResult} 
                 />
             </div>
          </div>
      )}

      {/* Global SyncManager Notification Status */}
      <SyncNotification />

    </div>
  );
};

export default App;