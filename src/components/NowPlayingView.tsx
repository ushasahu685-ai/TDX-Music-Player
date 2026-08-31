import React, { useEffect, useState } from 'react';
import {
  Activity,
  Cpu,
  Disc,
  FastForward,
  Heart,
  Pause,
  Play,
  Repeat,
  Rewind,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sliders,
  Sparkles,
  Volume2,
  Zap
} from 'lucide-react';
import { Track } from '../types';
import { SpectrumVisualizer } from './SpectrumVisualizer';
import { OscilloscopeVisualizer } from './OscilloscopeVisualizer';
import { WebAudioEngine } from '../audio/AudioEngine';

interface NowPlayingViewProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  isBitPerfect: boolean;
  setIsBitPerfect: (val: boolean) => void;
  onOpenEQ: () => void;
}

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({
  track,
  isPlaying,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  isBitPerfect,
  setIsBitPerfect,
  onOpenEQ
}) => {
  const [progress, setProgress] = useState(38);
  const [channelLevels, setChannelLevels] = useState<number[]>([0.72, 0.68, 0.65, 0.8, 0.55, 0.58, 0.45, 0.48]);
  const [visualizerMode, setVisualizerMode] = useState<'spectrum' | 'oscilloscope'>('spectrum');

  // Simulated peak metering animation
  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        const engine = WebAudioEngine.getInstance();
        setChannelLevels(engine.getChannelLevels());
        setProgress((prev) => (prev >= (track?.duration || 200) ? 0 : prev + 1));
      }, 150);
    }
    return () => clearInterval(interval);
  }, [isPlaying, track]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}.00`;
  };

  const channelLabels = ['FL', 'FR', 'C', 'LFE', 'SL', 'SR', 'RL', 'RR'];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6 select-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Specialist Section: Artwork & Hardware Telemetry (5 Cols) */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          {/* Artwork Card with Ambient Glow */}
          <div className="relative group">
            <div className="absolute inset-0 bg-[#F2A20C]/10 blur-xl rounded-xl"></div>
            <div className="relative aspect-square w-full bg-[#1A1A1A] rounded-xl overflow-hidden border border-white/10 flex flex-col justify-between p-6">
              {/* Background Art or Simulated Vinyl */}
              {track?.coverArt ? (
                <img
                  src={track.coverArt}
                  alt={track.title}
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                    isPlaying ? 'scale-105 opacity-90' : 'scale-100 opacity-80'
                  }`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#151515] to-[#0A0A0A]">
                  <Disc className={`w-36 h-36 text-white/10 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
                </div>
              )}

              {/* Gradient Scrim for Readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/60 pointer-events-none"></div>

              {/* Top Header Inside Card */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 bg-black/70 backdrop-blur-md text-[#F2A20C] rounded-sm font-mono border border-white/10 font-bold">
                    {track?.codec || 'FLAC'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 bg-black/70 backdrop-blur-md text-white/80 rounded-sm font-mono border border-white/10">
                    {track?.bitDepth || 24}b / {track?.sampleRate ? `${track.sampleRate / 1000}k` : '96.0k'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-black/70 backdrop-blur-md border border-white/10">
                  <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-[#00FF66] shadow-[0_0_8px_#00FF66] animate-pulse' : 'bg-white/20'}`} />
                  <span className="text-[9px] font-mono text-white/70">
                    {isBitPerfect ? 'DIRECT 2.0' : '7.1 UPMIX'}
                  </span>
                </div>
              </div>

              {/* Bottom Track Meta */}
              <div className="relative z-10">
                <div className="text-[10px] font-mono text-[#F2A20C] uppercase tracking-widest mb-1">
                  ALBUM ARTWORK • {track?.album || 'Master Reference Audio'}
                </div>
                <div className="text-xl sm:text-2xl font-bold leading-tight text-white truncate font-mono">
                  {track?.title || 'Synchronicity in Digital Shadows'}
                </div>
                <div className="text-sm text-white/60 font-mono mt-0.5 truncate">
                  {track?.artist || 'Cybernetic Orchestra'}
                </div>
              </div>
            </div>
          </div>

          {/* Dual Hardware Telemetry Boxes: Source Info & DSP Status */}
          <div className="grid grid-cols-2 gap-4">
            {/* Source Info Box */}
            <div className="bg-[#111111] border border-white/5 p-4 rounded-lg flex flex-col justify-between">
              <span className="text-[10px] text-white/40 uppercase tracking-wider font-mono font-bold mb-2">
                Source Info
              </span>
              <div className="font-mono space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Format</span>
                  <span className="text-white font-bold">{track?.codec || 'FLAC'}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Sample</span>
                  <span className="text-white font-bold">{track?.sampleRate ? `${track.sampleRate / 1000} kHz` : '96.0 kHz'}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Depth</span>
                  <span className="text-white font-bold">{track?.bitDepth || 24}-bit</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Bitrate</span>
                  <span className="text-white font-bold">{track?.bitrate || 2844} kbps</span>
                </div>
              </div>
            </div>

            {/* DSP Status Box */}
            <div className="bg-[#111111] border border-white/5 p-4 rounded-lg flex flex-col justify-between">
              <span className="text-[10px] text-white/40 uppercase tracking-wider font-mono font-bold mb-2">
                DSP Status
              </span>
              <div className="font-mono space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">EQ</span>
                  <span className={isBitPerfect ? 'text-white/40' : 'text-[#00FF66] font-bold'}>
                    {isBitPerfect ? 'BYPASS' : 'ACTIVE'}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Upmix</span>
                  <span className={isBitPerfect ? 'text-white/40' : 'text-[#00FF66] font-bold'}>
                    {isBitPerfect ? 'BYPASS' : '7.1 MATRIX'}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Spatial</span>
                  <span className={isBitPerfect ? 'text-white/40' : 'text-[#F2A20C]'}>
                    {isBitPerfect ? 'BYPASS' : 'HRTF ON'}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Gain</span>
                  <span className="text-white font-bold">{track?.replayGain || -3.4} dB</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Specialist Section: FFT Analyzer, Telemetry Gauges, VU Meters, Transport (7 Cols) */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          {/* Main Visualizer Panel */}
          <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-5 relative flex flex-col overflow-hidden">
            {/* Visualizer Header */}
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-[#F2A20C] uppercase tracking-wider font-bold">
                  {visualizerMode === 'spectrum' ? 'REAL-TIME SPECTRUM ANALYZER (FFT)' : 'REAL-TIME CRT OSCILLOSCOPE'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-1 bg-[#111111] p-0.5 rounded border border-white/10 text-[10px] font-mono">
                  <button
                    onClick={() => setVisualizerMode('spectrum')}
                    className={`px-2 py-0.5 rounded-sm transition-all ${
                      visualizerMode === 'spectrum' ? 'bg-[#F2A20C] text-black font-bold' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    128 FFT
                  </button>
                  <button
                    onClick={() => setVisualizerMode('oscilloscope')}
                    className={`px-2 py-0.5 rounded-sm transition-all ${
                      visualizerMode === 'oscilloscope' ? 'bg-[#00E5FF] text-black font-bold' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    OSCILLOSCOPE
                  </button>
                </div>
                <div className="hidden sm:flex items-center gap-2 border-l border-white/10 pl-3">
                  <div className="w-2 h-2 rounded-full bg-[#00FF66] shadow-[0_0_8px_#00FF66]"></div>
                  <span className="text-[10px] font-mono text-white/40">PROCESSING STABLE</span>
                </div>
              </div>
            </div>

            {/* Visualizer Stage */}
            <div className="mb-4">
              {visualizerMode === 'spectrum' ? (
                <SpectrumVisualizer isPlaying={isPlaying} />
              ) : (
                <OscilloscopeVisualizer isPlaying={isPlaying} />
              )}
            </div>

            {/* Hardware Telemetry Bar Below Visualizer */}
            <div className="border-t border-white/5 pt-3 flex flex-col sm:flex-row gap-4 justify-between items-center">
              {/* RMS Output Level Meters */}
              <div className="w-full sm:w-1/2 flex flex-col justify-center gap-1.5">
                <div className="flex justify-between text-[10px] text-white/30 font-mono uppercase">
                  <span>Output Levels (RMS)</span>
                  <span className="text-[#00FF66] font-bold">-6.2 dBFS</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00FF66] transition-all duration-150 shadow-[0_0_6px_#00FF66]"
                    style={{ width: isPlaying ? '74%' : '5%' }}
                  ></div>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00FF66] transition-all duration-150 shadow-[0_0_6px_#00FF66]"
                    style={{ width: isPlaying ? '69%' : '5%' }}
                  ></div>
                </div>
              </div>

              {/* Specialist Metric Cards: CPU, BUFF, JITTER */}
              <div className="flex gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex-1 sm:w-16 h-12 bg-[#111111] rounded border border-white/5 flex flex-col items-center justify-center">
                  <span className="text-[9px] text-white/40 font-mono">DSP CPU</span>
                  <span className="text-xs font-mono text-[#00FF66] font-bold">{isPlaying ? '1.2%' : '0.2%'}</span>
                </div>
                <div className="flex-1 sm:w-16 h-12 bg-[#111111] rounded border border-white/5 flex flex-col items-center justify-center">
                  <span className="text-[9px] text-white/40 font-mono">BUFF</span>
                  <span className="text-xs font-mono text-white font-bold">128</span>
                </div>
                <div className="flex-1 sm:w-16 h-12 bg-[#111111] rounded border border-white/5 flex flex-col items-center justify-center">
                  <span className="text-[9px] text-white/40 font-mono">JITTER</span>
                  <span className="text-xs font-mono text-white font-bold">0.1ms</span>
                </div>
              </div>
            </div>
          </div>

          {/* 8-Channel Peak/VU Output Meters */}
          <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10">
            <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-2">
              <span className="font-bold text-[#F2A20C]">8-CHANNEL DISCRETE VU METER MATRIX</span>
              <span className="text-white/30">0dBFS TRUE PEAK LIMITER</span>
            </div>

            <div className="grid grid-cols-8 gap-2">
              {channelLabels.map((lbl, idx) => {
                const level = channelLevels[idx] || 0.05;
                const heightPercent = Math.min(100, Math.max(8, level * 100));
                const isOverload = level > 0.9;
                return (
                  <div key={lbl} className="flex flex-col items-center gap-1">
                    <div className="w-full h-14 bg-[#111111] rounded-sm p-1 flex flex-col justify-end overflow-hidden border border-white/5 relative">
                      {/* Overload Clip LED */}
                      <div
                        className={`w-full h-1 rounded-sm mb-1 ${
                          isOverload ? 'bg-[#FF3333] shadow-[0_0_8px_#FF3333]' : 'bg-[#330000]'
                        }`}
                      />
                      {/* Level Bar */}
                      <div
                        className="w-full rounded-sm transition-all duration-150"
                        style={{
                          height: `${heightPercent}%`,
                          background:
                            level > 0.85
                              ? 'linear-gradient(to top, #00FF66, #F2A20C, #FF3333)'
                              : level > 0.65
                              ? 'linear-gradient(to top, #00FF66, #F2A20C)'
                              : '#00FF66',
                          boxShadow: level > 0.5 ? '0 0 6px rgba(0,255,102,0.4)' : 'none',
                        }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-white/40 font-bold truncate max-w-full">
                      {lbl}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transport Controls Deck with Hardware Layout */}
          <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-5 flex flex-col gap-4">
            {/* Timeline Progress Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-[10px] text-white/40">
                <span>{formatTime(progress)}</span>
                <span className="text-white/60 font-bold">TOTAL: {formatTime(track?.duration || 200)}</span>
                <span>-{formatTime((track?.duration || 200) - progress)}</span>
              </div>
              <div className="relative group">
                <input
                  type="range"
                  min="0"
                  max={track?.duration || 200}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
                />
              </div>
            </div>

            {/* Main Hardware Button Bar */}
            <div className="flex items-center justify-between pt-1">
              {/* Transport Buttons */}
              <div className="flex items-center gap-4 sm:gap-6">
                <button
                  onClick={onPrevTrack}
                  className="text-white/40 hover:text-white transition-colors"
                  title="Previous Track"
                >
                  <Rewind className="w-5 h-5" />
                </button>

                <button
                  id="btn-play-pause-main"
                  onClick={onTogglePlay}
                  className="w-12 h-12 sm:w-14 sm:h-14 bg-[#F2A20C] hover:bg-[#ffb020] rounded-full flex items-center justify-center text-black shadow-[0_0_20px_rgba(242,162,12,0.3)] transition-all transform active:scale-95 cursor-pointer font-black"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={onNextTrack}
                  className="text-white/40 hover:text-white transition-colors"
                  title="Next Track"
                >
                  <FastForward className="w-5 h-5" />
                </button>
              </div>

              {/* Seek Steps */}
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => setProgress((p) => Math.max(0, p - 10))}
                  className="px-2 py-1 rounded bg-[#111111] border border-white/5 text-[10px] font-mono text-white/40 hover:text-white"
                >
                  -10s
                </button>
                <button
                  onClick={() => setProgress((p) => Math.min(track?.duration || 200, p + 10))}
                  className="px-2 py-1 rounded bg-[#111111] border border-white/5 text-[10px] font-mono text-white/40 hover:text-white"
                >
                  +10s
                </button>
              </div>

              {/* Mode Shortcut Pills */}
              <div className="flex gap-2 sm:gap-3">
                <button
                  onClick={onOpenEQ}
                  className="flex flex-col items-center gap-1 group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[#F2A20C] group-hover:border-[#F2A20C]/60 transition-colors">
                    <span className="text-[10px] font-bold font-mono">EQ</span>
                  </div>
                  <span className="text-[8px] text-white/40 uppercase font-mono">EQUALIZER</span>
                </button>

                <button
                  onClick={() => setIsBitPerfect(!isBitPerfect)}
                  className="flex flex-col items-center gap-1 group cursor-pointer"
                >
                  <div className={`w-8 h-8 rounded bg-white/5 border flex items-center justify-center transition-colors ${
                    isBitPerfect ? 'text-[#00FF66] border-[#00FF66]/50' : 'text-white/40 border-white/10 group-hover:border-white/30'
                  }`}>
                    <span className="text-[10px] font-bold font-mono">BP</span>
                  </div>
                  <span className="text-[8px] text-white/40 uppercase font-mono">DIRECT</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
