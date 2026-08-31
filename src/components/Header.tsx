import React from 'react';
import {
  Activity,
  Code2,
  Download,
  Sliders,
  Volume2,
  Zap
} from 'lucide-react';
import { ActiveTab, ThemeMode, Track } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentTrack: Track | null;
  isBitPerfect: boolean;
  setIsBitPerfect: (val: boolean) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentTrack,
  isBitPerfect,
  setIsBitPerfect,
  onExportZip,
  isExporting
}) => {
  return (
    <header className="border-b border-white/10 bg-[#0A0A0A] sticky top-0 z-40 px-4 lg:px-8 py-3 select-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand & Hardware Audio Engine Spec */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#F2A20C] rounded-sm flex flex-col items-center justify-center relative shadow-[0_0_12px_rgba(242,162,12,0.3)]">
              <div className="w-5 h-1 bg-black mb-1"></div>
              <div className="w-5 h-1 bg-black"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-white uppercase font-mono">
                  Ultimate Music Player
                </h1>
                <span className="text-[9px] px-1.5 py-0.5 bg-white/10 text-[#F2A20C] rounded-sm font-mono font-bold tracking-wider">
                  HI-RES AUDIO
                </span>
                <span className="text-[9px] text-white/40 font-mono hidden sm:inline">
                  v4.2.0-NDK-PRO
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white/50 font-mono mt-0.5">
                <span className="text-white/80">
                  {currentTrack ? `${currentTrack.codec} • ${currentTrack.bitDepth}b/${(currentTrack.sampleRate / 1000).toFixed(1)}k` : 'FLAC • 24b/96.0k'}
                </span>
                <span className="text-white/20">•</span>
                <span className={isBitPerfect ? 'text-[#00FF66] font-bold' : 'text-[#F2A20C]'}>
                  {isBitPerfect ? 'BIT-PERFECT DIRECT' : '7.1 MATRIX DSP'}
                </span>
              </div>
            </div>
          </div>

          {/* Telemetry quick status on top right for medium+ screens */}
          <div className="hidden xl:flex items-center gap-6 border-l border-white/10 pl-6">
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-white/40 uppercase tracking-widest font-mono">Current Output</span>
              <span className="text-xs font-mono text-[#F2A20C]">USB DAC: FiiO K7 • 32b/384k</span>
            </div>
            <div className="flex flex-col items-end border-l border-white/10 pl-6">
              <span className="text-[9px] text-white/40 uppercase tracking-widest font-mono">Audio Engine</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00FF66] shadow-[0_0_8px_#00FF66]" />
                <span className="text-xs font-mono text-[#00FF66] font-bold">AAUDIO MMAP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs - Specialist Hardware Rack Buttons */}
        <nav className="flex items-center gap-1 bg-[#111111] p-1 rounded-lg border border-white/5 overflow-x-auto max-w-full">
          {[
            { id: 'player', label: 'NOW PLAYING' },
            { id: 'library', label: 'LIBRARY' },
            { id: 'equalizer', label: '20-BAND EQ' },
            { id: 'surround', label: '7.1 UPMIX' },
            { id: 'speaker-mixer', label: 'MIXER' },
            { id: 'spatial', label: '3D HRTF' },
            { id: 'output', label: 'DAC / OUT' },
            { id: 'diagnostics', label: 'DIAGNOSTICS' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`px-2.5 py-1.5 rounded-sm text-[10px] font-mono tracking-wider font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F2A20C] text-black shadow-[0_0_12px_rgba(242,162,12,0.3)]'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right Hardware Control Tools */}
        <div className="flex items-center gap-2 justify-end">
          {/* Bit-Perfect Switch */}
          <button
            id="btn-bit-perfect"
            onClick={() => setIsBitPerfect(!isBitPerfect)}
            title="Bit-Perfect Mode: Direct hardware bitstream output bypassing Android DSP"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold transition-all border ${
              isBitPerfect
                ? 'bg-[#00FF66]/10 text-[#00FF66] border-[#00FF66]/40 shadow-[0_0_10px_rgba(0,255,102,0.2)]'
                : 'bg-[#111111] text-white/40 border-white/10 hover:text-white/80'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isBitPerfect ? 'bg-[#00FF66] shadow-[0_0_6px_#00FF66] animate-pulse' : 'bg-white/20'}`} />
            <span>BIT-PERFECT</span>
          </button>

          {/* Android Code Inspector Tab */}
          <button
            id="btn-android-project"
            onClick={() => setActiveTab('project-code')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold transition-all border ${
              activeTab === 'project-code'
                ? 'bg-[#00E5FF] text-black border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                : 'bg-[#111111] text-[#00E5FF] border-white/10 hover:border-[#00E5FF]/40'
            }`}
          >
            <Code2 className="w-3 h-3" />
            <span className="hidden sm:inline">NDK CODE</span>
          </button>

          {/* Export Android Studio Project ZIP */}
          <button
            id="btn-download-zip"
            onClick={onExportZip}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1 rounded-sm text-[10px] font-mono font-bold bg-[#F2A20C] hover:bg-[#ffb020] text-black shadow-[0_0_12px_rgba(242,162,12,0.25)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className={`w-3 h-3 ${isExporting ? 'animate-bounce' : ''}`} />
            <span className="hidden sm:inline">{isExporting ? 'PACKAGING...' : 'EXPORT .ZIP'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
