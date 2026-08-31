import React, { useState } from 'react';
import { Compass, Headphones, Sparkles, Volume2, Waves } from 'lucide-react';
import { WebAudioEngine } from '../audio/AudioEngine';
import { RoomPresetType } from '../types';

export const SpatialAudioView: React.FC = () => {
  const [azimuth, setAzimuth] = useState<number>(0);
  const [elevation, setElevation] = useState<number>(0);
  const [distance, setDistance] = useState<number>(1.5);
  const [selectedRoom, setSelectedRoom] = useState<RoomPresetType>('Studio');

  const roomPresets: { name: RoomPresetType; decay: string; desc: string }[] = [
    { name: 'Studio', decay: '0.8s', desc: 'Tightly damped acoustic treated mastering control room' },
    { name: 'Cinema', decay: '1.5s', desc: 'Spacious THX/Dolby reference acoustic theater hall' },
    { name: 'Concert Hall', decay: '3.5s', desc: 'Lush golden orchestral auditorium with rich reverberant tails' },
    { name: 'Club', decay: '1.8s', desc: 'Punchy bass-heavy venue with dense early reflections' },
    { name: 'Small Room', decay: '1.2s', desc: 'Warm intimate studio lounge' },
    { name: 'Large Room', decay: '2.2s', desc: 'Expansive live room with natural room presence' },
    { name: 'Live', decay: '2.8s', desc: 'Open-air amphitheater soundstage' },
  ];

  const handleUpdateSpatial = (newAzimuth: number, newElevation: number, newDistance: number) => {
    setAzimuth(newAzimuth);
    setElevation(newElevation);
    setDistance(newDistance);
    WebAudioEngine.getInstance().setHRTFPosition(newAzimuth, newElevation, newDistance);
  };

  const handleRoomChange = (preset: RoomPresetType) => {
    setSelectedRoom(preset);
    WebAudioEngine.getInstance().setRoomPreset(preset);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
          <Headphones className="w-5 h-5 text-[#F2A20C]" />
          HRTF Binaural 3D Spatializer & Room Acoustics
        </h2>
        <p className="text-[10px] text-white/50 font-mono mt-0.5">
          Head-Related Transfer Function • Real-Time 3D Coordinate Positioning • Convolution Room Simulation
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Polar HRTF 3D Coordinate Radar */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-white/40 mb-2">
            <span className="font-bold text-[#F2A20C]">3D BINAURAL RADAR POSITION</span>
            <span className="text-[#00E5FF] font-bold">{azimuth}° Azimuth • {elevation}° Elev</span>
          </div>

          {/* Interactive Radar */}
          <div className="relative w-64 h-64 rounded-full border border-white/10 bg-black flex items-center justify-center my-4 overflow-hidden shadow-inner">
            {/* Axis Lines */}
            <div className="absolute w-full h-[1px] bg-white/10" />
            <div className="absolute h-full w-[1px] bg-white/10" />
            <div className="absolute w-44 h-44 rounded-full border border-white/10" />
            <div className="absolute w-24 h-24 rounded-full border border-white/5" />

            {/* Center Listener Head */}
            <div className="w-12 h-12 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF] font-mono text-[10px] font-bold shadow-[0_0_12px_rgba(0,229,255,0.2)]">
              HEAD
            </div>

            {/* Interactive Sound Source Dot */}
            {(() => {
              const rad = (azimuth * Math.PI) / 180;
              const radiusPixels = (distance / 5) * 110;
              const x = Math.sin(rad) * radiusPixels;
              const y = -Math.cos(rad) * radiusPixels;

              return (
                <div
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className="absolute w-7 h-7 rounded-full bg-[#F2A20C] border-2 border-[#FFE08A] text-black font-bold text-[10px] flex items-center justify-center shadow-[0_0_15px_rgba(242,162,12,0.6)] cursor-grab active:cursor-grabbing"
                >
                  3D
                </div>
              );
            })()}
          </div>

          {/* Preset Angles */}
          <div className="flex gap-1.5 w-full pt-2 border-t border-white/10">
            <button
              onClick={() => handleUpdateSpatial(-90, elevation, distance)}
              className="flex-1 py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black text-[10px] font-mono font-bold text-white/60 border border-white/10 transition-colors"
            >
              L 90°
            </button>
            <button
              onClick={() => handleUpdateSpatial(0, elevation, distance)}
              className="flex-1 py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black text-[10px] font-mono font-bold text-white/60 border border-white/10 transition-colors"
            >
              C 0°
            </button>
            <button
              onClick={() => handleUpdateSpatial(90, elevation, distance)}
              className="flex-1 py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black text-[10px] font-mono font-bold text-white/60 border border-white/10 transition-colors"
            >
              R 90°
            </button>
            <button
              onClick={() => handleUpdateSpatial(180, elevation, distance)}
              className="flex-1 py-1 rounded-sm bg-[#111111] hover:bg-[#F2A20C] hover:text-black text-[10px] font-mono font-bold text-white/60 border border-white/10 transition-colors"
            >
              REAR 180°
            </button>
          </div>
        </div>

        {/* 3D Sliders & Room Acoustics Presets */}
        <div className="lg:col-span-7 space-y-5">
          {/* Spatial Sliders Deck */}
          <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
            <div className="text-[10px] font-bold font-mono text-[#F2A20C] uppercase tracking-wider">
              3D Sound Coordinate Sliders
            </div>

            {/* Azimuth */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-white/40">
                <span>Azimuth Angle (Horizontal Panning):</span>
                <span className="text-[#F2A20C] font-bold">{azimuth}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={azimuth}
                onChange={(e) => handleUpdateSpatial(Number(e.target.value), elevation, distance)}
                className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#F2A20C]"
              />
            </div>

            {/* Elevation */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-white/40">
                <span>Elevation Angle (Vertical Height):</span>
                <span className="text-[#00E5FF] font-bold">{elevation}°</span>
              </div>
              <input
                type="range"
                min="-90"
                max="90"
                step="5"
                value={elevation}
                onChange={(e) => handleUpdateSpatial(azimuth, Number(e.target.value), distance)}
                className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
              />
            </div>

            {/* Distance */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-white/40">
                <span>Distance (Sound Attenuation):</span>
                <span className="text-[#00FF66] font-bold">{distance.toFixed(1)} meters</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={distance}
                onChange={(e) => handleUpdateSpatial(azimuth, elevation, Number(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00FF66]"
              />
            </div>
          </div>

          {/* Room Simulation Acoustics Presets */}
          <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-3">
            <div className="text-[10px] font-bold font-mono text-white/40 uppercase tracking-wider flex items-center justify-between">
              <span>Room Simulation Convolution Acoustics</span>
              <span className="text-[#F2A20C] font-bold">{selectedRoom.toUpperCase()} ACTIVE</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {roomPresets.map((r) => (
                <div
                  key={r.name}
                  onClick={() => handleRoomChange(r.name)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer ${
                    selectedRoom === r.name
                      ? 'bg-[#F2A20C]/10 border-[#F2A20C]/60 shadow-[0_0_12px_rgba(242,162,12,0.15)] ring-1 ring-[#F2A20C]/30'
                      : 'bg-[#111111] border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold font-mono ${selectedRoom === r.name ? 'text-[#F2A20C]' : 'text-white'}`}>
                      {r.name}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-white/5 text-white/40 border border-white/5">
                      RT60: {r.decay}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/50 mt-1 leading-snug">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
