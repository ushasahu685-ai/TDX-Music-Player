#include "AudioEngine.h"

namespace AudioEngine {
class ChannelMatrix {
public:
    ChannelMatrix() {
        for (int i = 0; i < MAX_CHANNELS; ++i) {
            for (int j = 0; j < MAX_CHANNELS; ++j) {
                mMatrix[i][j] = (i == j) ? 1.0f : 0.0f;
            }
        }
    }

    void setGain(int inCh, int outCh, float gain) {
        if (inCh >= 0 && inCh < MAX_CHANNELS && outCh >= 0 && outCh < MAX_CHANNELS) {
            mMatrix[inCh][outCh] = gain;
        }
    }

    void process(const float* in, float* out, size_t frames, int inChannels, int outChannels) {
        for (size_t f = 0; f < frames; ++f) {
            for (int o = 0; o < outChannels; ++o) {
                float sum = 0.0f;
                for (int i = 0; i < inChannels; ++i) {
                    sum += in[f * inChannels + i] * mMatrix[i][o];
                }
                out[f * outChannels + o] = sum;
            }
        }
    }

private:
    float mMatrix[MAX_CHANNELS][MAX_CHANNELS];
};
}
