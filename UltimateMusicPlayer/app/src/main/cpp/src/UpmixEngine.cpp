#include "AudioEngine.h"
#include <cmath>
#include <algorithm>

namespace AudioEngine {

BassManager::BassManager() {
    setCrossoverFrequency(80.0f);
}

void BassManager::setCrossoverFrequency(float frequency) {
    mCrossoverFreq = frequency;
    mLowPassFilterLfe.configure(Biquad::Type::LowPass, frequency, mSampleRate, 0.707f);
    mHighPassFilterFrontL.configure(Biquad::Type::HighPass, frequency, mSampleRate, 0.707f);
    mHighPassFilterFrontR.configure(Biquad::Type::HighPass, frequency, mSampleRate, 0.707f);
}

void BassManager::setLfeGainDb(float gainDb) {
    mLfeGainDb = gainDb;
}

void BassManager::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    setCrossoverFrequency(mCrossoverFreq);
}

void BassManager::process(float* inBuffer, float* outMultichannelBuffer, size_t frames, int inChannels, int outChannels) {
    if (!mEnabled || outChannels < 4) return;
    float lfeGain = std::pow(10.0f, mLfeGainDb / 20.0f);

    // Channel Layout: [0] FL, [1] FR, [2] C, [3] LFE, [4] SL, [5] SR, [6] RL, [7] RR
    for (size_t i = 0; i < frames; ++i) {
        float l = inBuffer[i * inChannels + 0];
        float r = inBuffer[i * inChannels + (inChannels > 1 ? 1 : 0)];

        float subMono = 0.5f * (l + r);
        float lfeFiltered = mLowPassFilterLfe.process(subMono) * lfeGain;

        outMultichannelBuffer[i * outChannels + 3] += lfeFiltered;

        // High pass front channels to prevent bass distortion in satellites
        outMultichannelBuffer[i * outChannels + 0] = mHighPassFilterFrontL.process(outMultichannelBuffer[i * outChannels + 0]);
        outMultichannelBuffer[i * outChannels + 1] = mHighPassFilterFrontR.process(outMultichannelBuffer[i * outChannels + 1]);
    }
}

void BassManager::reset() {
    mLowPassFilterLfe.reset();
    mHighPassFilterFrontL.reset();
    mHighPassFilterFrontR.reset();
}

// Center Extractor Implementation
CenterExtractor::CenterExtractor() = default;

void CenterExtractor::setAmount(float amount) {
    mAmount = std::clamp(amount, 0.0f, 1.0f);
}

void CenterExtractor::setWidth(float width) {
    mWidth = std::clamp(width, 0.0f, 2.0f);
}

void CenterExtractor::setGainDb(float gainDb) {
    mGainDb = gainDb;
}

void CenterExtractor::process(const float* leftIn, const float* rightIn, float* centerOut, float* leftOut, float* rightOut, size_t frames) {
    float gainLinear = std::pow(10.0f, mGainDb / 20.0f);

    for (size_t i = 0; i < frames; ++i) {
        float l = leftIn[i];
        float r = rightIn[i];

        // Mid signal is correlated center information
        float mid = 0.5f * (l + r);
        // Side signal is spatial information
        float side = 0.5f * (l - r);

        float centerSignal = mid * mAmount * gainLinear;
        centerOut[i] = centerSignal;

        // Subtract center from left/right to prevent phantom center buildup
        leftOut[i] = (mid * (1.0f - 0.5f * mAmount) + side * mWidth);
        rightOut[i] = (mid * (1.0f - 0.5f * mAmount) - side * mWidth);
    }
}

// Surround Extractor Implementation
SurroundExtractor::SurroundExtractor() {
    mDelayBufferL.resize(4800, 0.0f);
    mDelayBufferR.resize(4800, 0.0f);
}

void SurroundExtractor::setSurroundLevel(float level) {
    mLevel = level;
}

void SurroundExtractor::setAmbience(float ambience) {
    mAmbience = ambience;
}

void SurroundExtractor::setRearDelayMs(float delayMs) {
    mDelayMs = delayMs;
}

void SurroundExtractor::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    size_t maxDelayFrames = static_cast<size_t>(sampleRate * 0.1f);
    mDelayBufferL.assign(maxDelayFrames, 0.0f);
    mDelayBufferR.assign(maxDelayFrames, 0.0f);
    mDelayIndex = 0;
}

void SurroundExtractor::process(const float* leftIn, const float* rightIn, float* surrLeftOut, float* surrRightOut, size_t frames) {
    size_t delayFrames = static_cast<size_t>((mDelayMs / 1000.0f) * mSampleRate);
    if (delayFrames >= mDelayBufferL.size()) delayFrames = mDelayBufferL.size() - 1;

    for (size_t i = 0; i < frames; ++i) {
        float l = leftIn[i];
        float r = rightIn[i];

        // Surround difference channel (L - R) with phase decorrelation
        float diff = (l - r) * 0.7071f * mLevel;

        // Store into delay ring buffer
        mDelayBufferL[mDelayIndex] = diff;
        mDelayBufferR[mDelayIndex] = -diff; // Inverted phase for right surround

        size_t readIndex = (mDelayIndex + mDelayBufferL.size() - delayFrames) % mDelayBufferL.size();
        surrLeftOut[i] = mDelayBufferL[readIndex] * mAmbience;
        surrRightOut[i] = mDelayBufferR[readIndex] * mAmbience;

        mDelayIndex = (mDelayIndex + 1) % mDelayBufferL.size();
    }
}

void SurroundExtractor::reset() {
    std::fill(mDelayBufferL.begin(), mDelayBufferL.end(), 0.0f);
    std::fill(mDelayBufferR.begin(), mDelayBufferR.end(), 0.0f);
    mDelayIndex = 0;
}

// Upmix Engine Implementation
UpmixEngine::UpmixEngine() = default;

void UpmixEngine::setAlgorithm(UpmixAlgorithm algo) {
    mAlgorithm = algo;
    switch (algo) {
        case UpmixAlgorithm::Natural:
            mCenterExtractor.setAmount(0.5f);
            mSurroundExtractor.setSurroundLevel(0.6f);
            mSurroundExtractor.setAmbience(0.4f);
            break;
        case UpmixAlgorithm::Music:
            mCenterExtractor.setAmount(0.6f);
            mSurroundExtractor.setSurroundLevel(0.7f);
            mSurroundExtractor.setAmbience(0.5f);
            break;
        case UpmixAlgorithm::Cinema:
            mCenterExtractor.setAmount(0.85f);
            mSurroundExtractor.setSurroundLevel(0.9f);
            mSurroundExtractor.setAmbience(0.75f);
            break;
        case UpmixAlgorithm::MatrixSurround:
            mCenterExtractor.setAmount(0.7071f);
            mSurroundExtractor.setSurroundLevel(0.7071f);
            mSurroundExtractor.setAmbience(0.6f);
            break;
        case UpmixAlgorithm::WideSurround:
            mCenterExtractor.setAmount(0.4f);
            mSurroundExtractor.setSurroundLevel(1.0f);
            mSurroundExtractor.setAmbience(0.9f);
            break;
        case UpmixAlgorithm::Immersive:
            mCenterExtractor.setAmount(0.8f);
            mSurroundExtractor.setSurroundLevel(1.0f);
            mSurroundExtractor.setAmbience(0.85f);
            break;
        case UpmixAlgorithm::Custom:
            break;
    }
}

void UpmixEngine::setOutputChannels(int channels) {
    mOutChannels = channels;
}

void UpmixEngine::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    mSurroundExtractor.setSampleRate(sampleRate);
    mBassManager.setSampleRate(sampleRate);
}

void UpmixEngine::process(const float* stereoIn, float* multichannelOut, size_t frames) {
    if (!mEnabled || mOutChannels <= 2) {
        // Pass through stereo directly
        for (size_t i = 0; i < frames; ++i) {
            multichannelOut[i * mOutChannels + 0] = stereoIn[i * 2 + 0];
            multichannelOut[i * mOutChannels + 1] = stereoIn[i * 2 + 1];
            for (int ch = 2; ch < mOutChannels; ++ch) {
                multichannelOut[i * mOutChannels + ch] = 0.0f;
            }
        }
        return;
    }

    std::vector<float> leftIn(frames), rightIn(frames);
    std::vector<float> center(frames), leftOut(frames), rightOut(frames);
    std::vector<float> surrL(frames), surrR(frames);

    for (size_t i = 0; i < frames; ++i) {
        leftIn[i] = stereoIn[i * 2 + 0];
        rightIn[i] = stereoIn[i * 2 + 1];
    }

    mCenterExtractor.process(leftIn.data(), rightIn.data(), center.data(), leftOut.data(), rightOut.data(), frames);
    mSurroundExtractor.process(leftIn.data(), rightIn.data(), surrL.data(), surrR.data(), frames);

    // Map to Output Channels:
    // [0] FL, [1] FR, [2] Center, [3] LFE/Sub, [4] Surr L, [5] Surr R, [6] Rear L, [7] Rear R
    for (size_t i = 0; i < frames; ++i) {
        multichannelOut[i * mOutChannels + 0] = leftOut[i];
        multichannelOut[i * mOutChannels + 1] = rightOut[i];

        if (mOutChannels >= 3) multichannelOut[i * mOutChannels + 2] = center[i];
        if (mOutChannels >= 4) multichannelOut[i * mOutChannels + 3] = 0.0f; // BassManager will populate LFE
        if (mOutChannels >= 6) {
            multichannelOut[i * mOutChannels + 4] = surrL[i];
            multichannelOut[i * mOutChannels + 5] = surrR[i];
        }
        if (mOutChannels >= 8) {
            multichannelOut[i * mOutChannels + 6] = surrL[i] * 0.8f;
            multichannelOut[i * mOutChannels + 7] = surrR[i] * 0.8f;
        }
    }

    // Apply Bass Management & Crossover to populate LFE
    mBassManager.process(const_cast<float*>(stereoIn), multichannelOut, frames, 2, mOutChannels);
}

void UpmixEngine::reset() {
    mSurroundExtractor.reset();
    mBassManager.reset();
}

} // namespace AudioEngine
