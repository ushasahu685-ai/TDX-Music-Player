import React from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Cpu,
  Layers,
  Sliders,
  Sparkles,
  Zap
} from 'lucide-react';

interface DiagnosticsViewProps {
  isBitPerfect: boolean;
  isPlaying: boolean;
}

export const DiagnosticsView: React.FC<DiagnosticsViewProps> = ({
  isBitPerfect,
  isPlaying,
}) => {
  const dspLoad = isPlaying ? (isBitPerfect ? 0.8 : 4.8) : 0.2;

  const pipelineStages = [
    { name: 'Audio Decoder', type: 'FLAC / MediaCodec', status: 'Active', latency: '0.2ms' },
    { name: 'PCM Lock-Free RingBuffer', type: 'SPSC C++20 RingBuffer', status: 'Nominal', latency: '0.1ms' },
    { name: 'Preamp Gain Stage', type: 'Linear Scalar (-12dB..+12dB)', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.05ms' },
    { name: '20-Band Graphic EQ', type: 'Peaking Biquads (Float32)', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.3ms' },
    { name: '6-Band Parametric EQ', type: 'Shelf / Notch / Peak', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.25ms' },
    { name: 'Dynamics Compressor', type: 'Soft-Knee Peak Envelope', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.2ms' },
    { name: 'Stereo → 7.1 Matrix Upmixer', type: 'Center / Ambience Decorrelator', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.4ms' },
    { name: '8-Channel Speaker Mixer', type: 'Delay & Phase Alignment', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.15ms' },
    { name: 'HRTF 3D Binaural Engine', type: 'Spatializer / Convolver', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.5ms' },
    { name: 'True Peak Limiter', type: '0dBFS Soft Clipper Guard', status: isBitPerfect ? 'Bypassed' : 'Active', latency: '0.1ms' },
    { name: 'Oboe Output Stream', type: 'AAudio Low-Latency MMAP', status: 'Running', latency: '1.2ms' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
          <Activity className="w-5 h-5 text-[#F2A20C]" />
          Audio DSP Diagnostics & Pipeline Telemetry
        </h2>
        <p className="text-[10px] text-white/50 font-mono mt-0.5">
          Real-Time Latency Profiler • DSP CPU Load • Buffer Underruns • Signal Path Integrity
        </p>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* DSP CPU Load */}
        <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10">
          <div className="flex items-center justify-between text-[10px] text-white/40 font-mono uppercase">
            <span>DSP Real-Time Load</span>
            <Cpu className="w-3.5 h-3.5 text-[#F2A20C]" />
          </div>
          <div className="text-2xl font-extrabold text-[#F2A20C] font-mono mt-2 tracking-tight">
            {dspLoad.toFixed(1)}%
          </div>
          <div className="w-full bg-white/10 h-1 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-[#F2A20C] h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(242,162,12,0.8)]"
              style={{ width: `${Math.min(100, dspLoad * 10)}%` }}
            />
          </div>
        </div>

        {/* Total Audio Latency */}
        <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10">
          <div className="flex items-center justify-between text-[10px] text-white/40 font-mono uppercase">
            <span>Roundtrip Latency</span>
            <Zap className="w-3.5 h-3.5 text-[#00E5FF]" />
          </div>
          <div className="text-2xl font-extrabold text-[#00E5FF] font-mono mt-2 tracking-tight">
            {isBitPerfect ? '1.5 ms' : '3.4 ms'}
          </div>
          <div className="text-[9px] font-mono text-white/30 mt-1 uppercase">192 Frames @ 96kHz</div>
        </div>

        {/* Buffer Underruns */}
        <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10">
          <div className="flex items-center justify-between text-[10px] text-white/40 font-mono uppercase">
            <span>Buffer Underruns / Glitches</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF66]" />
          </div>
          <div className="text-2xl font-extrabold text-[#00FF66] font-mono mt-2 tracking-tight">
            0 Underruns
          </div>
          <div className="text-[9px] font-mono text-[#00FF66]/80 mt-1 uppercase">Zero XRUNs (SCHED_FIFO)</div>
        </div>

        {/* Processing Precision */}
        <div className="p-4 rounded-xl bg-[#0A0A0A] border border-white/10">
          <div className="flex items-center justify-between text-[10px] text-white/40 font-mono uppercase">
            <span>Internal Precision</span>
            <Sparkles className="w-3.5 h-3.5 text-[#F2A20C]" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono mt-2 tracking-tight">
            32-Bit Float
          </div>
          <div className="text-[9px] font-mono text-white/30 mt-1 uppercase">IEEE-754 Single Precision</div>
        </div>
      </div>

      {/* Signal Flow Pipeline Block Diagram */}
      <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
        <div className="text-[10px] font-bold font-mono text-[#F2A20C] uppercase tracking-wider flex items-center justify-between">
          <span>End-to-End C++20 Real-Time Audio DSP Signal Chain</span>
          <span className="text-white/30">{pipelineStages.length} Processing Nodes</span>
        </div>

        <div className="space-y-1.5">
          {pipelineStages.map((stage, idx) => (
            <div
              key={stage.name}
              className={`p-2.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono transition-all ${
                stage.status === 'Bypassed'
                  ? 'bg-black/40 border-white/5 opacity-40'
                  : 'bg-black border-white/10'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-sm bg-white/5 text-white/40 flex items-center justify-center font-bold text-[9px]">
                  #{idx + 1}
                </span>
                <div>
                  <span className="font-bold text-white text-[11px] uppercase">{stage.name}</span>
                  <span className="text-white/40 ml-2 text-[10px]">({stage.type})</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[10px]">
                <span className="text-white/40">Latency: {stage.latency}</span>
                <span
                  className={`px-2 py-0.5 rounded-sm text-[9px] font-bold font-mono ${
                    stage.status === 'Bypassed'
                      ? 'bg-white/5 text-white/30'
                      : stage.status === 'Nominal'
                      ? 'bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30'
                      : 'bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/30'
                  }`}
                >
                  {stage.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
