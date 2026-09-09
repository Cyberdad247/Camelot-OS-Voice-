/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { FilterState } from '../types';
import { 
  Search, Sparkles, ChevronDown, Mic, LayoutGrid, 
  GalleryHorizontalEnd, Sun, Moon, Radio, Network, Crown
} from 'lucide-react';
import { MeshOfflineIndicator } from './MeshOfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';

export type ThemeMode = 'light' | 'dark' | 'obsidian-gold';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  uniqueGenders: string[];
  uniquePitches: string[];
  onOpenAiCasting: () => void;
  viewMode: 'carousel' | 'grid' | 'vtuber' | 'topology';
  onViewModeChange: (mode: 'carousel' | 'grid' | 'vtuber' | 'topology') => void;
  isDarkMode?: boolean;
  toggleTheme?: () => void;
  themeMode?: ThemeMode;
  onThemeChange?: (mode: ThemeMode) => void;
}


const FilterBar: React.FC<FilterBarProps> = ({ 
  filters, 
  onFilterChange, 
  uniqueGenders, 
  uniquePitches,
  onOpenAiCasting,
  viewMode,
  onViewModeChange,
  isDarkMode = false,
  toggleTheme,
  themeMode = 'light',
  onThemeChange
}) => {
  const handleCycleTheme = () => {
    if (onThemeChange) {
      if (themeMode === 'light') onThemeChange('dark');
      else if (themeMode === 'dark') onThemeChange('obsidian-gold');
      else onThemeChange('light');
    } else if (toggleTheme) {
      toggleTheme();
    }
  };

  
  const handleGenderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, gender: e.target.value });
  };

  const handlePitchChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, pitch: e.target.value });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, search: e.target.value });
  };

  return (
    <div className="relative z-50 w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-300">
        <div className="max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-8 h-16">
            <div className="flex items-center justify-between h-full gap-2 sm:gap-4">
                
                {/* Left: Brand + AI Casting Button */}
                <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <div className="flex items-center gap-2.5 group select-none">
                        <div className="w-9 h-9 bg-zinc-900 dark:bg-zinc-100 rounded-xl flex items-center justify-center shadow-lg shadow-zinc-900/10 shrink-0">
                            <Mic size={18} className="text-white dark:text-zinc-900" />
                        </div>
                        <div className="hidden lg:flex flex-col">
                            <h1 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white font-display whitespace-nowrap">
                                Multivoice Router
                            </h1>
                            <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold leading-none">
                                15-Repo Neural Matrix
                            </span>
                        </div>
                    </div>

                    <button 
                        onClick={onOpenAiCasting}
                        className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-zinc-900 dark:bg-indigo-600 hover:bg-zinc-800 dark:hover:bg-indigo-500 text-white rounded-full text-xs font-medium shadow-md transition-all hover:scale-105 active:scale-95 group shrink-0"
                    >
                        <Sparkles size={13} className="text-indigo-300 dark:text-indigo-100 group-hover:text-indigo-200 transition-colors" />
                        <span className="tracking-wide hidden sm:inline">AI Casting Director</span>
                        <span className="tracking-wide sm:hidden">Casting</span>
                    </button>
                </div>

                {/* Right: Search, Filters & Actions */}
                <div className="flex items-center gap-2 justify-end min-w-0 flex-1">
                    
                    {/* Search Input (Flexible width) */}
                    <div className="relative group w-full max-w-[110px] sm:max-w-[180px] transition-all">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500 group-focus-within:text-zinc-600 dark:group-focus-within:text-zinc-300 transition-colors">
                            <Search size={14} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={filters.search}
                            onChange={handleSearchChange}
                            className="block w-full pl-8 pr-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border-transparent focus:bg-white dark:focus:bg-zinc-900 border focus:border-indigo-200 dark:focus:border-indigo-700 rounded-lg text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 transition-all"
                        />
                    </div>

                    {/* Desktop Filter Dropdowns */}
                    <div className="hidden xl:flex gap-2 shrink-0">
                         <div className="relative group">
                            <select
                                value={filters.gender}
                                onChange={handleGenderChange}
                                className="appearance-none bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 py-1.5 pl-3 pr-8 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 hover:bg-zinc-50 dark:hover:bg-zinc-700 cursor-pointer transition-all"
                            >
                                <option value="All">All Genders</option>
                                {uniqueGenders.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-zinc-400">
                                <ChevronDown size={12} />
                            </div>
                        </div>

                        <div className="relative group">
                            <select
                                value={filters.pitch}
                                onChange={handlePitchChange}
                                className="appearance-none bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 py-1.5 pl-3 pr-8 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 hover:bg-zinc-50 dark:hover:bg-zinc-700 cursor-pointer transition-all"
                            >
                                <option value="All">All Pitches</option>
                                {uniquePitches.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-zinc-400">
                                <ChevronDown size={12} />
                            </div>
                        </div>
                    </div>

                    <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-1 hidden sm:block shrink-0"></div>

                    {/* Actions Group: View Mode Switcher */}
                    <div className="flex gap-1.5 sm:gap-2 shrink-0">
                        {/* View Toggle */}
                        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg border border-zinc-200 dark:border-zinc-700">
                            <button
                                onClick={() => onViewModeChange('carousel')}
                                className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${viewMode === 'carousel' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm font-semibold' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'}`}
                                title="3D Carousel View"
                            >
                                <GalleryHorizontalEnd size={14} />
                                <span className="hidden md:inline text-[11px]">Carousel</span>
                            </button>
                            <button
                                onClick={() => onViewModeChange('grid')}
                                className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm font-semibold' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'}`}
                                title="Grid Roster View"
                            >
                                <LayoutGrid size={14} />
                                <span className="hidden md:inline text-[11px]">Roster</span>
                            </button>
                            <button
                                onClick={() => onViewModeChange('vtuber')}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-all ${viewMode === 'vtuber' ? 'bg-indigo-600 text-white shadow-sm font-semibold' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'}`}
                                title="VTuber Avatar & Speech Studio"
                            >
                                <Radio size={14} />
                                <span className="text-[11px] font-medium">VTuber Studio</span>
                            </button>
                            <button
                                onClick={() => onViewModeChange('topology')}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-all ${viewMode === 'topology' ? 'bg-purple-600 text-white shadow-sm font-semibold' : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'}`}
                                title="Unified 21-Repo Orchestration & Assimilation Matrix"
                            >
                                <Network size={14} />
                                <span className="text-[11px] font-medium hidden sm:inline">21-Repo Matrix</span>
                            </button>
                        </div>

                        {/* Offline Mesh Sync Status Pill */}
                        <MeshOfflineIndicator variant="pill" />

                        {/* PWA In-App Install Prompt */}
                        <PWAInstallButton />

                        {/* Theme Toggle (Light -> Dark -> Obsidian Void & Luxora Gold) */}
                        <button
                            onClick={handleCycleTheme}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                              themeMode === 'obsidian-gold'
                                ? 'bg-black/90 border-[#dfba50] text-[#dfba50] shadow-[0_0_12px_rgba(223,186,80,0.3)]'
                                : isDarkMode || themeMode === 'dark'
                                  ? 'bg-zinc-800 border-zinc-700 text-zinc-200 hover:text-white'
                                  : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-900'
                            }`}
                            title={`Current Theme: ${themeMode === 'obsidian-gold' ? 'Obsidian Void & Luxora Gold' : themeMode === 'dark' ? 'Dark' : 'Light'}. Click to cycle.`}
                        >
                            {themeMode === 'obsidian-gold' ? (
                              <>
                                <Crown size={14} className="text-[#dfba50] animate-pulse" />
                                <span className="hidden xl:inline text-[11px] font-bold text-[#dfba50]">Luxora Gold</span>
                              </>
                            ) : isDarkMode || themeMode === 'dark' ? (
                              <>
                                <Moon size={14} className="text-indigo-400" />
                                <span className="hidden xl:inline text-[11px]">Dark</span>
                              </>
                            ) : (
                              <>
                                <Sun size={14} className="text-amber-500" />
                                <span className="hidden xl:inline text-[11px]">Light</span>
                              </>
                            )}
                        </button>

                    </div>

                </div>
            </div>
        </div>
        
        {/* Mobile Filters Sub-bar */}
        <div className="xl:hidden border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
            <div className="px-4 py-2 flex gap-2 overflow-x-auto scrollbar-hide">
                 <select
                    value={filters.gender}
                    onChange={handleGenderChange}
                    className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 py-1 px-3 rounded-md text-[10px] font-bold uppercase tracking-wide"
                >
                    <option value="All">All Genders</option>
                    {uniqueGenders.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <select
                    value={filters.pitch}
                    onChange={handlePitchChange}
                    className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 py-1 px-3 rounded-md text-[10px] font-bold uppercase tracking-wide"
                >
                    <option value="All">All Pitches</option>
                    {uniquePitches.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
            </div>
        </div>
    </div>
  );
};

export default FilterBar;