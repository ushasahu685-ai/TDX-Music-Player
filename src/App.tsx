import React, { useState } from 'react';
import { ActiveTab, ThemeMode, Track } from './types';
import { SAMPLE_TRACKS } from './audio/sampleTracks';
import { WebAudioEngine } from './audio/AudioEngine';
import { Header } from './components/Header';
import { NowPlayingView } from './components/NowPlayingView';
import { EqualizerView } from './components/EqualizerView';
import { SurroundView } from './components/SurroundView';
import { SpeakerMixerView } from './components/SpeakerMixerView';
import { SpatialAudioView } from './components/SpatialAudioView';
import { OutputDeviceView } from './components/OutputDeviceView';
import { LibraryView } from './components/LibraryView';
import { DiagnosticsView } from './components/DiagnosticsView';
import { AndroidProjectInspector } from './components/AndroidProjectInspector';
import { MiniPlayer } from './components/MiniPlayer';
import { exportAndroidStudioZip } from './utils/zipExporter';

export function App() {
  const [tracks, setTracks] = useState<Track[]>(SAMPLE_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('player');
  const [isBitPerfect, setIsBitPerfect] = useState<boolean>(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark-hifi');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const currentTrack = tracks[currentTrackIndex] || null;

  const handleTogglePlay = () => {
    const engine = WebAudioEngine.getInstance();
    if (!isPlaying) {
      if (currentTrack?.url) {
        const audio = new Audio(currentTrack.url);
        audio.play();
        engine.playAudioElement(audio);
      } else {
        engine.startSyntheticPlayback();
      }
      setIsPlaying(true);
    } else {
      engine.stopSyntheticPlayback();
      setIsPlaying(false);
    }
  };

  const handleSelectTrack = (track: Track) => {
    const idx = tracks.findIndex((t) => t.id === track.id);
    if (idx !== -1) {
      setCurrentTrackIndex(idx);
    }
    const engine = WebAudioEngine.getInstance();
    if (track.url) {
      const audio = new Audio(track.url);
      audio.play();
      engine.playAudioElement(audio);
    } else {
      engine.startSyntheticPlayback();
    }
    setIsPlaying(true);
    setActiveTab('player');
  };

  const handlePrevTrack = () => {
    const nextIdx = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    setCurrentTrackIndex(nextIdx);
  };

  const handleNextTrack = () => {
    const nextIdx = (currentTrackIndex + 1) % tracks.length;
    setCurrentTrackIndex(nextIdx);
  };

  const handleImportLocalTrack = (newTrack: Track, audioEl: HTMLAudioElement) => {
    setTracks((prev) => [newTrack, ...prev]);
    setCurrentTrackIndex(0);
    const engine = WebAudioEngine.getInstance();
    audioEl.play();
    engine.playAudioElement(audioEl);
    setIsPlaying(true);
    setActiveTab('player');
  };

  const handleExportZip = async () => {
    try {
      setIsExporting(true);
      const blob = await exportAndroidStudioZip();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'UltimateMusicPlayer-AndroidStudio.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export zip:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleBitPerfectToggle = (val: boolean) => {
    setIsBitPerfect(val);
    WebAudioEngine.getInstance().setBitPerfect(val);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] flex flex-col font-sans selection:bg-[#F2A20C] selection:text-black pb-28 sm:pb-24">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentTrack={currentTrack}
        isBitPerfect={isBitPerfect}
        setIsBitPerfect={handleBitPerfectToggle}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        onExportZip={handleExportZip}
        isExporting={isExporting}
      />

      {/* Main View Container */}
      <main className="flex-1">
        {activeTab === 'player' && (
          <NowPlayingView
            track={currentTrack}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onPrevTrack={handlePrevTrack}
            onNextTrack={handleNextTrack}
            isBitPerfect={isBitPerfect}
            setIsBitPerfect={handleBitPerfectToggle}
            onOpenEQ={() => setActiveTab('equalizer')}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            tracks={tracks}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onSelectTrack={handleSelectTrack}
            onTogglePlay={handleTogglePlay}
            onImportLocalTrack={handleImportLocalTrack}
          />
        )}

        {activeTab === 'equalizer' && <EqualizerView />}

        {activeTab === 'surround' && <SurroundView />}

        {activeTab === 'speaker-mixer' && <SpeakerMixerView />}

        {activeTab === 'spatial' && <SpatialAudioView />}

        {activeTab === 'output' && (
          <OutputDeviceView
            isBitPerfect={isBitPerfect}
            setIsBitPerfect={handleBitPerfectToggle}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticsView
            isBitPerfect={isBitPerfect}
            isPlaying={isPlaying}
          />
        )}

        {activeTab === 'project-code' && (
          <AndroidProjectInspector
            onExportZip={handleExportZip}
            isExporting={isExporting}
          />
        )}
      </main>

      {/* Mini Player Bar when viewing secondary tabs */}
      {currentTrack && activeTab !== 'player' && (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          onExpand={() => setActiveTab('player')}
          isBitPerfect={isBitPerfect}
        />
      )}

      {/* Specialist Hardware Telemetry Footer Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 h-9 bg-black border-t border-white/5 px-4 lg:px-8 flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-white/40 uppercase tracking-[0.15em] select-none backdrop-blur-md">
        <div className="flex items-center gap-3 sm:gap-6 truncate">
          <span className={isBitPerfect ? 'text-[#00FF66] font-bold' : 'text-white/40'}>
            BIT-PERFECT: {isBitPerfect ? 'ON (DIRECT)' : 'OFF'}
          </span>
          <span className="hidden md:inline">DITHERING: TRIANGULAR TPDF</span>
          <span className="hidden lg:inline">RESAMPLER: SINC-INTERPOLATION</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
          <span className="text-white/70">
            PCM: {currentTrack ? `${currentTrack.bitDepth}b/${currentTrack.sampleRate / 1000}kHz` : '24b/96kHz (Native)'}
          </span>
          <span className="text-[#F2A20C] font-bold">SYSTEM VOL: -12.0dB</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
