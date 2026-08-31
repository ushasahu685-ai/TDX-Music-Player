#include "AudioEngine.h"
#include <cmath>
#include <algorithm>

namespace AudioEngine {

SpeakerMixer::SpeakerMixer() {
    mDelayBuffers.resize(MAX_CHANNELS);
    mDelayIndices.resize(MAX_CHANNELS, 0);
    setSampleRate(48000.0f);

    // Default Speaker Positioning
    // FL, FR, C, LFE, SL, SR, RL, RR
    mChannels[0] = {1.0f, 0.0f, false, false, false, -0.7f, 0.7f}; // FL
    mChannels[1] = {1.0f, 0.0f, false, false, false,  0.7f, 0.7f}; // FR
    mChannels[2] = {1.0f, 0.0f, false, false, false,  0.0f, 1.0f}; // Center
    mChannels[3] = {1.0f, 0.0f, false, false, false,  0.0f, 0.0f}; // LFE
    mChannels[4] = {1.0f, 0.0f, false, false, false, -1.0f, 0.0f}; // SL
    mChannels[5] = {1.0f, 0.0f, false, false, false,  1.0f, 0.0f}; // SR
    mChannels[6] = {1.0f, 0.0f, false, false, false, -0.7f, -0.7f}; // RL
    mChannels[7] = {1.0f, 0.0f, false, false, false,  0.7f, -0.7f}; // RR
}

void SpeakerMixer::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    size_t maxDelayFrames = static_cast<size_t>(sampleRate * 0.1f); // 100ms max delay
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        mDelayBuffers[ch].assign(maxDelayFrames, 0.0f);
        mDelayIndices[ch] = 0;
    }
}

void SpeakerMixer::setChannelGain(int channel, float gainDb) {
    if (channel >= 0 && channel < MAX_CHANNELS) {
        mChannels[channel].gainLinear = std::pow(10.0f, gainDb / 20.0f);
    }
}

void SpeakerMixer::setChannelDelay(int channel, float delayMs) {
    if (channel >= 0 && channel < MAX_CHANNELS) {
        mChannels[channel].delayMs = std::clamp(delayMs, 0.0f, 100.0f);
    }
}

void SpeakerMixer::setChannelPhaseInvert(int channel, bool invert) {
    if (channel >= 0 && channel < MAX_CHANNELS) {
        mChannels[channel].phaseInvert = invert;
    }
}

void SpeakerMixer::setChannelMute(int channel, bool mute) {
    if (channel >= 0 && channel < MAX_CHANNELS) {
        mChannels[channel].mute = mute;
    }
}

void SpeakerMixer::setChannelSolo(int channel, bool solo) {
    if (channel >= 0 && channel < MAX_CHANNELS) {
        mChannels[channel].solo = solo;
    }
}

void SpeakerMixer::setSpeakerPosition(int channel, float x, float y) {
    if (channel >= 0 && channel < MAX_CHANNELS) {
        mChannels[channel].posX = x;
        mChannels[channel].posY = y;
    }
}

void SpeakerMixer::process(float* buffer, size_t frames, int channels) {
    int chLimit = std::min(channels, MAX_CHANNELS);

    bool anySolo = false;
    for (int ch = 0; ch < chLimit; ++ch) {
        if (mChannels[ch].solo) {
            anySolo = true;
            break;
        }
    }

    for (size_t i = 0; i < frames; ++i) {
        for (int ch = 0; ch < chLimit; ++ch) {
            float sample = buffer[i * channels + ch];

            if (mChannels[ch].mute || (anySolo && !mChannels[ch].solo)) {
                buffer[i * channels + ch] = 0.0f;
                continue;
            }

            // Phase Invert
            if (mChannels[ch].phaseInvert) {
                sample = -sample;
            }

            // Gain
            sample *= mChannels[ch].gainLinear;

            // Delay line
            if (mChannels[ch].delayMs > 0.0f) {
                size_t delayFrames = static_cast<size_t>((mChannels[ch].delayMs / 1000.0f) * mSampleRate);
                auto& buf = mDelayBuffers[ch];
                size_t& idx = mDelayIndices[ch];

                buf[idx] = sample;
                size_t readIdx = (idx + buf.size() - delayFrames) % buf.size();
                sample = buf[readIdx];
                idx = (idx + 1) % buf.size();
            }

            buffer[i * channels + ch] = sample;
        }
    }
}

void SpeakerMixer::reset() {
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        std::fill(mDelayBuffers[ch].begin(), mDelayBuffers[ch].end(), 0.0f);
        mDelayIndices[ch] = 0;
    }
}

} // namespace AudioEngine
