import React, { useState } from 'react';
import {
  AlertTriangle,
  Cable,
  CheckCircle,
  Cpu,
  Headphones,
  Radio,
  Sliders,
  Sparkles,
  Tv,
  Volume2,
  Zap
} from 'lucide-react';

interface OutputDeviceViewProps {
  isBitPerfect: boolean;
  setIsBitPerfect: (val: boolean) => void;
}

export const OutputDeviceView: React.FC<OutputDeviceViewProps> = ({
  isBitPerfect,
  setIsBitPerfect
}) => {
  const [selectedDevice, setSelectedDevice] = useState<string>('usb-dac');
  const [selectedRate, setSelectedRate] = useState<number>(96000);
  const [selectedBits, setSelectedBits] = useState<number>(24);
  const [exclusiveUsbMode, setExclusiveUsbMode] = useState<boolean>(true);

  const devices = [
    {
      id: 'usb-dac',
      name: 'High-Res USB DAC (Async UAC 2.0)',
      type: 'USB Audio Class 2.0 Direct',
      icon: Cable,
      sampleRates: '44.1k - 768kHz, DSD512',
      bitDepth: '32-bit Native Float',
      channels: '8 Channels (7.1 Surround)',
      isBitPerfectCapable: true,
      status: 'Connected & Active',
    },
    {
      id: 'bt-ldac',
      name: 'Audiophile Wireless Headphones',
      type: 'Bluetooth LDAC (990 kbps)',
      icon: Headphones,
      sampleRates: '96,000 Hz / 24-bit',
      bitDepth: '24-bit High-Res',
      channels: '2 Channels (Stereo)',
      isBitPerfectCapable: false,
      status: 'Paired',
    },
    {
      id: 'hdmi-avr',
      name: 'Home Theater AVR via HDMI Passthrough',
      type: 'HDMI 2.1 eARC / Multi-Channel',
      icon: Tv,
      sampleRates: '192,000 Hz / 24-bit',
      bitDepth: '24-bit Linear PCM',
      channels: '8 Channels (7.1.4 Atmos Capable)',
      isBitPerfectCapable: true,
      status: 'Standby Ready',
    },
    {
      id: 'builtin',
      name: 'Built-in Device Speaker (Android AudioTrack)',
      type: 'Internal DAC / Stereo',
      icon: Volume2,
      sampleRates: '48,000 Hz / 16-bit',
      bitDepth: '16-bit PCM',
      channels: '2 Channels',
      isBitPerfectCapable: false,
      status: 'Available',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
          <Cable className="w-5 h-5 text-[#F2A20C]" />
          Hardware Output Devices & USB Audio Class 2.0
        </h2>
        <p className="text-[10px] text-white/50 font-mono mt-0.5">
          Low-Latency Oboe/AAudio Stream • USB Direct Driver • Exclusive Mode • Hardware Passthrough
        </p>
      </div>

      {/* Device Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {devices.map((dev) => {
          const isSelected = selectedDevice === dev.id;
          const Icon = dev.icon;
          return (
            <div
              key={dev.id}
              onClick={() => setSelectedDevice(dev.id)}
              className={`p-5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#F2A20C]/10 border-[#F2A20C]/60 shadow-[0_0_15px_rgba(242,162,12,0.15)] ring-1 ring-[#F2A20C]/30'
                  : 'bg-[#0A0A0A] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-sm flex items-center justify-center border ${
                      isSelected
                        ? 'bg-[#F2A20C] text-black border-[#F2A20C]'
                        : 'bg-[#111111] text-white/40 border-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className={`font-bold font-mono text-xs uppercase ${isSelected ? 'text-[#F2A20C]' : 'text-white'}`}>
                      {dev.name}
                    </h3>
                    <p className="text-[10px] text-white/40 font-mono">{dev.type}</p>
                  </div>
                </div>

                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded-sm ${
                    isSelected
                      ? 'bg-[#00FF66]/20 text-[#00FF66] border border-[#00FF66]/40'
                      : 'bg-white/5 text-white/40'
                  }`}
                >
                  {dev.status.toUpperCase()}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-[10px] font-mono text-white/40">
                <div>
                  <span className="text-white/30">SAMPLE RATES: </span>
                  <span className="text-white font-semibold">{dev.sampleRates}</span>
                </div>
                <div>
                  <span className="text-white/30">BIT DEPTH: </span>
                  <span className="text-white font-semibold">{dev.bitDepth}</span>
                </div>
                <div>
                  <span className="text-white/30">CHANNELS: </span>
                  <span className="text-[#00E5FF] font-semibold">{dev.channels}</span>
                </div>
                <div>
                  <span className="text-white/30">BIT-PERFECT: </span>
                  <span className={dev.isBitPerfectCapable ? 'text-[#00FF66] font-bold' : 'text-white/30'}>
                    {dev.isBitPerfectCapable ? 'SUPPORTED' : 'RESAMPLED (OS)'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hardware Configuration & Bit-Perfect Direct Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Bit-Perfect & Exclusive USB Mode */}
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
          <div className="text-[10px] font-bold font-mono text-[#F2A20C] uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Bit-Perfect Direct Hardware Routing
          </div>

          <p className="text-[11px] text-white/50 leading-relaxed">
            Directly outputs decoded PCM bitstream without Android mixer resampling, volume scaling, or DSP manipulation for purest audiophile accuracy.
          </p>

          <div className="flex items-center justify-between p-3.5 rounded-lg bg-black border border-white/10">
            <div>
              <div className="text-xs font-bold font-mono text-white">Bit-Perfect Bypass Mode</div>
              <div className="text-[10px] text-white/40 font-mono">Bypasses all EQ, Upmixing, and DSP</div>
            </div>
            <button
              onClick={() => setIsBitPerfect(!isBitPerfect)}
              className={`px-3 py-1.5 rounded-sm text-[10px] font-mono font-bold transition-all border ${
                isBitPerfect
                  ? 'bg-[#00FF66] text-black border-[#00FF66] shadow-[0_0_10px_rgba(0,255,102,0.3)]'
                  : 'bg-[#111111] text-white/40 border-white/10 hover:text-white'
              }`}
            >
              {isBitPerfect ? 'ACTIVE (DIRECT)' : 'OFF (DSP ACTIVE)'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-lg bg-black border border-white/10">
            <div>
              <div className="text-xs font-bold font-mono text-white">Exclusive USB Audio Access</div>
              <div className="text-[10px] text-white/40 font-mono">Locks DAC to player process</div>
            </div>
            <button
              onClick={() => setExclusiveUsbMode(!exclusiveUsbMode)}
              className={`px-3 py-1.5 rounded-sm text-[10px] font-mono font-bold transition-all border ${
                exclusiveUsbMode
                  ? 'bg-[#F2A20C] text-black border-[#F2A20C] shadow-[0_0_10px_rgba(242,162,12,0.3)]'
                  : 'bg-[#111111] text-white/40 border-white/10 hover:text-white'
              }`}
            >
              {exclusiveUsbMode ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>

        {/* Hardware Stream Rate Configuration */}
        <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
          <div className="text-[10px] font-bold font-mono text-[#00E5FF] uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            Hardware Clock & Sample Rate Format
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-mono text-white/40 uppercase">Master DAC Clock Rate:</div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[10px] font-mono">
              {[44100, 48000, 88200, 96000, 176400, 192000].map((rate) => (
                <button
                  key={rate}
                  onClick={() => setSelectedRate(rate)}
                  className={`py-1.5 rounded-sm font-bold border transition-all ${
                    selectedRate === rate
                      ? 'bg-[#00E5FF] text-black border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                      : 'bg-[#111111] text-white/40 border-white/10 hover:text-white'
                  }`}
                >
                  {rate / 1000} kHz
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-[10px] font-mono text-white/40 uppercase">Bit Depth Resolution:</div>
            <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
              {[16, 24, 32].map((bits) => (
                <button
                  key={bits}
                  onClick={() => setSelectedBits(bits)}
                  className={`py-1.5 rounded-sm font-bold border transition-all ${
                    selectedBits === bits
                      ? 'bg-[#F2A20C] text-black border-[#F2A20C] shadow-[0_0_10px_rgba(242,162,12,0.3)]'
                      : 'bg-[#111111] text-white/40 border-white/10 hover:text-white'
                  }`}
                >
                  {bits}-BIT {bits === 32 ? 'FLOAT' : 'PCM'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
