#include "AudioEngine.h"

namespace AudioEngine {
// Routing and hardware channel mapping
class ChannelRouter {
public:
    static void mapChannels(const float* in, float* out, size_t frames, int inChannels, int outChannels) {
        for (size_t f = 0; f < frames; ++f) {
            for (int ch = 0; ch < outChannels; ++ch) {
                if (ch < inChannels) {
                    out[f * outChannels + ch] = in[f * inChannels + ch];
                } else {
                    out[f * outChannels + ch] = 0.0f;
                }
            }
        }
    }
};
}
