import React, { useState } from 'react';
import { Layers, Radio, Volume2, Waves } from 'lucide-react';
import { WebAudioEngine } from '../audio/AudioEngine';
import { UpmixAlgorithmType } from '../types';

export const SurroundView: React.FC = () => {
  const [selectedAlgo, setSelectedAlgo] = useState<UpmixAlgorithmType>('Cinema');
  const [centerGain, setCenterGain] = useState<number>(0.85);
  const [surroundAmbience, setSurroundAmbience] = useState<number>(0.9);
  const [crossoverFreq, setCrossoverFreq] = useState<number>(80);
  const [decorrelationDelay, setDecorrelationDelay] = useState<number>(12);

  const algorithms: { name: UpmixAlgorithmType; desc: string; channels: string }[] = [
    { name: 'Natural', desc: 'Subtle soundstage widening with gentle ambient extraction', channels: '5.1 / 7.1' },
    { name: 'Music', desc: 'High-fidelity stereo expansion preserving vocal clarity & imaging', channels: '5.1 / 7.1' },
    { name: 'Cinema', desc: 'Deep immersive theatrical envelope with active center dialogue steering', channels: '7.1' },
    { name: 'Matrix Surround', desc: 'Classic Dolby Pro Logic II style phase-difference matrix upmixing', channels: '5.1 / 7.1' },
    { name: 'Wide Surround', desc: 'Maximizes lateral and height stage diffusion for large rooms', channels: '7.1' },
    { name: 'Immersive', desc: 'Full 3D holographic enveloping with rich front-to-back crossfeed', channels: '7.1 / 7.1.4' },
  ];

  const handleSelectAlgo = (algo: UpmixAlgorithmType) => {
    setSelectedAlgo(algo);
    WebAudioEngine.getInstance().setUpmixAlgorithm(algo);
  };

  const handleCrossoverChange = (freq: number) => {
    setCrossoverFreq(freq);
    WebAudioEngine.getInstance().setCrossoverFrequency(freq);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
          <Layers className="w-5 h-5 text-[#F2A20C]" />
          Stereo to 7.1 Surround Sound Upmixer
        </h2>
        <p className="text-[10px] text-white/50 font-mono mt-0.5">
          Real-Time Mathematical Matrix Upmix • Center Extraction • Ambience Decorrelation • Subwoofer Crossover
        </p>
      </div>

      {/* Algorithm Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {algorithms.map((algo) => {
          const isSelected = selectedAlgo === algo.name;
          return (
            <div
              key={algo.name}
              onClick={() => handleSelectAlgo(algo.name)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#F2A20C]/10 border-[#F2A20C]/60 shadow-[0_0_15px_rgba(242,162,12,0.15)] ring-1 ring-[#F2A20C]/30'
                  : 'bg-[#0A0A0A] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#F2A20C] shadow-[0_0_8px_#F2A20C] animate-pulse' : 'bg-white/20'}`} />
                  <span className={`font-bold font-mono text-xs uppercase ${isSelected ? 'text-[#F2A20C]' : 'text-white'}`}>
                    {algo.name}
                  </span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-white/5 text-white/40 border border-white/5">
                  {algo.channels}
                </span>
              </div>
              <p className="text-[11px] text-white/50 mt-2 leading-relaxed">
                {algo.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Upmix DSP Parameters Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Center & Ambience Extraction */}
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
          <div className="text-[10px] font-bold font-mono text-[#F2A20C] uppercase tracking-wider flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            Center Channel & Ambience Extraction
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-mono text-white/40">
              <span>Center Channel Dialog Gain (L+R Sum):</span>
              <span className="text-[#F2A20C] font-bold">{(centerGain * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={centerGain}
              onChange={(e) => setCenterGain(Number(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-mono text-white/40">
              <span>Surround Ambience Extraction (L-R Difference):</span>
              <span className="text-[#F2A20C] font-bold">{(surroundAmbience * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={surroundAmbience}
              onChange={(e) => setSurroundAmbience(Number(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-mono text-white/40">
              <span>Surround Channel Decorrelation Delay:</span>
              <span className="text-white font-bold">{decorrelationDelay} ms</span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={decorrelationDelay}
              onChange={(e) => setDecorrelationDelay(Number(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
            />
          </div>
        </div>

        {/* Subwoofer Bass Management & Crossover */}
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
          <div className="text-[10px] font-bold font-mono text-[#00E5FF] uppercase tracking-wider flex items-center gap-2">
            <Waves className="w-4 h-4" />
            Bass Management & Subwoofer Crossover (LFE)
          </div>

          <p className="text-[11px] text-white/50 leading-relaxed">
            Routes low-frequency content below the crossover point to the dedicated LFE/subwoofer channel using 4th-order Linkwitz-Riley biquads.
          </p>

          <div className="flex gap-2">
            {[60, 80, 100, 120].map((f) => (
              <button
                key={f}
                onClick={() => handleCrossoverChange(f)}
                className={`flex-1 py-1.5 rounded-sm text-[10px] font-mono font-bold transition-all border ${
                  crossoverFreq === f
                    ? 'bg-[#00E5FF] text-black border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                    : 'bg-[#111111] text-white/40 border-white/10 hover:text-white'
                }`}
              >
                {f} HZ
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[10px] font-mono text-white/40">
              <span>Custom Crossover Frequency:</span>
              <span className="text-[#00E5FF] font-bold">{crossoverFreq} Hz</span>
            </div>
            <input
              type="range"
              min="40"
              max="200"
              step="5"
              value={crossoverFreq}
              onChange={(e) => handleCrossoverChange(Number(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
