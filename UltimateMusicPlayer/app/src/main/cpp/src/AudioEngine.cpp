#include "AudioEngine.h"
#include <chrono>
#include <cstring>
#include <algorithm>

namespace AudioEngine {

Engine& Engine::getInstance() {
    static Engine sInstance;
    return sInstance;
}

Engine::Engine() {
    mFftMagnitudes.resize(128, 0.0f);
}

Engine::~Engine() {
    shutdown();
}

bool Engine::initialize(int sampleRate, int outputChannels) {
    mSampleRate = sampleRate;
    mChannels = outputChannels;

    // Buffer capacity for ~1 second
    mInputBuffer = std::make_unique<PcmRingBuffer>(sampleRate, 2);

    mGraphicEQ.setSampleRate(static_cast<float>(sampleRate));
    mParametricEQ.setSampleRate(static_cast<float>(sampleRate));
    mCompressor.setSampleRate(static_cast<float>(sampleRate));
    mLimiter.setSampleRate(static_cast<float>(sampleRate));
    mUpmixEngine.setSampleRate(static_cast<float>(sampleRate));
    mUpmixEngine.setOutputChannels(outputChannels);
    mSpeakerMixer.setSampleRate(static_cast<float>(sampleRate));
    mHRTFProcessor.setSampleRate(static_cast<float>(sampleRate));
    mRoomProcessor.setSampleRate(static_cast<float>(sampleRate));

    return true;
}

void Engine::shutdown() {
    if (mInputBuffer) {
        mInputBuffer->reset();
    }
}

void Engine::setBitPerfect(bool bitPerfect) {
    mBitPerfect.store(bitPerfect, std::memory_order_release);
}

void Engine::writePcm(const float* data, size_t frames, int channels) {
    if (!mInputBuffer) return;
    if (channels == 2) {
        mInputBuffer->write(data, frames);
    } else if (channels == 1) {
        // Expand mono to stereo
        std::vector<float> stereo(frames * 2);
        for (size_t i = 0; i < frames; ++i) {
            stereo[i * 2 + 0] = data[i];
            stereo[i * 2 + 1] = data[i];
        }
        mInputBuffer->write(stereo.data(), frames);
    }
}

void Engine::processAudioBlock(float* outputBuffer, size_t frames) {
    auto startTime = std::chrono::high_resolution_clock::now();

    if (!mInputBuffer) {
        std::memset(outputBuffer, 0, frames * mChannels * sizeof(float));
        return;
    }

    std::vector<float> stereoInput(frames * 2, 0.0f);
    size_t readFrames = mInputBuffer->read(stereoInput.data(), frames);

    if (readFrames < frames) {
        mUnderrunCount.fetch_add(1, std::memory_order_relaxed);
    }

    // 1. Bit-Perfect Direct Bypass
    if (mBitPerfect.load(std::memory_order_acquire)) {
        for (size_t i = 0; i < frames; ++i) {
            outputBuffer[i * mChannels + 0] = stereoInput[i * 2 + 0];
            outputBuffer[i * mChannels + 1] = stereoInput[i * 2 + 1];
            for (int ch = 2; ch < mChannels; ++ch) {
                outputBuffer[i * mChannels + ch] = 0.0f;
            }
        }
        return;
    }

    // 2. Preamp Gain
    mPreamp.process(stereoInput.data(), frames, 2);

    // 3. Graphic EQ
    mGraphicEQ.process(stereoInput.data(), frames, 2);

    // 4. Parametric EQ
    mParametricEQ.process(stereoInput.data(), frames, 2);

    // 5. Dynamics Compressor
    mCompressor.process(stereoInput.data(), frames, 2);

    // 6. Stereo Processor (Mid/Side widening)
    mStereoProcessor.process(stereoInput.data(), frames, 2);

    // 7. Surround Upmix & Multichannel Distribution (2.0 -> 5.1 / 7.1)
    std::vector<float> multichannel(frames * mChannels, 0.0f);
    mUpmixEngine.process(stereoInput.data(), multichannel.data(), frames);

    // 8. Speaker Mixer (Per-channel gain, delay, phase inversion)
    mSpeakerMixer.process(multichannel.data(), frames, mChannels);

    // 9. HRTF & Binaural Spatialization (if output is stereo headphone)
    if (mChannels == 2 && mHRTFProcessor.isEnabled()) {
        std::vector<float> hrtfOut(frames * 2, 0.0f);
        mHRTFProcessor.process(multichannel.data(), hrtfOut.data(), frames);
        std::memcpy(multichannel.data(), hrtfOut.data(), frames * 2 * sizeof(float));
    }

    // 10. Room Reverb Simulation
    mRoomProcessor.process(multichannel.data(), frames, mChannels);

    // 11. Brickwall Limiter & Soft Clip
    mLimiter.process(multichannel.data(), frames, mChannels);

    // Copy to final output buffer
    std::memcpy(outputBuffer, multichannel.data(), frames * mChannels * sizeof(float));

    // Metering calculations (Peak, RMS)
    for (int ch = 0; ch < mChannels; ++ch) {
        float peak = 0.0f;
        float sumSq = 0.0f;
        for (size_t i = 0; i < frames; ++i) {
            float s = std::abs(outputBuffer[i * mChannels + ch]);
            peak = std::max(peak, s);
            sumSq += s * s;
        }
        mPeakMeters[ch] = peak;
        mRmsMeters[ch] = std::sqrt(sumSq / frames);
    }

    // Simple Real-Time FFT magnitude estimate for visualizers
    for (size_t b = 0; b < mFftMagnitudes.size(); ++b) {
        size_t sampleIdx = (b * frames) / mFftMagnitudes.size();
        float s = std::abs(outputBuffer[sampleIdx * mChannels + 0]);
        mFftMagnitudes[b] = mFftMagnitudes[b] * 0.85f + s * 0.15f;
    }

    // Compute DSP load %
    auto endTime = std::chrono::high_resolution_clock::now();
    double elapsedUs = std::chrono::duration_cast<std::chrono::microseconds>(endTime - startTime).count();
    double availableUs = (static_cast<double>(frames) / mSampleRate) * 1000000.0;
    float load = static_cast<float>((elapsedUs / availableUs) * 100.0);
    mDspLoadPercent.store(std::min(100.0f, load), std::memory_order_relaxed);
}

void Engine::getRmsLevels(float* outLevels, int channels) {
    int limit = std::min(channels, mChannels);
    for (int i = 0; i < limit; ++i) {
        outLevels[i] = mRmsMeters[i];
    }
}

void Engine::getPeakLevels(float* outLevels, int channels) {
    int limit = std::min(channels, mChannels);
    for (int i = 0; i < limit; ++i) {
        outLevels[i] = mPeakMeters[i];
    }
}

void Engine::getFftData(float* outFft, int bins) {
    int limit = std::min(bins, static_cast<int>(mFftMagnitudes.size()));
    for (int i = 0; i < limit; ++i) {
        outFft[i] = mFftMagnitudes[i];
    }
}

} // namespace AudioEngine
