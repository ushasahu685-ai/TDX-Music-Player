import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Save, Sliders, Sparkles, ToggleLeft, ToggleRight, Waves } from 'lucide-react';
import { ISO_FREQUENCIES_20, WebAudioEngine } from '../audio/AudioEngine';
import { ParametricBandConfig } from '../types';

export const EqualizerView: React.FC = () => {
  const [eqMode, setEqMode] = useState<'graphic' | 'parametric'>('graphic');
  const [preampDb, setPreampDb] = useState<number>(0.0);
  const [graphicGains, setGraphicGains] = useState<number[]>(new Array(20).fill(0.0));
  const [selectedPreset, setSelectedPreset] = useState<string>('Flat');
  const [compressorEnabled, setCompressorEnabled] = useState<boolean>(true);

  // 6-Band Parametric Filter Config
  const [parametricBands, setParametricBands] = useState<ParametricBandConfig[]>([
    { id: 0, type: 'lowshelf', frequency: 80, gain: 2.0, Q: 0.707, enabled: true },
    { id: 1, type: 'peaking', frequency: 250, gain: -1.5, Q: 1.414, enabled: true },
    { id: 2, type: 'peaking', frequency: 1000, gain: 0.0, Q: 1.414, enabled: true },
    { id: 3, type: 'peaking', frequency: 3500, gain: 2.5, Q: 1.414, enabled: true },
    { id: 4, type: 'highshelf', frequency: 10000, gain: 3.0, Q: 0.707, enabled: true },
    { id: 5, type: 'notch', frequency: 60, gain: -12.0, Q: 5.0, enabled: false },
  ]);

  const curveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const presets: Record<string, number[]> = {
    Flat: new Array(20).fill(0.0),
    Rock: [4.5, 3.5, 2.5, 1.0, -0.5, -1.5, -1.0, 0.5, 1.5, 2.5, 3.5, 4.0, 4.5, 4.0, 3.5, 3.0, 2.5, 3.0, 3.5, 4.0],
    'Bass Boost': [6.0, 5.5, 5.0, 4.5, 3.5, 2.5, 1.5, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    Jazz: [3.0, 2.5, 2.0, 1.5, 1.0, 0.5, 0.0, 0.0, 0.5, 1.5, 2.0, 2.5, 3.0, 2.5, 2.0, 1.5, 1.0, 1.5, 2.0, 2.5],
    Vocal: [-2.0, -1.5, -1.0, 0.0, 1.5, 2.5, 3.5, 4.0, 4.5, 4.0, 3.5, 2.5, 1.5, 0.5, 0.0, -0.5, -1.0, -1.5, -2.0, -2.0],
    Classical: [4.0, 3.5, 3.0, 2.0, 1.0, 0.0, -1.0, -1.0, 0.0, 1.0, 2.0, 2.5, 3.0, 3.0, 3.5, 3.5, 4.0, 4.0, 4.5, 4.5],
    Acoustic: [3.5, 3.0, 2.0, 1.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 2.0, 2.5, 3.0],
  };

  const handlePreampChange = (val: number) => {
    setPreampDb(val);
    WebAudioEngine.getInstance().setPreamp(val);
  };

  const handleGraphicGainChange = (index: number, val: number) => {
    const updated = [...graphicGains];
    updated[index] = val;
    setGraphicGains(updated);
    setSelectedPreset('Custom');
    WebAudioEngine.getInstance().setGraphicEqBand(index, val);
  };

  const applyPreset = (name: string) => {
    if (!presets[name]) return;
    setSelectedPreset(name);
    const gains = [...presets[name]];
    setGraphicGains(gains);
    gains.forEach((g, idx) => {
      WebAudioEngine.getInstance().setGraphicEqBand(idx, g);
    });
  };

  const resetFlat = () => {
    applyPreset('Flat');
    handlePreampChange(0.0);
  };

  // Draw real-time parametric frequency curve
  useEffect(() => {
    const canvas = curveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Draw Grid (dB lines)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let db = -12; db <= 12; db += 6) {
      const y = height / 2 - (db / 12) * (height / 2 - 10);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      ctx.fillStyle = '#666666';
      ctx.font = '9px monospace';
      ctx.fillText(`${db > 0 ? '+' : ''}${db}dB`, 5, y - 2);
    }

    // 0dB Center line highlighted
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Draw Frequency Curve
    ctx.beginPath();
    ctx.strokeStyle = '#F2A20C';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#F2A20C';
    ctx.shadowBlur = 6;

    for (let x = 0; x < width; x++) {
      // Map x to log frequency (20Hz to 20,000Hz)
      const freq = 20 * Math.pow(1000, x / width);
      let totalGainDb = preampDb;

      if (eqMode === 'graphic') {
        // Approximate graphic EQ summation
        ISO_FREQUENCIES_20.forEach((f0, idx) => {
          const gain = graphicGains[idx];
          const dist = Math.abs(Math.log10(freq / f0));
          const weight = Math.exp(-dist * 4);
          totalGainDb += gain * weight;
        });
      } else {
        // Parametric summation
        parametricBands.forEach((band) => {
          if (!band.enabled) return;
          const dist = Math.abs(Math.log10(freq / band.frequency));
          const weight = Math.exp(-dist * band.Q * 2);
          totalGainDb += band.gain * weight;
        });
      }

      const y = height / 2 - (totalGainDb / 12) * (height / 2 - 10);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();
    ctx.shadowBlur = 0;
  }, [preampDb, graphicGains, parametricBands, eqMode]);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
            <Sliders className="w-5 h-5 text-[#F2A20C]" />
            Studio Equalizer & Biquad Filter Engine
          </h2>
          <p className="text-[10px] text-white/50 font-mono mt-0.5">
            20-Band Peaking Graphic EQ • 6-Band Parametric • Real-Time C++20 Biquad Simulation
          </p>
        </div>

        {/* Mode Switcher & Reset Flat */}
        <div className="flex items-center gap-2">
          <div className="bg-[#111111] p-1 rounded border border-white/10 flex gap-1">
            <button
              onClick={() => setEqMode('graphic')}
              className={`px-3 py-1 rounded-sm text-[10px] font-mono font-bold transition-all ${
                eqMode === 'graphic' ? 'bg-[#F2A20C] text-black shadow-[0_0_10px_rgba(242,162,12,0.3)]' : 'text-white/40 hover:text-white'
              }`}
            >
              20-BAND GRAPHIC
            </button>
            <button
              onClick={() => setEqMode('parametric')}
              className={`px-3 py-1 rounded-sm text-[10px] font-mono font-bold transition-all ${
                eqMode === 'parametric' ? 'bg-[#00E5FF] text-black shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'text-white/40 hover:text-white'
              }`}
            >
              6-BAND PARAMETRIC
            </button>
          </div>

          <button
            onClick={resetFlat}
            className="flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#111111] border border-white/10 text-[10px] font-mono font-bold text-white/60 hover:text-[#F2A20C] hover:border-[#F2A20C]/40 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            RESET FLAT
          </button>
        </div>
      </div>

      {/* Interactive Frequency Response Curve */}
      <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10 shadow-inner">
        <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-2">
          <span className="flex items-center gap-1.5 font-bold text-[#F2A20C]">
            <Waves className="w-3.5 h-3.5" />
            CALCULATED BIQUAD FREQUENCY RESPONSE CURVE (20Hz - 20kHz)
          </span>
          <span className="text-white/30">±12dB DYNAMIC RANGE</span>
        </div>
        <canvas
          ref={curveCanvasRef}
          width={880}
          height={140}
          className="w-full h-32 rounded bg-black border border-white/5"
        />
      </div>

      {/* Preset Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-[#0A0A0A] p-3 rounded-xl border border-white/10">
        <span className="text-[10px] font-mono text-white/40 uppercase mr-1 font-bold">Acoustic Presets:</span>
        {Object.keys(presets).map((name) => (
          <button
            key={name}
            onClick={() => applyPreset(name)}
            className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold transition-all border ${
              selectedPreset === name
                ? 'bg-[#F2A20C] text-black border-[#F2A20C] shadow-[0_0_10px_rgba(242,162,12,0.3)]'
                : 'bg-[#111111] text-white/40 border-white/10 hover:text-white/80'
            }`}
          >
            {name.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Preamp Master Gain Slider */}
      <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#F2A20C]/10 border border-[#F2A20C]/30 flex items-center justify-center text-[#F2A20C] font-bold font-mono text-xs">
            dB
          </div>
          <div>
            <div className="text-xs font-bold font-mono text-white uppercase">Preamp Master Trim</div>
            <div className="text-[10px] text-white/40 font-mono">Input stage digital gain head-room compensation</div>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-80">
          <input
            type="range"
            min="-12"
            max="12"
            step="0.5"
            value={preampDb}
            onChange={(e) => handlePreampChange(Number(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
          />
          <span className="font-mono text-xs font-bold text-[#F2A20C] w-16 text-right">
            {preampDb > 0 ? `+${preampDb.toFixed(1)}` : preampDb.toFixed(1)} dB
          </span>
        </div>
      </div>

      {/* 20-Band Graphic EQ Sliders Deck */}
      {eqMode === 'graphic' ? (
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10">
          <div className="text-[10px] font-bold font-mono text-white/40 uppercase tracking-wider mb-6 flex justify-between">
            <span className="text-[#F2A20C]">20-BAND ISO PEAKING BIQUAD FADERS</span>
            <span className="text-white/30">CENTER FREQUENCIES (31Hz - 18kHz)</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-20 gap-2 items-end">
            {ISO_FREQUENCIES_20.map((freq, idx) => {
              const gain = graphicGains[idx];
              const freqLabel = freq >= 1000 ? `${(freq / 1000).toFixed(1).replace('.0', '')}k` : `${freq}`;
              return (
                <div key={freq} className="flex flex-col items-center gap-2 group">
                  {/* Gain Readout */}
                  <span className="text-[9px] font-mono text-[#F2A20C] font-semibold h-4">
                    {gain > 0 ? `+${gain.toFixed(1)}` : gain === 0 ? '0' : gain.toFixed(1)}
                  </span>

                  {/* Vertical Slider Track */}
                  <div className="h-44 flex items-center justify-center relative">
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      step="0.5"
                      value={gain}
                      onChange={(e) => handleGraphicGainChange(idx, Number(e.target.value))}
                      className="w-40 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C] -rotate-90 origin-center"
                    />
                  </div>

                  {/* Center Mark Indicator */}
                  <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-[#F2A20C] transition-colors" />

                  {/* Frequency Label */}
                  <span className="text-[10px] font-mono text-white/50 font-bold">
                    {freqLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* 6-Band Parametric EQ Deck */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {parametricBands.map((band) => (
            <div key={band.id} className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-[#00E5FF]">
                  BAND #{band.id + 1} ({band.type.toUpperCase()})
                </span>
                <button
                  onClick={() => {
                    const updated = [...parametricBands];
                    updated[band.id].enabled = !updated[band.id].enabled;
                    setParametricBands(updated);
                    WebAudioEngine.getInstance().setParametricBand(updated[band.id]);
                  }}
                  className={`text-[10px] px-2 py-0.5 rounded-sm font-mono font-bold ${
                    band.enabled ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40' : 'bg-[#111111] text-white/30 border border-white/10'
                  }`}
                >
                  {band.enabled ? 'ACTIVE' : 'BYPASS'}
                </button>
              </div>

              {/* Frequency */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>Frequency:</span>
                  <span className="text-white font-bold">{band.frequency} Hz</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="20000"
                  step="10"
                  value={band.frequency}
                  onChange={(e) => {
                    const updated = [...parametricBands];
                    updated[band.id].frequency = Number(e.target.value);
                    setParametricBands(updated);
                    WebAudioEngine.getInstance().setParametricBand(updated[band.id]);
                  }}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
                />
              </div>

              {/* Gain */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>Gain:</span>
                  <span className="text-white font-bold">{band.gain.toFixed(1)} dB</span>
                </div>
                <input
                  type="range"
                  min="-18"
                  max="18"
                  step="0.5"
                  value={band.gain}
                  onChange={(e) => {
                    const updated = [...parametricBands];
                    updated[band.id].gain = Number(e.target.value);
                    setParametricBands(updated);
                    WebAudioEngine.getInstance().setParametricBand(updated[band.id]);
                  }}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
                />
              </div>

              {/* Q Factor */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>Q Factor:</span>
                  <span className="text-white font-bold">{band.Q.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={band.Q}
                  onChange={(e) => {
                    const updated = [...parametricBands];
                    updated[band.id].Q = Number(e.target.value);
                    setParametricBands(updated);
                    WebAudioEngine.getInstance().setParametricBand(updated[band.id]);
                  }}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
