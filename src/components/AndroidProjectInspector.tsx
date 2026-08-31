import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode,
  Folder,
  FolderOpen,
  Sparkles,
  Terminal
} from 'lucide-react';

interface AndroidProjectInspectorProps {
  onExportZip: () => void;
  isExporting: boolean;
}

export const AndroidProjectInspector: React.FC<AndroidProjectInspectorProps> = ({
  onExportZip,
  isExporting
}) => {
  const [selectedFile, setSelectedFile] = useState<string>('AudioEngine.cpp');
  const [copied, setCopied] = useState<boolean>(false);

  const fileTree = [
    {
      folder: 'app/src/main/cpp/include',
      files: ['AudioEngine.h', 'PcmBuffer.h', 'DspModules.h'],
    },
    {
      folder: 'app/src/main/cpp/src',
      files: [
        'AudioEngine.cpp',
        'GraphicEQ.cpp',
        'ParametricEQ.cpp',
        'Compressor.cpp',
        'UpmixEngine.cpp',
        'SpeakerMixer.cpp',
        'HRTFProcessor.cpp',
        'JniBridge.cpp',
      ],
    },
    {
      folder: 'app/src/main/kotlin/com/example/ultimatemusicplayer',
      files: [
        'MainActivity.kt',
        'UltimateMusicPlayerApp.kt',
        'engine/NativeAudioEngine.kt',
        'service/PlaybackService.kt',
        'data/db/AppDatabase.kt',
        'data/model/Entities.kt',
        'data/scanner/MediaStoreScanner.kt',
        'ui/screens/MainAppScreen.kt',
        'ui/viewmodel/PlayerViewModel.kt',
      ],
    },
    {
      folder: 'Build & Project Root',
      files: ['CMakeLists.txt', 'app/build.gradle.kts', 'AndroidManifest.xml', 'settings.gradle.kts'],
    },
  ];

  const codeSnippets: Record<string, string> = {
    'AudioEngine.cpp': `// Real-Time C++20 Audio Processing Engine
#include "AudioEngine.h"
#include <cmath>

namespace UltimateAudio {

bool AudioEngine::init(int32_t sampleRate, int32_t channels) {
    mSampleRate = sampleRate;
    mChannels = channels;
    mRingBuffer.init(96000 * 8 * sizeof(float)); // 1s buffer
    
    // Initialize DSP Modules
    mPreamp.init(sampleRate);
    mGraphicEQ.init(sampleRate);
    mParametricEQ.init(sampleRate);
    mCompressor.init(sampleRate);
    mUpmixEngine.init(sampleRate);
    mSpeakerMixer.init(sampleRate);
    mHrtf.init(sampleRate);
    mLimiter.init(sampleRate);
    
    return true;
}

void AudioEngine::processAudio(float* outputBuffer, int32_t numFrames) {
    // 1. Read PCM from lock-free ringbuffer
    mRingBuffer.read(outputBuffer, numFrames * mChannels);

    // 2. Direct bit-perfect bypass
    if (mBitPerfect) {
        return; 
    }

    // 3. Preamp Gain Stage
    mPreamp.process(outputBuffer, numFrames, mChannels);

    // 4. 20-Band Graphic EQ Biquads
    mGraphicEQ.process(outputBuffer, numFrames, mChannels);

    // 5. 6-Band Parametric EQ
    mParametricEQ.process(outputBuffer, numFrames, mChannels);

    // 6. Dynamics Compressor
    mCompressor.process(outputBuffer, numFrames, mChannels);

    // 7. Stereo to 7.1 Surround Upmixer Matrix
    mUpmixEngine.process(outputBuffer, numFrames);

    // 8. 8-Channel Speaker Soundstage & Delay Mixer
    mSpeakerMixer.process(outputBuffer, numFrames);

    // 9. 0dBFS True Peak Limiter / Soft-Clip Guard
    mLimiter.process(outputBuffer, numFrames * mChannels);
}

} // namespace UltimateAudio`,

    'UpmixEngine.cpp': `// Stereo to 7.1 Matrix Upmixer & Center Decorrelator
#include "DspModules.h"
#include <cmath>

namespace UltimateAudio {

void UpmixEngine::process(float* buffer, int32_t numFrames) {
    // buffer contains interleaved [FL, FR, C, LFE, SL, SR, RL, RR]
    for (int32_t i = 0; i < numFrames; ++i) {
        float L = buffer[i * 8 + 0];
        float R = buffer[i * 8 + 1];

        // 1. Center Channel Extraction (Summed mono with dialogue weight)
        float C = (L + R) * 0.5f * mCenterGain;

        // 2. Ambience / Surround Extraction (Phase Difference)
        float S_diff = (L - R) * 0.5f * mSurroundGain;
        float SL = S_diff;
        float SR = -S_diff; // 180 deg out-of-phase for diffuse soundstage

        // 3. Subwoofer (LFE) Crossover Low-Pass Filter (Linkwitz-Riley)
        float LFE = mLfeFilter.process((L + R) * 0.5f);

        // 4. Rear Channels with Decorrelation Delay
        float RL = mRearDelayL.process(SL);
        float RR = mRearDelayR.process(SR);

        // Assign interleaved output
        buffer[i * 8 + 0] = L - (C * 0.3f); // Front Left
        buffer[i * 8 + 1] = R - (C * 0.3f); // Front Right
        buffer[i * 8 + 2] = C;              // Center
        buffer[i * 8 + 3] = LFE;            // Subwoofer
        buffer[i * 8 + 4] = SL;             // Surround Left
        buffer[i * 8 + 5] = SR;             // Surround Right
        buffer[i * 8 + 6] = RL;             // Rear Left
        buffer[i * 8 + 7] = RR;             // Rear Right
    }
}

}`,

    'NativeAudioEngine.kt': `package com.example.ultimatemusicplayer.engine

class NativeAudioEngine {
    companion object {
        init {
            System.loadLibrary("ultimate_audio_engine")
        }
        val instance: NativeAudioEngine by lazy { NativeAudioEngine() }
    }

    fun initialize(sampleRate: Int = 96000, channels: Int = 8): Boolean {
        return nativeInit(sampleRate, channels)
    }

    fun setGraphicEqBand(band: Int, gainDb: Float) = nativeSetGraphicEqBand(band, gainDb)
    fun setPreamp(gainDb: Float) = nativeSetPreamp(gainDb)
    fun setUpmixAlgorithm(algoIndex: Int) = nativeSetUpmixAlgorithm(algoIndex)
    fun setBitPerfect(enabled: Boolean) = nativeSetBitPerfect(enabled)

    private external fun nativeInit(sampleRate: Int, channels: Int): Boolean
    private external fun nativeSetGraphicEqBand(band: Int, gainDb: Float)
    private external fun nativeSetPreamp(gainDb: Float)
    private external fun nativeSetUpmixAlgorithm(algoIndex: Int)
    private external fun nativeSetBitPerfect(bitPerfect: Boolean)
}`,

    'PlaybackService.kt': `package com.example.ultimatemusicplayer.service

import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import androidx.media3.exoplayer.ExoPlayer

class PlaybackService : MediaSessionService() {
    private var mediaSession: MediaSession? = null
    private lateinit var player: ExoPlayer

    override fun onCreate() {
        super.onCreate()
        player = ExoPlayer.Builder(this).build()
        mediaSession = MediaSession.Builder(this, player).build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? {
        return mediaSession
    }
}`,

    'MainActivity.kt': `package com.example.ultimatemusicplayer

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.example.ultimatemusicplayer.ui.screens.MainAppScreen
import com.example.ultimatemusicplayer.ui.theme.UltimateMusicPlayerTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            UltimateMusicPlayerTheme {
                MainAppScreen()
            }
        }
    }
}`,

    'CMakeLists.txt': `cmake_minimum_required(VERSION 3.22.1)
project("ultimate_audio_engine")

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(oboe REQUIRED CONFIG)

include_directories(include)

file(GLOB SOURCE_FILES "src/*.cpp")

add_library(ultimate_audio_engine SHARED \${SOURCE_FILES})

target_link_libraries(
    ultimate_audio_engine
    PRIVATE
    oboe::oboe
    android
    log
    OpenSLES
    m
)`,
  };

  const currentCode =
    codeSnippets[selectedFile] ||
    `// ${selectedFile}\n// Source file generated for Android Studio project.\n// Included in the downloadable ZIP bundle.`;

  const copyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5 select-none">
      {/* Header & Download Project */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-tight">
            <Code2 className="w-5 h-5 text-[#00E5FF]" />
            Android Studio Project & C++20 DSP Source Inspector
          </h2>
          <p className="text-[10px] text-white/50 font-mono mt-0.5">
            Production-ready native Kotlin Jetpack Compose & NDK C++20 code structure
          </p>
        </div>

        {/* 1-Click ZIP Download */}
        <button
          onClick={onExportZip}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 rounded-sm bg-[#00E5FF] hover:bg-[#80F0FF] text-black text-[10px] font-mono font-bold shadow-[0_0_12px_rgba(0,229,255,0.3)] transition-all cursor-pointer disabled:opacity-50 uppercase"
        >
          <Download className={`w-3.5 h-3.5 ${isExporting ? 'animate-bounce' : ''}`} />
          <span>{isExporting ? 'GENERATING ZIP...' : 'DOWNLOAD ANDROID STUDIO PROJECT (.ZIP)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Project File Explorer */}
        <div className="lg:col-span-4 p-4 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
          <div className="text-[10px] font-bold font-mono text-white/40 uppercase tracking-wider flex items-center gap-2">
            <FolderOpen className="w-3.5 h-3.5 text-[#F2A20C]" />
            Project File Tree
          </div>

          <div className="space-y-4">
            {fileTree.map((group) => (
              <div key={group.folder} className="space-y-1">
                <div className="text-[10px] font-mono text-white/50 font-bold truncate">
                  📁 {group.folder}
                </div>
                <div className="pl-3 space-y-0.5">
                  {group.files.map((file) => {
                    const isSelected = selectedFile === file;
                    return (
                      <div
                        key={file}
                        onClick={() => setSelectedFile(file)}
                        className={`px-2 py-1 rounded-sm text-[11px] font-mono flex items-center gap-2 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#00E5FF]/10 text-[#00E5FF] font-bold border border-[#00E5FF]/40'
                            : 'text-white/40 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <FileCode className="w-3 h-3" />
                        <span className="truncate">{file}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Code Viewer */}
        <div className="lg:col-span-8 p-4 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#00E5FF] font-bold">
              <Terminal className="w-4 h-4" />
              <span>{selectedFile}</span>
            </div>

            <button
              onClick={copyCode}
              className="flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#111111] hover:bg-white/10 text-white/60 hover:text-white text-[10px] font-mono transition-colors border border-white/10"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#00FF66]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIED' : 'COPY CODE'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-lg bg-black text-white/80 font-mono text-xs overflow-x-auto leading-relaxed max-h-[500px] border border-white/5">
            <code>{currentCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
