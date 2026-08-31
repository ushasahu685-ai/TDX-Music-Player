export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArtist?: string;
  genre?: string;
  year?: number;
  trackNumber?: number;
  duration: number; // in seconds
  url?: string;
  blobUrl?: string;
  coverArt?: string;
  codec: string;
  container: string;
  bitrate: number; // kbps
  sampleRate: number; // Hz (e.g. 96000)
  bitDepth: number; // e.g. 24
  channels: number; // e.g. 2, 6, 8
  channelLayout: string;
  isLossless: boolean;
  replayGain?: number;
  peakLevel?: number;
  isFavorite?: boolean;
}

export type UpmixAlgorithmType =
  | 'Natural'
  | 'Music'
  | 'Cinema'
  | 'Matrix Surround'
  | 'Wide Surround'
  | 'Immersive'
  | 'Custom';

export type RoomPresetType =
  | 'Studio'
  | 'Cinema'
  | 'Concert Hall'
  | 'Club'
  | 'Small Room'
  | 'Large Room'
  | 'Live';

export interface ParametricBandConfig {
  id: number;
  type: BiquadFilterType;
  frequency: number;
  gain: number;
  Q: number;
  enabled: boolean;
}

export interface SpeakerChannelConfig {
  id: string;
  name: string;
  label: string;
  gain: number; // in dB (-24 to +12)
  delayMs: number; // in ms
  phaseInvert: boolean;
  mute: boolean;
  solo: boolean;
  x: number; // -1 to 1 (left to right)
  y: number; // -1 to 1 (back to front)
}

export type ActiveTab =
  | 'player'
  | 'library'
  | 'equalizer'
  | 'surround'
  | 'speaker-mixer'
  | 'spatial'
  | 'matrix'
  | 'output'
  | 'diagnostics'
  | 'project-code';

export type ThemeMode = 'dark-hifi' | 'amoled' | 'cyan-studio' | 'rose-gold' | 'light-studio';
