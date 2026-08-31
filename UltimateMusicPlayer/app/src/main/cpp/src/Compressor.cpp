#include "AudioEngine.h"
#include <cmath>
#include <algorithm>

namespace AudioEngine {

Compressor::Compressor() {
    setParameters(-12.0f, 4.0f, 20.0f, 200.0f, 6.0f, 0.0f);
}

void Compressor::setParameters(float thresholdDb, float ratio, float attackMs, float releaseMs, float kneeDb, float makeupGainDb) {
    mThresholdDb = thresholdDb;
    mRatio = std::max(1.0f, ratio);
    mAttackTimeMs = attackMs;
    mReleaseTimeMs = releaseMs;
    mKneeDb = kneeDb;
    mMakeupGainDb = makeupGainDb;

    mAttackCoeff = std::exp(-1.0f / (0.001f * mAttackTimeMs * mSampleRate));
    mReleaseCoeff = std::exp(-1.0f / (0.001f * mReleaseTimeMs * mSampleRate));
}

void Compressor::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    setParameters(mThresholdDb, mRatio, mAttackTimeMs, mReleaseTimeMs, mKneeDb, mMakeupGainDb);
}

void Compressor::process(float* buffer, size_t frames, int channels) {
    if (!mEnabled) return;
    float makeupLinear = std::pow(10.0f, mMakeupGainDb / 20.0f);

    for (size_t i = 0; i < frames; ++i) {
        float maxSample = 0.0f;
        for (int ch = 0; ch < channels; ++ch) {
            maxSample = std::max(maxSample, std::abs(buffer[i * channels + ch]));
        }

        // Peak detector
        float target = maxSample;
        if (target > mEnvelope) {
            mEnvelope = mAttackCoeff * mEnvelope + (1.0f - mAttackCoeff) * target;
        } else {
            mEnvelope = mReleaseCoeff * mEnvelope + (1.0f - mReleaseCoeff) * target;
        }

        float envDb = 20.0f * std::log10(std::max(mEnvelope, 1e-6f));
        float gainReductionDb = 0.0f;

        // Knee computation
        if (envDb > mThresholdDb + mKneeDb / 2.0f) {
            gainReductionDb = (mThresholdDb - envDb) * (1.0f - 1.0f / mRatio);
        } else if (envDb > mThresholdDb - mKneeDb / 2.0f) {
            float delta = envDb - mThresholdDb + mKneeDb / 2.0f;
            gainReductionDb = -(1.0f - 1.0f / mRatio) * (delta * delta) / (2.0f * mKneeDb);
        }

        float gainLinear = std::pow(10.0f, gainReductionDb / 20.0f) * makeupLinear;
        for (int ch = 0; ch < channels; ++ch) {
            buffer[i * channels + ch] *= gainLinear;
        }
    }
}

void Compressor::reset() {
    mEnvelope = 0.0f;
}

// Limiter Implementation
Limiter::Limiter() {
    setThresholdDb(-0.5f);
}

void Limiter::setThresholdDb(float thresholdDb) {
    mThresholdLinear = std::pow(10.0f, thresholdDb / 20.0f);
}

void Limiter::setReleaseMs(float releaseMs) {
    mReleaseMs = releaseMs;
}

void Limiter::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
}

void Limiter::process(float* buffer, size_t frames, int channels) {
    if (!mEnabled) return;
    float releaseCoeff = std::exp(-1.0f / (0.001f * mReleaseMs * mSampleRate));

    for (size_t i = 0; i < frames; ++i) {
        float peak = 0.0f;
        for (int ch = 0; ch < channels; ++ch) {
            peak = std::max(peak, std::abs(buffer[i * channels + ch]));
        }

        float targetGain = 1.0f;
        if (peak > mThresholdLinear) {
            targetGain = mThresholdLinear / peak;
        }

        if (targetGain < mGain) {
            mGain = targetGain; // Instant attack
        } else {
            mGain = releaseCoeff * mGain + (1.0f - releaseCoeff) * targetGain;
        }

        for (int ch = 0; ch < channels; ++ch) {
            float sample = buffer[i * channels + ch] * mGain;
            // Soft clipping safety
            if (sample > 1.0f) sample = 1.0f - std::exp(-sample);
            else if (sample < -1.0f) sample = -1.0f + std::exp(sample);
            buffer[i * channels + ch] = sample;
        }
    }
}

void Limiter::reset() {
    mGain = 1.0f;
}

} // namespace AudioEngine
