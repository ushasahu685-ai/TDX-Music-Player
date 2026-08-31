import React, { useState } from 'react';
import {
  Bell,
  Play,
  RotateCcw,
  Sliders,
  Square,
  Volume1,
  Volume2,
  VolumeX,
  Zap
} from 'lucide-react';
import { WebAudioEngine } from '../audio/AudioEngine';
import { SpeakerChannelConfig } from '../types';

export const SpeakerMixerView: React.FC = () => {
  const [activeTestTone, setActiveTestTone] = useState<string | null>(null);
  const [activeChannelTest, setActiveChannelTest] = useState<number>(0);

  const [channels, setChannels] = useState<SpeakerChannelConfig[]>([
    { id: 'FL', name: 'Front Left', label: 'FL', gain: 0.0, delayMs: 0.0, phaseInvert: false, mute: false, solo: false, x: -0.6, y: 0.7 },
    { id: 'FR', name: 'Front Right', label: 'FR', gain: 0.0, delayMs: 0.0, phaseInvert: false, mute: false, solo: false, x: 0.6, y: 0.7 },
    { id: 'C', name: 'Center', label: 'C', gain: 0.0, delayMs: 0.0, phaseInvert: false, mute: false, solo: false, x: 0.0, y: 0.85 },
    { id: 'LFE', name: 'Subwoofer (LFE)', label: 'SUB', gain: 1.5, delayMs: 2.0, phaseInvert: false, mute: false, solo: false, x: 0.0, y: 0.5 },
    { id: 'SL', name: 'Surround Left', label: 'SL', gain: -0.5, delayMs: 4.5, phaseInvert: false, mute: false, solo: false, x: -0.9, y: 0.0 },
    { id: 'SR', name: 'Surround Right', label: 'SR', gain: -0.5, delayMs: 4.5, phaseInvert: false, mute: false, solo: false, x: 0.9, y: 0.0 },
    { id: 'RL', name: 'Rear Left', label: 'RL', gain: -1.0, delayMs: 8.0, phaseInvert: false, mute: false, solo: false, x: -0.5, y: -0.7 },
    { id: 'RR', name: 'Rear Right', label: 'RR', gain: -1.0, delayMs: 8.0, phaseInvert: false, mute: false, solo: false, x: 0.5, y: -0.7 },
  ]);

  const updateChannel = (index: number, updates: Partial<SpeakerChannelConfig>) => {
    const updated = [...channels];
    updated[index] = { ...updated[index], ...updates };
    setChannels(updated);
  };

  const handleTestTone = (type: 'sine-80' | 'sine-440' | 'sine-1000' | 'pink' | 'white', channelIndex: number) => {
    if (activeTestTone === type && activeChannelTest === channelIndex) {
      WebAudioEngine.getInstance().stopTestTone();
      setActiveTestTone(null);
    } else {
      WebAudioEngine.getInstance().playTestTone(type, channelIndex);
      setActiveTestTone(type);
      setActiveChannelTest(channelIndex);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header */}
      <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
            <Sliders className="w-5 h-5 text-[#F2A20C]" />
            8-Channel Speaker Soundstage & Calibration Mixer
          </h2>
          <p className="text-[10px] text-white/50 font-mono mt-0.5">
            Individual Channel Gain • Distance Time Alignment (Delay ms) • Phase Inversion • Calibration Signals
          </p>
        </div>

        {/* Stop Test Tone button */}
        {activeTestTone && (
          <button
            onClick={() => {
              WebAudioEngine.getInstance().stopTestTone();
              setActiveTestTone(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-red-500/20 text-red-400 border border-red-500/40 text-[10px] font-mono font-bold animate-pulse"
          >
            <Square className="w-3 h-3 fill-current" />
            STOP CALIBRATION SIGNAL ({activeTestTone.toUpperCase()})
          </button>
        )}
      </div>

      {/* Interactive 2D Soundstage Map & Speaker Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 2D Top-Down Soundstage Canvas */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-white/40 mb-2">
            <span className="font-bold text-[#F2A20C]">7.1 TOP-DOWN LISTENER SOUNDSTAGE</span>
            <span className="text-white/30">SWEET SPOT CENTER</span>
          </div>

          <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-white/10 bg-black flex items-center justify-center overflow-hidden my-4 shadow-inner">
            {/* Concentric distance rings */}
            <div className="absolute w-48 h-48 rounded-full border border-dashed border-white/10" />
            <div className="absolute w-28 h-28 rounded-full border border-dashed border-white/5" />

            {/* Listener Icon in Sweet Spot */}
            <div className="w-10 h-10 rounded-full bg-[#F2A20C]/10 border border-[#F2A20C]/40 flex flex-col items-center justify-center text-[#F2A20C] shadow-[0_0_12px_rgba(242,162,12,0.2)]">
              <span className="text-[10px] font-bold font-mono">YOU</span>
            </div>

            {/* Interactive Speakers */}
            {channels.map((ch, idx) => {
              // Convert -1..1 to container percentage
              const leftPercent = 50 + ch.x * 40;
              const topPercent = 50 - ch.y * 40;
              const isTesting = activeTestTone !== null && activeChannelTest === idx;

              return (
                <div
                  key={ch.id}
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-all ${
                    ch.mute ? 'opacity-30' : 'opacity-100'
                  }`}
                  onClick={() => handleTestTone('pink', idx)}
                  title={`${ch.name} (Click for Pink Noise Test)`}
                >
                  <div
                    className={`w-7 h-7 rounded-sm flex items-center justify-center font-bold text-[10px] font-mono shadow-md border ${
                      isTesting
                        ? 'bg-red-500 text-white border-white animate-ping'
                        : ch.id === 'LFE'
                        ? 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/50'
                        : 'bg-[#F2A20C]/20 text-[#F2A20C] border-[#F2A20C]/50 hover:bg-[#F2A20C] hover:text-black'
                    }`}
                  >
                    {ch.label}
                  </div>
                  <span className="text-[9px] font-mono text-white/50 mt-0.5 whitespace-nowrap">
                    {ch.gain > 0 ? `+${ch.gain}dB` : `${ch.gain}dB`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Test Signal Quick Bar */}
          <div className="w-full space-y-2 pt-2 border-t border-white/10">
            <div className="text-[10px] font-mono text-white/40 font-bold uppercase">Calibration Signal Generator:</div>
            <div className="grid grid-cols-5 gap-1 text-[9px] font-mono">
              <button
                onClick={() => handleTestTone('sine-80', 3)}
                className="py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black font-bold text-white/60 border border-white/10 transition-colors"
              >
                80Hz Sub
              </button>
              <button
                onClick={() => handleTestTone('sine-440', 0)}
                className="py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black font-bold text-white/60 border border-white/10 transition-colors"
              >
                440Hz
              </button>
              <button
                onClick={() => handleTestTone('sine-1000', 0)}
                className="py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black font-bold text-white/60 border border-white/10 transition-colors"
              >
                1kHz Ref
              </button>
              <button
                onClick={() => handleTestTone('pink', 0)}
                className="py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black font-bold text-white/60 border border-white/10 transition-colors"
              >
                Pink Noise
              </button>
              <button
                onClick={() => handleTestTone('white', 0)}
                className="py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black font-bold text-white/60 border border-white/10 transition-colors"
              >
                White Noise
              </button>
            </div>
          </div>
        </div>

        {/* Per-Channel Faders & Parameters Deck */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {channels.map((ch, idx) => (
            <div
              key={ch.id}
              className={`p-3.5 rounded-xl border transition-all ${
                ch.mute
                  ? 'bg-[#0A0A0A]/40 border-white/5 opacity-50'
                  : 'bg-[#0A0A0A] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-sm bg-[#F2A20C]/10 text-[#F2A20C] font-bold font-mono text-[10px] flex items-center justify-center border border-[#F2A20C]/30">
                    {ch.label}
                  </span>
                  <span className="text-xs font-bold font-mono text-white">{ch.name}</span>
                </div>

                <div className="flex items-center gap-1">
                  {/* Phase Invert */}
                  <button
                    onClick={() => updateChannel(idx, { phaseInvert: !ch.phaseInvert })}
                    className={`px-1.5 py-0.5 rounded-sm text-[9px] font-mono font-bold border ${
                      ch.phaseInvert
                        ? 'bg-red-500/20 text-red-400 border-red-500/50'
                        : 'bg-[#111111] text-white/40 border-white/10 hover:text-white'
                    }`}
                    title="Phase Invert 180°"
                  >
                    180°
                  </button>

                  {/* Mute */}
                  <button
                    onClick={() => updateChannel(idx, { mute: !ch.mute })}
                    className={`p-1 rounded-sm ${
                      ch.mute ? 'bg-red-500 text-white' : 'bg-[#111111] text-white/40 hover:text-white border border-white/10'
                    }`}
                    title="Mute Channel"
                  >
                    <VolumeX className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Gain Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>Gain:</span>
                  <span className="text-white font-bold">
                    {ch.gain > 0 ? `+${ch.gain.toFixed(1)}` : ch.gain.toFixed(1)} dB
                  </span>
                </div>
                <input
                  type="range"
                  min="-18"
                  max="12"
                  step="0.5"
                  value={ch.gain}
                  onChange={(e) => updateChannel(idx, { gain: Number(e.target.value) })}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
                />
              </div>

              {/* Delay Slider */}
              <div className="space-y-1 mt-2">
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>Delay (Alignment):</span>
                  <span className="text-[#00E5FF] font-bold">{ch.delayMs.toFixed(1)} ms</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="0.5"
                  value={ch.delayMs}
                  onChange={(e) => updateChannel(idx, { delayMs: Number(e.target.value) })}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
