#include "AudioEngine.h"
#include <cmath>
#include <algorithm>

namespace AudioEngine {

HRTFProcessor::HRTFProcessor() {
    mDelayL.resize(480, 0.0f);
    mDelayR.resize(480, 0.0f);
}

void HRTFProcessor::setAzimuth(float degrees) {
    mAzimuth = degrees;
}

void HRTFProcessor::setElevation(float degrees) {
    mElevation = degrees;
}

void HRTFProcessor::setDistance(float meters) {
    mDistance = std::max(0.1f, meters);
}

void HRTFProcessor::setRoomSize(float size) {
    mRoomSize = size;
}

void HRTFProcessor::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    mDelayL.assign(static_cast<size_t>(sampleRate * 0.01f), 0.0f);
    mDelayR.assign(static_cast<size_t>(sampleRate * 0.01f), 0.0f);
    mIndexL = 0;
    mIndexR = 0;
}

void HRTFProcessor::process(const float* inputStereo, float* outputBinaural, size_t frames) {
    if (!mEnabled) {
        for (size_t i = 0; i < frames; ++i) {
            outputBinaural[i * 2 + 0] = inputStereo[i * 2 + 0];
            outputBinaural[i * 2 + 1] = inputStereo[i * 2 + 1];
        }
        return;
    }

    // Convert azimuth to radians (-PI to PI)
    float rad = mAzimuth * PI / 180.0f;
    float headRadius = 0.0875f; // ~8.75 cm
    float speedOfSound = 343.0f; // m/s

    // Woodworth formula for Interaural Time Difference (ITD)
    float itdSec = (headRadius / speedOfSound) * (std::sin(std::abs(rad)) + std::abs(rad));
    size_t delaySamples = static_cast<size_t>(itdSec * mSampleRate);

    // Interaural Level Difference (ILD)
    float ildGainFar = std::cos(rad * 0.5f);
    float ildGainNear = 1.0f;
    float distanceAttenuation = 1.0f / (1.0f + 0.2f * mDistance);

    for (size_t i = 0; i < frames; ++i) {
        float mono = 0.5f * (inputStereo[i * 2 + 0] + inputStereo[i * 2 + 1]) * distanceAttenuation;

        // Route to near and far ear based on azimuth sign
        if (rad >= 0.0f) { // Sound is to the right
            outputBinaural[i * 2 + 1] = mono * ildGainNear; // Right ear (near)

            mDelayL[mIndexL] = mono * ildGainFar; // Left ear (far, delayed)
            size_t readIdx = (mIndexL + mDelayL.size() - delaySamples) % mDelayL.size();
            outputBinaural[i * 2 + 0] = mDelayL[readIdx];
            mIndexL = (mIndexL + 1) % mDelayL.size();
        } else { // Sound is to the left
            outputBinaural[i * 2 + 0] = mono * ildGainNear; // Left ear (near)

            mDelayR[mIndexR] = mono * ildGainFar; // Right ear (far, delayed)
            size_t readIdx = (mIndexR + mDelayR.size() - delaySamples) % mDelayR.size();
            outputBinaural[i * 2 + 1] = mDelayR[readIdx];
            mIndexR = (mIndexR + 1) % mDelayR.size();
        }
    }
}

void HRTFProcessor::reset() {
    std::fill(mDelayL.begin(), mDelayL.end(), 0.0f);
    std::fill(mDelayR.begin(), mDelayR.end(), 0.0f);
    mIndexL = 0;
    mIndexR = 0;
}

// Room Simulation (Schroeder / Freeverb algorithmic reverb)
RoomProcessor::RoomProcessor() {
    mCombBuffers.resize(4);
    mCombIndices.resize(4, 0);
    setSampleRate(48000.0f);
}

void RoomProcessor::setPreset(RoomPreset preset) {
    mPreset = preset;
    switch (preset) {
        case RoomPreset::Studio: setReverbTime(0.8f); setDamping(0.7f); break;
        case RoomPreset::SmallRoom: setReverbTime(1.2f); setDamping(0.6f); break;
        case RoomPreset::LargeRoom: setReverbTime(2.2f); setDamping(0.4f); break;
        case RoomPreset::ConcertHall: setReverbTime(3.5f); setDamping(0.3f); break;
        case RoomPreset::Club: setReverbTime(1.8f); setDamping(0.5f); break;
        case RoomPreset::Cinema: setReverbTime(1.5f); setDamping(0.6f); break;
        case RoomPreset::Live: setReverbTime(2.8f); setDamping(0.35f); break;
    }
}

void RoomProcessor::setReverbTime(float decaySec) {
    mDecaySec = std::clamp(decaySec, 0.1f, 10.0f);
}

void RoomProcessor::setDamping(float damping) {
    mDamping = std::clamp(damping, 0.0f, 1.0f);
}

void RoomProcessor::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    size_t combLengths[4] = {
        static_cast<size_t>(sampleRate * 0.0297f),
        static_cast<size_t>(sampleRate * 0.0371f),
        static_cast<size_t>(sampleRate * 0.0411f),
        static_cast<size_t>(sampleRate * 0.0437f)
    };
    for (int i = 0; i < 4; ++i) {
        mCombBuffers[i].assign(combLengths[i], 0.0f);
        mCombIndices[i] = 0;
    }
}

void RoomProcessor::process(float* buffer, size_t frames, int channels) {
    if (!mEnabled) return;
    float feedback = std::pow(0.001f, (mCombBuffers[0].size() / mSampleRate) / mDecaySec);

    for (size_t i = 0; i < frames; ++i) {
        float inSample = buffer[i * channels + 0];
        float reverbOut = 0.0f;

        for (int c = 0; c < 4; ++c) {
            auto& buf = mCombBuffers[c];
            size_t& idx = mCombIndices[c];

            float out = buf[idx];
            buf[idx] = inSample + out * feedback * (1.0f - mDamping);
            idx = (idx + 1) % buf.size();

            reverbOut += out * 0.25f;
        }

        // Wet / Dry blend
        for (int ch = 0; ch < channels; ++ch) {
            buffer[i * channels + ch] = buffer[i * channels + ch] * 0.7f + reverbOut * 0.3f;
        }
    }
}

void RoomProcessor::reset() {
    for (int i = 0; i < 4; ++i) {
        std::fill(mCombBuffers[i].begin(), mCombBuffers[i].end(), 0.0f);
        mCombIndices[i] = 0;
    }
}

} // namespace AudioEngine
