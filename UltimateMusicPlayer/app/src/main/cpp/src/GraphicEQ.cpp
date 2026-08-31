#include "AudioEngine.h"
#include <cmath>

namespace AudioEngine {

Preamp::Preamp() {
    setGainDb(0.0f);
}

void Preamp::setGainDb(float gainDb) {
    mGainDb = gainDb;
    mLinearGain = std::pow(10.0f, gainDb / 20.0f);
}

void Preamp::process(float* buffer, size_t frames, int channels) {
    if (!mEnabled || mGainDb == 0.0f) return;
    size_t totalSamples = frames * channels;
    for (size_t i = 0; i < totalSamples; ++i) {
        buffer[i] *= mLinearGain;
    }
}

// Graphic EQ
GraphicEQ::GraphicEQ() {
    initBands();
}

void GraphicEQ::setBandCount(int bands) {
    mBandCount = bands;
    initBands();
}

void GraphicEQ::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    initBands();
}

void GraphicEQ::initBands() {
    mBandFrequencies.clear();
    if (mBandCount == 10) {
        mBandFrequencies = {31.0f, 62.0f, 125.0f, 250.0f, 500.0f, 1000.0f, 2000.0f, 4000.0f, 8000.0f, 16000.0f};
    } else if (mBandCount == 15) {
        mBandFrequencies = {25.0f, 40.0f, 63.0f, 100.0f, 160.0f, 250.0f, 400.0f, 630.0f, 1000.0f, 1600.0f, 2500.0f, 4000.0f, 6300.0f, 10000.0f, 16000.0f};
    } else { // 20 bands
        mBandFrequencies = {31.0f, 45.0f, 63.0f, 90.0f, 125.0f, 175.0f, 250.0f, 350.0f, 500.0f, 700.0f, 1000.0f, 1400.0f, 2000.0f, 2800.0f, 4000.0f, 5600.0f, 8000.0f, 11000.0f, 14000.0f, 18000.0f};
    }

    mBandGains.resize(mBandFrequencies.size(), 0.0f);
    mFilters.resize(MAX_CHANNELS);
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        mFilters[ch].resize(mBandFrequencies.size());
        for (size_t b = 0; b < mBandFrequencies.size(); ++b) {
            mFilters[ch][b].configure(Biquad::Type::Peak, mBandFrequencies[b], mSampleRate, 1.414f, mBandGains[b]);
        }
    }
}

void GraphicEQ::setBandGain(int bandIndex, float gainDb) {
    if (bandIndex < 0 || bandIndex >= static_cast<int>(mBandFrequencies.size())) return;
    mBandGains[bandIndex] = gainDb;
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        mFilters[ch][bandIndex].configure(Biquad::Type::Peak, mBandFrequencies[bandIndex], mSampleRate, 1.414f, gainDb);
    }
}

float GraphicEQ::getBandGain(int bandIndex) const {
    if (bandIndex >= 0 && bandIndex < static_cast<int>(mBandGains.size())) {
        return mBandGains[bandIndex];
    }
    return 0.0f;
}

void GraphicEQ::process(float* buffer, size_t frames, int channels) {
    if (!mEnabled) return;
    int chLimit = std::min(channels, MAX_CHANNELS);
    for (size_t i = 0; i < frames; ++i) {
        for (int ch = 0; ch < chLimit; ++ch) {
            float sample = buffer[i * channels + ch];
            for (size_t b = 0; b < mBandFrequencies.size(); ++b) {
                if (mBandGains[b] != 0.0f) {
                    sample = mFilters[ch][b].process(sample);
                }
            }
            buffer[i * channels + ch] = sample;
        }
    }
}

void GraphicEQ::reset() {
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        for (auto& filter : mFilters[ch]) {
            filter.reset();
        }
    }
}

// Parametric EQ
ParametricEQ::ParametricEQ() {
    mBands = {
        {true, Biquad::Type::LowShelf, 80.0f, 0.0f, 0.707f},
        {true, Biquad::Type::Peak, 250.0f, 0.0f, 1.414f},
        {true, Biquad::Type::Peak, 1000.0f, 0.0f, 1.414f},
        {true, Biquad::Type::Peak, 3500.0f, 0.0f, 1.414f},
        {true, Biquad::Type::HighShelf, 10000.0f, 0.0f, 0.707f},
        {false, Biquad::Type::Notch, 60.0f, 0.0f, 5.0f}
    };
    mFilters.resize(MAX_CHANNELS);
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        mFilters[ch].resize(mBands.size());
        for (size_t b = 0; b < mBands.size(); ++b) {
            mFilters[ch][b].configure(mBands[b].type, mBands[b].frequency, mSampleRate, mBands[b].Q, mBands[b].gainDb);
        }
    }
}

void ParametricEQ::setSampleRate(float sampleRate) {
    mSampleRate = sampleRate;
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        for (size_t b = 0; b < mBands.size(); ++b) {
            mFilters[ch][b].configure(mBands[b].type, mBands[b].frequency, mSampleRate, mBands[b].Q, mBands[b].gainDb);
        }
    }
}

void ParametricEQ::setBand(int index, Biquad::Type type, float freq, float gainDb, float Q, bool enabled) {
    if (index < 0 || index >= static_cast<int>(mBands.size())) return;
    mBands[index] = {enabled, type, freq, gainDb, Q};
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        mFilters[ch][index].configure(type, freq, mSampleRate, Q, gainDb);
    }
}

void ParametricEQ::process(float* buffer, size_t frames, int channels) {
    if (!mEnabled) return;
    int chLimit = std::min(channels, MAX_CHANNELS);
    for (size_t i = 0; i < frames; ++i) {
        for (int ch = 0; ch < chLimit; ++ch) {
            float sample = buffer[i * channels + ch];
            for (size_t b = 0; b < mBands.size(); ++b) {
                if (mBands[b].enabled) {
                    sample = mFilters[ch][b].process(sample);
                }
            }
            buffer[i * channels + ch] = sample;
        }
    }
}

void ParametricEQ::reset() {
    for (int ch = 0; ch < MAX_CHANNELS; ++ch) {
        for (auto& filter : mFilters[ch]) {
            filter.reset();
        }
    }
}

} // namespace AudioEngine
