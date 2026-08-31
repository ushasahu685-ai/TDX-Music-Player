#pragma once

#include <vector>
#include <memory>
#include <atomic>
#include <cmath>
#include <string>

namespace AudioEngine {

constexpr int MAX_CHANNELS = 8; // FL, FR, C, LFE, SL, SR, RL, RR
constexpr float PI = 3.14159265358979323846f;

// Common Biquad filter implementation
class Biquad {
public:
    enum class Type {
        LowPass,
        HighPass,
        BandPass,
        Notch,
        Peak,
        LowShelf,
        HighShelf
    };

    Biquad();
    void configure(Type type, float frequency, float sampleRate, float Q, float gainDb = 0.0f);
    float process(float in);
    void reset();

private:
    float b0, b1, b2, a1, a2;
    float x1, x2, y1, y2;
};

// 1. PcmBuffer (Lock-free Ring Buffer for Real-Time audio streaming)
class PcmRingBuffer {
public:
    explicit PcmRingBuffer(size_t capacityFrames, size_t channels);
    ~PcmRingBuffer();

    size_t write(const float* data, size_t frames);
    size_t read(float* data, size_t frames);
    size_t availableRead() const;
    size_t availableWrite() const;
    void reset();

private:
    std::vector<float> mBuffer;
    size_t mCapacityFrames;
    size_t mChannels;
    std::atomic<size_t> mWriteIndex{0};
    std::atomic<size_t> mReadIndex{0};
};

// 2. Preamp
class Preamp {
public:
    Preamp();
    void setGainDb(float gainDb);
    float getGainDb() const { return mGainDb; }
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);

private:
    float mGainDb{0.0f};
    float mLinearGain{1.0f};
    bool mEnabled{true};
};

// 3. Graphic Equalizer (10, 15, or 20 bands)
class GraphicEQ {
public:
    GraphicEQ();
    void setSampleRate(float sampleRate);
    void setBandCount(int bands); // 10, 15, 20
    void setBandGain(int bandIndex, float gainDb);
    float getBandGain(int bandIndex) const;
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);
    void reset();

private:
    void initBands();
    float mSampleRate{48000.0f};
    int mBandCount{20};
    bool mEnabled{true};
    std::vector<float> mBandFrequencies;
    std::vector<float> mBandGains;
    std::vector<std::vector<Biquad>> mFilters; // [channel][band]
};

// 4. Parametric Equalizer (Multi-stage biquads)
struct ParametricBand {
    bool enabled{true};
    Biquad::Type type{Biquad::Type::Peak};
    float frequency{1000.0f};
    float gainDb{0.0f};
    float Q{1.414f};
};

class ParametricEQ {
public:
    ParametricEQ();
    void setSampleRate(float sampleRate);
    void setBand(int index, Biquad::Type type, float freq, float gainDb, float Q, bool enabled);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);
    void reset();

private:
    float mSampleRate{48000.0f};
    bool mEnabled{true};
    std::vector<ParametricBand> mBands;
    std::vector<std::vector<Biquad>> mFilters; // [channel][band]
};

// 5. Compressor
class Compressor {
public:
    Compressor();
    void setParameters(float thresholdDb, float ratio, float attackMs, float releaseMs, float kneeDb, float makeupGainDb);
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);
    void reset();

private:
    float mThresholdDb{-12.0f};
    float mRatio{4.0f};
    float mAttackTimeMs{20.0f};
    float mReleaseTimeMs{200.0f};
    float mKneeDb{6.0f};
    float mMakeupGainDb{0.0f};
    float mSampleRate{48000.0f};
    bool mEnabled{true};

    float mEnvelope{0.0f};
    float mAttackCoeff{0.0f};
    float mReleaseCoeff{0.0f};
};

// 6. Limiter (Peak limiter with soft clip)
class Limiter {
public:
    Limiter();
    void setThresholdDb(float thresholdDb);
    void setReleaseMs(float releaseMs);
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);
    void reset();

private:
    float mThresholdLinear{0.95f};
    float mReleaseMs{50.0f};
    float mSampleRate{48000.0f};
    bool mEnabled{true};
    float mGain{1.0f};
};

// 7. Stereo Processor (Mid/Side widening & correlation)
class StereoProcessor {
public:
    StereoProcessor();
    void setStereoWidth(float width); // 0.0 (mono) to 2.0 (super-wide)
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);
    float getCorrelation() const { return mCorrelation; }

private:
    float mStereoWidth{1.0f};
    bool mEnabled{true};
    float mCorrelation{1.0f};
};

// 8. Bass Manager (Subwoofer crossover & LFE redirection)
class BassManager {
public:
    BassManager();
    void setCrossoverFrequency(float frequency);
    void setLfeGainDb(float gainDb);
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* inBuffer, float* outMultichannelBuffer, size_t frames, int inChannels, int outChannels);
    void reset();

private:
    float mCrossoverFreq{80.0f};
    float mLfeGainDb{0.0f};
    float mSampleRate{48000.0f};
    bool mEnabled{true};
    Biquad mLowPassFilterLfe;
    Biquad mHighPassFilterFrontL;
    Biquad mHighPassFilterFrontR;
};

// 9. Center Extractor (Vocals / dialog extraction from correlated stereo)
class CenterExtractor {
public:
    CenterExtractor();
    void setAmount(float amount); // 0.0 to 1.0
    void setWidth(float width);
    void setGainDb(float gainDb);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(const float* leftIn, const float* rightIn, float* centerOut, float* leftOut, float* rightOut, size_t frames);

private:
    float mAmount{0.7f};
    float mWidth{1.0f};
    float mGainDb{0.0f};
    bool mEnabled{true};
};

// 10. Surround Extractor (Ambience & rear surround phase extraction)
class SurroundExtractor {
public:
    SurroundExtractor();
    void setSurroundLevel(float level);
    void setAmbience(float ambience);
    void setRearDelayMs(float delayMs);
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(const float* leftIn, const float* rightIn, float* surrLeftOut, float* surrRightOut, size_t frames);
    void reset();

private:
    float mLevel{0.8f};
    float mAmbience{0.5f};
    float mDelayMs{15.0f};
    float mSampleRate{48000.0f};
    bool mEnabled{true};
    std::vector<float> mDelayBufferL;
    std::vector<float> mDelayBufferR;
    size_t mDelayIndex{0};
};

// 11. Upmix Engine (2.0 -> 2.1, 4.0, 5.1, 7.1, 7.1.4 Matrix Processor)
enum class UpmixAlgorithm {
    Natural,
    Music,
    Cinema,
    MatrixSurround,
    WideSurround,
    Immersive,
    Custom
};

class UpmixEngine {
public:
    UpmixEngine();
    void setAlgorithm(UpmixAlgorithm algo);
    void setOutputChannels(int channels); // 2, 6 (5.1), 8 (7.1)
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(const float* stereoIn, float* multichannelOut, size_t frames);
    void reset();

    CenterExtractor& getCenterExtractor() { return mCenterExtractor; }
    SurroundExtractor& getSurroundExtractor() { return mSurroundExtractor; }
    BassManager& getBassManager() { return mBassManager; }

private:
    UpmixAlgorithm mAlgorithm{UpmixAlgorithm::Cinema};
    int mOutChannels{8}; // 7.1 default
    float mSampleRate{48000.0f};
    bool mEnabled{true};

    CenterExtractor mCenterExtractor;
    SurroundExtractor mSurroundExtractor;
    BassManager mBassManager;
};

// 12. Speaker Mixer & Channel Matrix (8 Channels)
struct SpeakerChannelConfig {
    float gainLinear{1.0f};
    float delayMs{0.0f};
    bool phaseInvert{false};
    bool mute{false};
    bool solo{false};
    float posX{0.0f}; // Soundstage X (-1.0 left to +1.0 right)
    float posY{1.0f}; // Soundstage Y (0.0 center to 1.0 front/back)
};

class SpeakerMixer {
public:
    SpeakerMixer();
    void setChannelGain(int channel, float gainDb);
    void setChannelDelay(int channel, float delayMs);
    void setChannelPhaseInvert(int channel, bool invert);
    void setChannelMute(int channel, bool mute);
    void setChannelSolo(int channel, bool solo);
    void setSpeakerPosition(int channel, float x, float y);
    void setSampleRate(float sampleRate);
    void process(float* buffer, size_t frames, int channels);
    void reset();

private:
    float mSampleRate{48000.0f};
    SpeakerChannelConfig mChannels[MAX_CHANNELS];
    std::vector<std::vector<float>> mDelayBuffers;
    std::vector<size_t> mDelayIndices;
};

// 13. HRTF & 3D Spatial Audio Processor
class HRTFProcessor {
public:
    HRTFProcessor();
    void setAzimuth(float degrees);
    void setElevation(float degrees);
    void setDistance(float meters);
    void setRoomSize(float size);
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(const float* inputStereo, float* outputBinaural, size_t frames);
    void reset();

private:
    float mAzimuth{0.0f};
    float mElevation{0.0f};
    float mDistance{1.0f};
    float mRoomSize{1.0f};
    float mSampleRate{48000.0f};
    bool mEnabled{false};

    // ITD (Interaural Time Difference) & ILD (Interaural Level Difference) simulation
    std::vector<float> mDelayL;
    std::vector<float> mDelayR;
    size_t mIndexL{0};
    size_t mIndexR{0};
    Biquad mPinnaFilterL;
    Biquad mPinnaFilterR;
};

// 14. Room Simulation (Reverb & Reflections)
enum class RoomPreset {
    Studio,
    Cinema,
    ConcertHall,
    Club,
    SmallRoom,
    LargeRoom,
    Live
};

class RoomProcessor {
public:
    RoomProcessor();
    void setPreset(RoomPreset preset);
    void setReverbTime(float decaySec);
    void setDamping(float damping);
    void setSampleRate(float sampleRate);
    void setEnabled(bool enabled) { mEnabled = enabled; }
    bool isEnabled() const { return mEnabled; }
    void process(float* buffer, size_t frames, int channels);
    void reset();

private:
    RoomPreset mPreset{RoomPreset::Studio};
    float mDecaySec{1.5f};
    float mDamping{0.5f};
    float mSampleRate{48000.0f};
    bool mEnabled{false};

    // Comb & Allpass filters
    std::vector<std::vector<float>> mCombBuffers;
    std::vector<size_t> mCombIndices;
};

// 15. Master Audio Engine
class Engine {
public:
    static Engine& getInstance();

    bool initialize(int sampleRate, int outputChannels);
    void shutdown();
    void setBitPerfect(bool bitPerfect);
    bool isBitPerfect() const { return mBitPerfect; }

    void writePcm(const float* data, size_t frames, int channels);
    void processAudioBlock(float* outputBuffer, size_t frames);

    // Diagnostics & Meters
    void getRmsLevels(float* outLevels, int channels);
    void getPeakLevels(float* outLevels, int channels);
    void getFftData(float* outFft, int bins);
    float getDspLoad() const { return mDspLoadPercent.load(); }
    uint64_t getUnderruns() const { return mUnderrunCount.load(); }

    Preamp& getPreamp() { return mPreamp; }
    GraphicEQ& getGraphicEQ() { return mGraphicEQ; }
    ParametricEQ& getParametricEQ() { return mParametricEQ; }
    Compressor& getCompressor() { return mCompressor; }
    Limiter& getLimiter() { return mLimiter; }
    StereoProcessor& getStereoProcessor() { return mStereoProcessor; }
    UpmixEngine& getUpmixEngine() { return mUpmixEngine; }
    SpeakerMixer& getSpeakerMixer() { return mSpeakerMixer; }
    HRTFProcessor& getHRTFProcessor() { return mHRTFProcessor; }
    RoomProcessor& getRoomProcessor() { return mRoomProcessor; }

private:
    Engine();
    ~Engine();

    int mSampleRate{48000};
    int mChannels{2};
    std::atomic<bool> mBitPerfect{false};
    std::atomic<float> mDspLoadPercent{0.0f};
    std::atomic<uint64_t> mUnderrunCount{0};

    std::unique_ptr<PcmRingBuffer> mInputBuffer;
    Preamp mPreamp;
    GraphicEQ mGraphicEQ;
    ParametricEQ mParametricEQ;
    Compressor mCompressor;
    Limiter mLimiter;
    StereoProcessor mStereoProcessor;
    UpmixEngine mUpmixEngine;
    SpeakerMixer mSpeakerMixer;
    HRTFProcessor mHRTFProcessor;
    RoomProcessor mRoomProcessor;

    float mPeakMeters[MAX_CHANNELS]{0.0f};
    float mRmsMeters[MAX_CHANNELS]{0.0f};
    std::vector<float> mFftMagnitudes;
};

} // namespace AudioEngine
