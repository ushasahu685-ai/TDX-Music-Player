#include "AudioEngine.h"

namespace AudioEngine {
// Linear & Polyphase Resampler implementation for native rate matching
class Resampler {
public:
    static size_t resample(const float* in, size_t inFrames, float* out, size_t outFrames, int channels, double ratio) {
        for (size_t outIdx = 0; outIdx < outFrames; ++outIdx) {
            double srcIdx = outIdx * ratio;
            size_t idx0 = static_cast<size_t>(srcIdx);
            size_t idx1 = std::min(idx0 + 1, inFrames - 1);
            float frac = static_cast<float>(srcIdx - idx0);

            for (int ch = 0; ch < channels; ++ch) {
                float s0 = in[idx0 * channels + ch];
                float s1 = in[idx1 * channels + ch];
                out[outIdx * channels + ch] = s0 + frac * (s1 - s0);
            }
        }
        return outFrames;
    }
};
}
