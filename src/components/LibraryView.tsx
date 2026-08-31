import React, { useRef, useState } from 'react';
import {
  Album,
  FolderOpen,
  Heart,
  Music,
  Play,
  Plus,
  Search,
  Upload,
  User,
  Volume2
} from 'lucide-react';
import { Track } from '../types';

interface LibraryViewProps {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onSelectTrack: (track: Track) => void;
  onTogglePlay: () => void;
  onImportLocalTrack: (track: Track, audioEl: HTMLAudioElement) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  onSelectTrack,
  onTogglePlay,
  onImportLocalTrack
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'lossless' | 'surround' | 'favorites'>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTracks = tracks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.album.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.codec.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (libraryFilter === 'lossless') return t.isLossless;
    if (libraryFilter === 'surround') return t.channels > 2;
    if (libraryFilter === 'favorites') return t.isFavorite;
    return true;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const blobUrl = URL.createObjectURL(file);
    const audio = new Audio(blobUrl);

    audio.onloadedmetadata = () => {
      const ext = file.name.split('.').pop()?.toUpperCase() || 'AUDIO';
      const newTrack: Track = {
        id: `local-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        artist: 'Local Audio File',
        album: 'Local Uploads',
        duration: Math.round(audio.duration || 180),
        url: blobUrl,
        blobUrl: blobUrl,
        codec: ext === 'FLAC' ? 'FLAC' : ext === 'WAV' ? 'PCM WAV' : 'MP3',
        container: ext,
        bitrate: ext === 'FLAC' ? 1411 : 320,
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        channelLayout: 'Stereo 2.0',
        isLossless: ext === 'FLAC' || ext === 'WAV',
        replayGain: 0.0,
      };

      onImportLocalTrack(newTrack, audio);
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
            <Music className="w-5 h-5 text-[#F2A20C]" />
            Audiophile Music Library ({tracks.length} Tracks)
          </h2>
          <p className="text-[10px] text-white/50 font-mono mt-0.5">
            FLAC • DSD • WAV • MP3 • ALAC • Multichannel Surround • MediaStore Scanner
          </p>
        </div>

        {/* Upload & Import Local Audio Button */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="audio/*,.flac,.wav,.mp3,.aac,.ogg,.m4a,.dsf"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#F2A20C] hover:bg-[#FFE08A] text-black text-[10px] font-mono font-bold shadow-[0_0_10px_rgba(242,162,12,0.3)] transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>IMPORT LOCAL AUDIO</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search title, artist, album, FLAC, DSD..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-sm bg-[#0A0A0A] border border-white/10 text-xs font-mono text-white placeholder-white/30 focus:outline-none focus:border-[#F2A20C]"
          />
        </div>

        <div className="flex items-center gap-1 bg-[#0A0A0A] p-1 rounded border border-white/10 w-full sm:w-auto overflow-x-auto text-[10px] font-mono">
          <button
            onClick={() => setLibraryFilter('all')}
            className={`px-3 py-1 rounded-sm font-bold transition-all ${
              libraryFilter === 'all' ? 'bg-[#F2A20C] text-black shadow-sm' : 'text-white/40 hover:text-white'
            }`}
          >
            ALL TRACKS
          </button>
          <button
            onClick={() => setLibraryFilter('lossless')}
            className={`px-3 py-1 rounded-sm font-bold transition-all ${
              libraryFilter === 'lossless' ? 'bg-[#00E5FF] text-black shadow-sm' : 'text-white/40 hover:text-white'
            }`}
          >
            LOSSLESS HI-RES
          </button>
          <button
            onClick={() => setLibraryFilter('surround')}
            className={`px-3 py-1 rounded-sm font-bold transition-all ${
              libraryFilter === 'surround' ? 'bg-[#00FF66] text-black shadow-sm' : 'text-white/40 hover:text-white'
            }`}
          >
            7.1 MULTICHANNEL
          </button>
          <button
            onClick={() => setLibraryFilter('favorites')}
            className={`px-3 py-1 rounded-sm font-bold transition-all ${
              libraryFilter === 'favorites' ? 'bg-rose-500 text-white shadow-sm' : 'text-white/40 hover:text-white'
            }`}
          >
            FAVORITES
          </button>
        </div>
      </div>

      {/* Track List Table */}
      <div className="rounded-xl border border-white/10 bg-[#0A0A0A] overflow-hidden">
        <div className="divide-y divide-white/5">
          {filteredTracks.map((t, idx) => {
            const isCurrent = currentTrack?.id === t.id;
            return (
              <div
                key={t.id}
                onClick={() => onSelectTrack(t)}
                className={`p-3.5 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors cursor-pointer ${
                  isCurrent ? 'bg-[#F2A20C]/10 border-l-2 border-l-[#F2A20C]' : ''
                }`}
              >
                {/* Index / Playing Indicator */}
                <div className="flex items-center gap-3 w-8">
                  {isCurrent && isPlaying ? (
                    <div className="flex items-end gap-0.5 h-3.5 w-3.5">
                      <span className="w-0.5 bg-[#F2A20C] h-2.5 animate-pulse" />
                      <span className="w-0.5 bg-[#F2A20C] h-3.5 animate-pulse delay-75" />
                      <span className="w-0.5 bg-[#F2A20C] h-1.5 animate-pulse delay-150" />
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-white/30">{idx + 1}</span>
                  )}
                </div>

                {/* Track Artwork / Icon */}
                <div className="w-9 h-9 rounded-sm bg-[#111111] overflow-hidden flex-shrink-0 flex items-center justify-center border border-white/10">
                  {t.coverArt ? (
                    <img src={t.coverArt} alt={t.title} className="w-full h-full object-cover" />
                  ) : (
                    <Music className="w-4 h-4 text-[#F2A20C]" />
                  )}
                </div>

                {/* Track Title & Artist */}
                <div className="flex-1 min-w-0">
                  <h4 className={`text-xs font-bold font-mono truncate uppercase ${isCurrent ? 'text-[#F2A20C]' : 'text-white'}`}>
                    {t.title}
                  </h4>
                  <p className="text-[10px] text-white/40 font-mono truncate">
                    {t.artist} • <span className="text-white/20">{t.album}</span>
                  </p>
                </div>

                {/* Audiophile Codec & Rate Badges */}
                <div className="hidden sm:flex items-center gap-1.5 text-[9px] font-mono">
                  <span className="px-1.5 py-0.5 rounded-sm bg-[#111111] text-[#F2A20C] border border-[#F2A20C]/30 font-bold">
                    {t.codec}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-sm bg-[#111111] text-[#00E5FF] border border-white/10">
                    {t.bitDepth}B / {t.sampleRate / 1000}kHz
                  </span>
                  <span className="px-1.5 py-0.5 rounded-sm bg-[#111111] text-[#00FF66] border border-white/10">
                    {t.channelLayout}
                  </span>
                </div>

                {/* Duration */}
                <span className="text-[10px] font-mono text-white/40">
                  {Math.floor(t.duration / 60)}:{(t.duration % 60).toString().padStart(2, '0')}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
