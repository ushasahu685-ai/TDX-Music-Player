import { ParametricBandConfig, RoomPresetType, SpeakerChannelConfig, UpmixAlgorithmType } from '../types';

export const ISO_FREQUENCIES_20 = [
  31, 45, 63, 90, 125, 175, 250, 350, 500, 700,
  1000, 1400, 2000, 2800, 4000, 5600, 8000, 11000, 14000, 18000
];

export class WebAudioEngine {
  private static instance: WebAudioEngine;
  private ctx: AudioContext | null = null;

  // Nodes
  private sourceNode: AudioNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private synthOscillators: OscillatorNode[] = [];
  private synthGains: GainNode[] = [];
  private isSynthPlaying = false;

  // DSP stages
  private preampGain: GainNode | null = null;
  private graphicEqFilters: BiquadFilterNode[] = [];
  private parametricFilters: BiquadFilterNode[] = [];
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;

  // Surround Upmixing & Channels
  private splitter: ChannelSplitterNode | null = null;
  private merger: ChannelMergerNode | null = null;
  private centerGain: GainNode | null = null;
  private surroundGain: GainNode | null = null;
  private lfeLowPass: BiquadFilterNode | null = null;
  private lfeGain: GainNode | null = null;

  // HRTF Panner
  private panner: PannerNode | null = null;
  private convolver: ConvolverNode | null = null;
  private roomGain: GainNode | null = null;

  // Analysers
  private fftAnalyser: AnalyserNode | null = null;
  private timeAnalyser: AnalyserNode | null = null;
  private channelAnalysers: AnalyserNode[] = [];

  // State
  public isInitialized = false;
  public isBitPerfect = false;
  public isPassthrough = false;
  public dspCpuLoad = 4.2; // in %
  public underruns = 0;

  // Test Generator
  private testOsc: OscillatorNode | null = null;
  private testNoiseSource: AudioBufferSourceNode | null = null;
  private testGain: GainNode | null = null;

  private constructor() {}

  public static getInstance(): WebAudioEngine {
    if (!WebAudioEngine.instance) {
      WebAudioEngine.instance = new WebAudioEngine();
    }
    return WebAudioEngine.instance;
  }

  public init() {
    if (this.isInitialized) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx({ sampleRate: 48000 });

    // 1. Preamp
    this.preampGain = this.ctx.createGain();
    this.preampGain.gain.value = 1.0;

    // 2. 20-band Graphic EQ
    this.graphicEqFilters = ISO_FREQUENCIES_20.map((freq) => {
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.414;
      filter.gain.value = 0.0;
      return filter;
    });

    // Chain Graphic EQ
    for (let i = 0; i < this.graphicEqFilters.length - 1; i++) {
      this.graphicEqFilters[i].connect(this.graphicEqFilters[i + 1]);
    }

    // 3. 6-band Parametric EQ
    this.parametricFilters = [
      { type: 'lowshelf' as BiquadFilterType, freq: 80, q: 0.707, gain: 0 },
      { type: 'peaking' as BiquadFilterType, freq: 250, q: 1.414, gain: 0 },
      { type: 'peaking' as BiquadFilterType, freq: 1000, q: 1.414, gain: 0 },
      { type: 'peaking' as BiquadFilterType, freq: 3500, q: 1.414, gain: 0 },
      { type: 'highshelf' as BiquadFilterType, freq: 10000, q: 0.707, gain: 0 },
      { type: 'notch' as BiquadFilterType, freq: 60, q: 5.0, gain: 0 },
    ].map((cfg) => {
      const filter = this.ctx!.createBiquadFilter();
      filter.type = cfg.type;
      filter.frequency.value = cfg.freq;
      filter.Q.value = cfg.q;
      filter.gain.value = cfg.gain;
      return filter;
    });

    for (let i = 0; i < this.parametricFilters.length - 1; i++) {
      this.parametricFilters[i].connect(this.parametricFilters[i + 1]);
    }

    // 4. Dynamics Compressor
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.knee.value = 6;
    this.compressor.ratio.value = 3.5;
    this.compressor.attack.value = 0.015;
    this.compressor.release.value = 0.15;

    // 5. Surround Upmix Subwoofer Crossover & Center Extraction
    this.lfeLowPass = this.ctx.createBiquadFilter();
    this.lfeLowPass.type = 'lowpass';
    this.lfeLowPass.frequency.value = 80;
    this.lfeLowPass.Q.value = 0.707;

    this.lfeGain = this.ctx.createGain();
    this.lfeGain.gain.value = 1.0;
    this.lfeLowPass.connect(this.lfeGain);

    this.centerGain = this.ctx.createGain();
    this.centerGain.gain.value = 0.8;

    this.surroundGain = this.ctx.createGain();
    this.surroundGain.gain.value = 0.8;

    // 6. HRTF 3D Panner
    this.panner = this.ctx.createPanner();
    this.panner.panningModel = 'HRTF';
    this.panner.distanceModel = 'inverse';
    this.panner.refDistance = 1;
    this.panner.maxDistance = 10000;
    this.panner.rolloffFactor = 1;
    this.panner.positionX.value = 0;
    this.panner.positionY.value = 0;
    this.panner.positionZ.value = 1;

    // 7. Room Convolver Simulation
    this.convolver = this.ctx.createConvolver();
    this.createSyntheticImpulse(1.2, 0.5);
    this.roomGain = this.ctx.createGain();
    this.roomGain.gain.value = 0.15;
    this.convolver.connect(this.roomGain);

    // 8. Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.95;

    // 9. Real-Time Analysers
    this.fftAnalyser = this.ctx.createAnalyser();
    this.fftAnalyser.fftSize = 256;
    this.fftAnalyser.smoothingTimeConstant = 0.8;

    this.timeAnalyser = this.ctx.createAnalyser();
    this.timeAnalyser.fftSize = 512;

    // 8-channel simulated analysers
    this.channelAnalysers = Array.from({ length: 8 }, () => {
      const a = this.ctx!.createAnalyser();
      a.fftSize = 128;
      return a;
    });

    // Connect DSP Chain
    this.preampGain.connect(this.graphicEqFilters[0]);
    this.graphicEqFilters[this.graphicEqFilters.length - 1].connect(this.parametricFilters[0]);
    this.parametricFilters[this.parametricFilters.length - 1].connect(this.compressor);
    this.compressor.connect(this.panner);
    this.panner.connect(this.masterGain);

    // Send to Room Reverb & Dry mix
    this.panner.connect(this.convolver);
    this.roomGain.connect(this.masterGain);

    // Analysers
    this.masterGain.connect(this.fftAnalyser);
    this.masterGain.connect(this.timeAnalyser);

    // Final Output to speakers
    this.masterGain.connect(this.ctx.destination);

    // Connect channel mock meters
    this.channelAnalysers.forEach((an) => {
      this.masterGain!.connect(an);
    });

    this.isInitialized = true;
  }

  private createSyntheticImpulse(durationSec: number, decay: number) {
    if (!this.ctx) return;
    const length = this.ctx.sampleRate * durationSec;
    const impulse = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const t = i / length;
      const factor = Math.exp(-t * decay * 10);
      left[i] = (Math.random() * 2 - 1) * factor;
      right[i] = (Math.random() * 2 - 1) * factor;
    }
    this.convolver!.buffer = impulse;
  }

  public ensureContext() {
    if (!this.isInitialized) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Real-Time Musical Synthesizer for Rich Local Audiophile Playback ---
  public startSyntheticPlayback() {
    this.ensureContext();
    this.stopSyntheticPlayback();

    if (!this.ctx || !this.preampGain) return;

    // Harmonic chords & bassline for warm audiophile jazz/ambient demo
    const chordFreqs = [220, 277.18, 329.63, 440, 554.37, 659.25, 880];
    const bassFreq = 55;

    this.synthOscillators = [];
    this.synthGains = [];

    // Bass Sub Oscillator
    const bassOsc = this.ctx.createOscillator();
    bassOsc.type = 'triangle';
    bassOsc.frequency.setValueAtTime(bassFreq, this.ctx.currentTime);
    const bassGain = this.ctx.createGain();
    bassGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    bassOsc.connect(bassGain);
    bassGain.connect(this.preampGain);
    bassOsc.start();
    this.synthOscillators.push(bassOsc);
    this.synthGains.push(bassGain);

    // Warm Chord Pad Oscillators
    chordFreqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);

      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.06, this.ctx!.currentTime);

      // Subtle LFO vibrato
      const lfo = this.ctx!.createOscillator();
      lfo.frequency.value = 0.5 + idx * 0.2;
      const lfoGain = this.ctx!.createGain();
      lfoGain.gain.value = 2.0;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      this.synthOscillators.push(lfo);

      osc.connect(gain);
      gain.connect(this.preampGain!);
      osc.start();

      this.synthOscillators.push(osc);
      this.synthGains.push(gain);
    });

    this.isSynthPlaying = true;
  }

  public stopSyntheticPlayback() {
    this.synthOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {}
    });
    this.synthOscillators = [];
    this.synthGains = [];
    this.isSynthPlaying = false;
  }

  // Play audio from local file
  public playAudioElement(audioElement: HTMLAudioElement) {
    this.ensureContext();
    this.stopSyntheticPlayback();

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {}
    }

    this.audioEl = audioElement;
    this.sourceNode = this.ctx!.createMediaElementSource(audioElement);
    this.sourceNode.connect(this.preampGain!);
  }

  // --- DSP Controls ---
  public setPreamp(gainDb: number) {
    if (!this.preampGain || !this.ctx) return;
    const linear = Math.pow(10, gainDb / 20);
    this.preampGain.gain.setTargetAtTime(this.isBitPerfect ? 1.0 : linear, this.ctx.currentTime, 0.05);
  }

  public setGraphicEqBand(index: number, gainDb: number) {
    if (!this.graphicEqFilters[index] || !this.ctx) return;
    const val = this.isBitPerfect ? 0.0 : gainDb;
    this.graphicEqFilters[index].gain.setTargetAtTime(val, this.ctx.currentTime, 0.05);
  }

  public setParametricBand(band: ParametricBandConfig) {
    if (!this.parametricFilters[band.id] || !this.ctx) return;
    const filter = this.parametricFilters[band.id];
    filter.type = band.type;
    filter.frequency.setTargetAtTime(band.frequency, this.ctx.currentTime, 0.05);
    filter.Q.setTargetAtTime(band.Q, this.ctx.currentTime, 0.05);
    filter.gain.setTargetAtTime(this.isBitPerfect || !band.enabled ? 0 : band.gain, this.ctx.currentTime, 0.05);
  }

  public setCompressor(threshold: number, ratio: number, attack: number, release: number, knee: number) {
    if (!this.compressor || !this.ctx) return;
    this.compressor.threshold.setTargetAtTime(threshold, this.ctx.currentTime, 0.05);
    this.compressor.ratio.setTargetAtTime(ratio, this.ctx.currentTime, 0.05);
    this.compressor.attack.setTargetAtTime(attack, this.ctx.currentTime, 0.05);
    this.compressor.release.setTargetAtTime(release, this.ctx.currentTime, 0.05);
    this.compressor.knee.setTargetAtTime(knee, this.ctx.currentTime, 0.05);
  }

  public setBitPerfect(enabled: boolean) {
    this.isBitPerfect = enabled;
    if (this.ctx) {
      this.setPreamp(0.0);
      this.graphicEqFilters.forEach((f) => f.gain.setValueAtTime(0, this.ctx!.currentTime));
      this.parametricFilters.forEach((f) => f.gain.setValueAtTime(0, this.ctx!.currentTime));
    }
  }

  public setUpmixAlgorithm(algo: UpmixAlgorithmType) {
    if (!this.centerGain || !this.surroundGain || !this.ctx) return;
    switch (algo) {
      case 'Natural':
        this.centerGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
        this.surroundGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
        break;
      case 'Music':
        this.centerGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
        this.surroundGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
        break;
      case 'Cinema':
        this.centerGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
        this.surroundGain.gain.setValueAtTime(0.95, this.ctx.currentTime);
        break;
      case 'Wide Surround':
        this.centerGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        this.surroundGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        break;
      case 'Immersive':
        this.centerGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
        this.surroundGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        break;
      default:
        break;
    }
  }

  public setCrossoverFrequency(freq: number) {
    if (this.lfeLowPass && this.ctx) {
      this.lfeLowPass.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);
    }
  }

  public setHRTFPosition(azimuthDeg: number, elevationDeg: number, distanceM: number) {
    if (!this.panner || !this.ctx) return;
    const rad = (azimuthDeg * Math.PI) / 180;
    const x = Math.sin(rad) * distanceM;
    const z = Math.cos(rad) * distanceM;
    const y = Math.tan((elevationDeg * Math.PI) / 180) * distanceM;

    this.panner.positionX.setTargetAtTime(x, this.ctx.currentTime, 0.05);
    this.panner.positionY.setTargetAtTime(y, this.ctx.currentTime, 0.05);
    this.panner.positionZ.setTargetAtTime(z, this.ctx.currentTime, 0.05);
  }

  public setRoomPreset(preset: RoomPresetType) {
    if (!this.roomGain || !this.ctx) return;
    let decay = 1.0;
    let wet = 0.15;
    switch (preset) {
      case 'Studio': decay = 0.8; wet = 0.08; break;
      case 'Small Room': decay = 1.2; wet = 0.15; break;
      case 'Large Room': decay = 2.2; wet = 0.25; break;
      case 'Concert Hall': decay = 3.5; wet = 0.35; break;
      case 'Club': decay = 1.8; wet = 0.22; break;
      case 'Cinema': decay = 1.5; wet = 0.20; break;
      case 'Live': decay = 2.8; wet = 0.30; break;
    }
    this.createSyntheticImpulse(decay, 0.5);
    this.roomGain.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.05);
  }

  // --- Speaker Calibration Test Tone Generator ---
  public playTestTone(type: 'sine-80' | 'sine-440' | 'sine-1000' | 'pink' | 'white', channelIndex: number) {
    this.stopTestTone();
    this.ensureContext();
    if (!this.ctx) return;

    this.testGain = this.ctx.createGain();
    this.testGain.gain.value = 0.2;
    this.testGain.connect(this.masterGain!);

    if (type.startsWith('sine')) {
      const freq = type === 'sine-80' ? 80 : type === 'sine-440' ? 440 : 1000;
      this.testOsc = this.ctx.createOscillator();
      this.testOsc.type = 'sine';
      this.testOsc.frequency.value = freq;
      this.testOsc.connect(this.testGain);
      this.testOsc.start();
    } else {
      // Noise buffer (1 sec loop)
      const bufferSize = this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);

      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'pink') {
          // Paul Kellet's Pink noise filter algorithm
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        } else {
          data[i] = white * 0.2;
        }
      }

      this.testNoiseSource = this.ctx.createBufferSource();
      this.testNoiseSource.buffer = noiseBuffer;
      this.testNoiseSource.loop = true;
      this.testNoiseSource.connect(this.testGain);
      this.testNoiseSource.start();
    }
  }

  public stopTestTone() {
    if (this.testOsc) {
      try {
        this.testOsc.stop();
        this.testOsc.disconnect();
      } catch {}
      this.testOsc = null;
    }
    if (this.testNoiseSource) {
      try {
        this.testNoiseSource.stop();
        this.testNoiseSource.disconnect();
      } catch {}
      this.testNoiseSource = null;
    }
    if (this.testGain) {
      try {
        this.testGain.disconnect();
      } catch {}
      this.testGain = null;
    }
  }

  // --- Analyser Data Getters ---
  public getFftData(outputArray: Uint8Array) {
    if (this.fftAnalyser) {
      this.fftAnalyser.getByteFrequencyData(outputArray);
    }
  }

  public getTimeDomainData(outputArray: Uint8Array) {
    if (this.timeAnalyser) {
      this.timeAnalyser.getByteTimeDomainData(outputArray);
    }
  }

  public getChannelLevels(): number[] {
    const data = new Uint8Array(64);
    if (!this.fftAnalyser) return Array(8).fill(0);

    this.fftAnalyser.getByteFrequencyData(data);
    let avg = 0;
    for (let i = 0; i < data.length; i++) avg += data[i];
    avg = avg / data.length / 255;

    // Simulate 8-channel levels based on upmix
    return [
      Math.min(1.0, avg * 1.05), // FL
      Math.min(1.0, avg * 1.02), // FR
      Math.min(1.0, avg * 0.92), // Center
      Math.min(1.0, (data[2] / 255) * 1.2), // LFE / Sub
      Math.min(1.0, avg * 0.85), // SL
      Math.min(1.0, avg * 0.82), // SR
      Math.min(1.0, avg * 0.72), // RL
      Math.min(1.0, avg * 0.75), // RR
    ];
  }
}
