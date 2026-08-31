#include "AudioEngine.h"
#include <oboe/Oboe.h>
#include <android/log.h>

#define TAG "AudioOutput"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, TAG, __VA_ARGS__)

namespace AudioEngine {

class AudioOutputCallback : public oboe::AudioStreamDataCallback {
public:
    oboe::DataCallbackResult onAudioReady(oboe::AudioStream* /*oboeStream*/, void* audioData, int32_t numFrames) override {
        float* outputBuffer = static_cast<float*>(audioData);
        Engine::getInstance().processAudioBlock(outputBuffer, numFrames);
        return oboe::DataCallbackResult::Continue;
    }
};

class AudioOutput {
public:
    static AudioOutput& getInstance() {
        static AudioOutput instance;
        return instance;
    }

    bool start(int sampleRate, int channelCount) {
        oboe::AudioStreamBuilder builder;
        builder.setDirection(oboe::Direction::Output)
               ->setPerformanceMode(oboe::PerformanceMode::LowLatency)
               ->setSharingMode(oboe::SharingMode::Exclusive)
               ->setFormat(oboe::AudioFormat::Float)
               ->setChannelCount(channelCount)
               ->setSampleRate(sampleRate)
               ->setDataCallback(&mCallback);

        oboe::Result result = builder.openStream(mStream);
        if (result != oboe::Result::OK) {
            LOGE("Failed to open Oboe stream: %s", oboe::convertToText(result));
            return false;
        }

        result = mStream->requestStart();
        if (result != oboe::Result::OK) {
            LOGE("Failed to start Oboe stream: %s", oboe::convertToText(result));
            return false;
        }

        LOGI("Oboe stream started: %d Hz, %d channels", sampleRate, channelCount);
        return true;
    }

    void stop() {
        if (mStream) {
            mStream->stop();
            mStream->close();
            mStream.reset();
        }
    }

private:
    std::shared_ptr<oboe::AudioStream> mStream;
    AudioOutputCallback mCallback;
};

} // namespace AudioEngine
