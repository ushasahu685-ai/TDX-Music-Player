# Ultimate Music Player (Android Studio Project)

A professional, audiophile-grade Android Music Player & Real-Time C++20 DSP Audio Engine built with Jetpack Compose, Media3, Oboe/AAudio, Room Database, and NDK.

## Architecture Overview

```
Audio Source (FLAC / WAV / MP3 / DSD / ALAC / AC-3)
      ↓
Decoder / MediaCodec
      ↓
PCM Ring Buffer (Lock-Free)
      ↓
Preamp Gain Stage (-12dB .. +12dB)
      ↓
20-Band Graphic EQ (Peaking Biquads)
      ↓
6-Band Parametric EQ (Shelf / Notch / HighPass / LowPass)
      ↓
Dynamics Compressor (Knee / Ratio / Attack / Release)
      ↓
Stereo Width & Mid/Side Decorrelation
      ↓
Stereo → 7.1 Surround Upmixer (Center Extraction, Ambience & Subwoofer Crossover)
      ↓
8-Channel Speaker Soundstage Mixer (FL, FR, C, LFE, SL, SR, RL, RR)
      ↓
HRTF 3D Binaural Spatializer (Azimuth, Elevation, Distance)
      ↓
Room Simulation Reverb (Schroeder / Freeverb Matrix)
      ↓
Peak Limiter & Soft Clip
      ↓
Oboe / AAudio Low-Latency Stream (Bit-Perfect & Multi-Channel PCM)
```

## Tech Stack
- **Languages**: Kotlin 2.1.0, C++20
- **UI**: Jetpack Compose, Material Design 3, Dark Hi-Fi & AMOLED Black
- **Audio Engine**: Oboe 1.9.3, AAudio, Android NDK 26+
- **Media Pipeline**: AndroidX Media3 / ExoPlayer & MediaSession
- **Database**: AndroidX Room with Coroutines Flow
- **Build System**: Gradle 8.8, CMake 3.22.1

## Building in Android Studio
1. Open Android Studio (Ladybug / Hedgehog or newer).
2. Open the `UltimateMusicPlayer` directory.
3. Sync Gradle and build the `:app` module.
4. Run on an Android device or emulator with API 26+.
