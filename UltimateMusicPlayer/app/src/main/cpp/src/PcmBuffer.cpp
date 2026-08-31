#include "AudioEngine.h"
#include <cstring>
#include <algorithm>

namespace AudioEngine {

PcmRingBuffer::PcmRingBuffer(size_t capacityFrames, size_t channels)
    : mCapacityFrames(capacityFrames), mChannels(channels) {
    mBuffer.resize(capacityFrames * channels, 0.0f);
}

PcmRingBuffer::~PcmRingBuffer() = default;

size_t PcmRingBuffer::availableWrite() const {
    size_t writeIdx = mWriteIndex.load(std::memory_order_relaxed);
    size_t readIdx = mReadIndex.load(std::memory_order_acquire);
    if (writeIdx >= readIdx) {
        return mCapacityFrames - (writeIdx - readIdx) - 1;
    }
    return readIdx - writeIdx - 1;
}

size_t PcmRingBuffer::availableRead() const {
    size_t writeIdx = mWriteIndex.load(std::memory_order_acquire);
    size_t readIdx = mReadIndex.load(std::memory_order_relaxed);
    if (writeIdx >= readIdx) {
        return writeIdx - readIdx;
    }
    return mCapacityFrames - (readIdx - writeIdx);
}

size_t PcmRingBuffer::write(const float* data, size_t frames) {
    size_t canWrite = std::min(frames, availableWrite());
    if (canWrite == 0) return 0;

    size_t writeIdx = mWriteIndex.load(std::memory_order_relaxed);
    size_t firstChunk = std::min(canWrite, mCapacityFrames - writeIdx);
    size_t secondChunk = canWrite - firstChunk;

    std::memcpy(&mBuffer[writeIdx * mChannels], data, firstChunk * mChannels * sizeof(float));
    if (secondChunk > 0) {
        std::memcpy(&mBuffer[0], data + (firstChunk * mChannels), secondChunk * mChannels * sizeof(float));
    }

    mWriteIndex.store((writeIdx + canWrite) % mCapacityFrames, std::memory_order_release);
    return canWrite;
}

size_t PcmRingBuffer::read(float* data, size_t frames) {
    size_t canRead = std::min(frames, availableRead());
    if (canRead == 0) return 0;

    size_t readIdx = mReadIndex.load(std::memory_order_relaxed);
    size_t firstChunk = std::min(canRead, mCapacityFrames - readIdx);
    size_t secondChunk = canRead - firstChunk;

    std::memcpy(data, &mBuffer[readIdx * mChannels], firstChunk * mChannels * sizeof(float));
    if (secondChunk > 0) {
        std::memcpy(data + (firstChunk * mChannels), &mBuffer[0], secondChunk * mChannels * sizeof(float));
    }

    mReadIndex.store((readIdx + canRead) % mCapacityFrames, std::memory_order_release);
    return canRead;
}

void PcmRingBuffer::reset() {
    mWriteIndex.store(0, std::memory_order_release);
    mReadIndex.store(0, std::memory_order_release);
    std::fill(mBuffer.begin(), mBuffer.end(), 0.0f);
}

// Biquad Filter implementation
Biquad::Biquad() {
    reset();
}

void Biquad::reset() {
    b0 = 1.0f; b1 = 0.0f; b2 = 0.0f; a1 = 0.0f; a2 = 0.0f;
    x1 = 0.0f; x2 = 0.0f; y1 = 0.0f; y2 = 0.0f;
}

void Biquad::configure(Type type, float frequency, float sampleRate, float Q, float gainDb) {
    float omega = 2.0f * PI * frequency / sampleRate;
    float sn = std::sin(omega);
    float cs = std::cos(omega);
    float alpha = sn / (2.0f * Q);
    float A = std::pow(10.0f, gainDb / 40.0f);
    float a0 = 1.0f;

    switch (type) {
        case Type::LowPass:
            b0 = (1.0f - cs) / 2.0f;
            b1 = 1.0f - cs;
            b2 = (1.0f - cs) / 2.0f;
            a0 = 1.0f + alpha;
            a1 = -2.0f * cs;
            a2 = 1.0f - alpha;
            break;
        case Type::HighPass:
            b0 = (1.0f + cs) / 2.0f;
            b1 = -(1.0f + cs);
            b2 = (1.0f + cs) / 2.0f;
            a0 = 1.0f + alpha;
            a1 = -2.0f * cs;
            a2 = 1.0f - alpha;
            break;
        case Type::Peak: {
            b0 = 1.0f + alpha * A;
            b1 = -2.0f * cs;
            b2 = 1.0f - alpha * A;
            a0 = 1.0f + alpha / A;
            a1 = -2.0f * cs;
            a2 = 1.0f - alpha / A;
            break;
        }
        case Type::LowShelf: {
            float beta = std::sqrt(A) / Q;
            b0 = A * ((A + 1.0f) - (A - 1.0f) * cs + beta * sn);
            b1 = 2.0f * A * ((A - 1.0f) - (A + 1.0f) * cs);
            b2 = A * ((A + 1.0f) - (A - 1.0f) * cs - beta * sn);
            a0 = (A + 1.0f) + (A - 1.0f) * cs + beta * sn;
            a1 = -2.0f * ((A - 1.0f) + (A + 1.0f) * cs);
            a2 = (A + 1.0f) + (A - 1.0f) * cs - beta * sn;
            break;
        }
        case Type::HighShelf: {
            float beta = std::sqrt(A) / Q;
            b0 = A * ((A + 1.0f) + (A - 1.0f) * cs + beta * sn);
            b1 = -2.0f * A * ((A - 1.0f) + (A + 1.0f) * cs);
            b2 = A * ((A + 1.0f) + (A - 1.0f) * cs - beta * sn);
            a0 = (A + 1.0f) - (A - 1.0f) * cs + beta * sn;
            a1 = 2.0f * ((A - 1.0f) - (A + 1.0f) * cs);
            a2 = (A + 1.0f) - (A - 1.0f) * cs - beta * sn;
            break;
        }
        case Type::Notch:
            b0 = 1.0f;
            b1 = -2.0f * cs;
            b2 = 1.0f;
            a0 = 1.0f + alpha;
            a1 = -2.0f * cs;
            a2 = 1.0f - alpha;
            break;
        case Type::BandPass:
            b0 = alpha;
            b1 = 0.0f;
            b2 = -alpha;
            a0 = 1.0f + alpha;
            a1 = -2.0f * cs;
            a2 = 1.0f - alpha;
            break;
    }

    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    a1 /= a0;
    a2 /= a0;
}

float Biquad::process(float in) {
    float out = b0 * in + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = in;
    y2 = y1;
    y1 = out;
    return out;
}

} // namespace AudioEngine
