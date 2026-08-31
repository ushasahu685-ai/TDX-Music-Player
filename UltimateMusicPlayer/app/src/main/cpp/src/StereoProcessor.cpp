#include "AudioEngine.h"
#include <cmath>
#include <algorithm>

namespace AudioEngine {

StereoProcessor::StereoProcessor() = default;

void StereoProcessor::setStereoWidth(float width) {
    mStereoWidth = std::clamp(width, 0.0f, 2.0f);
}

void StereoProcessor::process(float* buffer, size_t frames, int channels) {
    if (channels < 2) return;

    float sumDot = 0.0f;
    float sumL2 = 0.0f;
    float sumR2 = 0.0f;

    for (size_t i = 0; i < frames; ++i) {
        float left = buffer[i * channels + 0];
        float right = buffer[i * channels + 1];

        // Correlation calculation
        sumDot += left * right;
        sumL2 += left * left;
        sumR2 += right * right;

        if (mEnabled && mStereoWidth != 1.0f) {
            // Mid/Side decomposition
            float mid = 0.5f * (left + right);
            float side = 0.5f * (left - right) * mStereoWidth;

            buffer[i * channels + 0] = mid + side;
            buffer[i * channels + 1] = mid - side;
        }
    }

    float denom = std::sqrt(sumL2 * sumR2);
    if (denom > 1e-6f) {
        mCorrelation = sumDot / denom;
    } else {
        mCorrelation = 1.0f;
    }
}

} // namespace AudioEngine
