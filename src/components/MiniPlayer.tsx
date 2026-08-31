import React from 'react';
import { FastForward, Maximize2, Pause, Play, Rewind, Sliders, Volume2 } from 'lucide-react';
import { Track } from '../types';

interface MiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onExpand: () => void;
  isBitPerfect: boolean;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  track,
  isPlaying,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onExpand,
  isBitPerfect
}) => {
  return (
    <div
      onClick={onExpand}
      className="fixed bottom-0 left-0 right-0 z-30 bg-[#050505]/95 border-t border-white/10 backdrop-blur-xl px-4 lg:px-8 py-2.5 shadow-2xl cursor-pointer hover:bg-[#0A0A0A] transition-all select-none"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Track Artwork & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-sm overflow-hidden bg-[#111111] flex-shrink-0 border border-white/10">
            {track.coverArt ? (
              <img src={track.coverArt} alt={track.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#F2A20C]">
                <Volume2 className="w-4 h-4" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h4 className="text-xs font-bold font-mono text-white uppercase truncate">{track.title}</h4>
            <p className="text-[10px] text-white/50 font-mono truncate">
              {track.artist} • <span className="text-[#F2A20C] font-mono">{track.codec}</span> •{' '}
              <span className="text-[#00E5FF] font-mono">{isBitPerfect ? 'DIRECT 2.0' : '7.1 UPMIX'}</span>
            </p>
          </div>
        </div>

        {/* Center Controls */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2 sm:gap-3"
        >
          <button
            onClick={onPrevTrack}
            className="p-1.5 rounded-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Rewind className="w-4 h-4" />
          </button>

          <button
            onClick={onTogglePlay}
            className="w-9 h-9 rounded-sm bg-[#F2A20C] hover:bg-[#FFE08A] text-black flex items-center justify-center shadow-[0_0_12px_rgba(242,162,12,0.4)] font-black transition-transform active:scale-95 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>

          <button
            onClick={onNextTrack}
            className="p-1.5 rounded-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            <FastForward className="w-4 h-4" />
          </button>
        </div>

        {/* Right expand icon */}
        <div className="hidden sm:flex items-center gap-2 text-white/40 font-mono text-[10px] uppercase">
          <span>Tap to expand</span>
          <Maximize2 className="w-3.5 h-3.5 text-[#F2A20C]" />
        </div>
      </div>
    </div>
  );
};
