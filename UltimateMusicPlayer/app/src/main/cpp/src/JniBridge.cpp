#include <jni.h>
#include "AudioEngine.h"

extern "C" {

JNIEXPORT jboolean JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeInit(
    JNIEnv* /*env*/, jobject /*thiz*/, jint sampleRate, jint channels) {
    return AudioEngine::Engine::getInstance().initialize(sampleRate, channels) ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeShutdown(
    JNIEnv* /*env*/, jobject /*thiz*/) {
    AudioEngine::Engine::getInstance().shutdown();
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeWritePcm(
    JNIEnv* env, jobject /*thiz*/, jfloatArray data, jint frames, jint channels) {
    jfloat* pData = env->GetFloatArrayElements(data, nullptr);
    AudioEngine::Engine::getInstance().writePcm(pData, frames, channels);
    env->ReleaseFloatArrayElements(data, pData, JNI_ABORT);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetPreamp(
    JNIEnv* /*env*/, jobject /*thiz*/, jfloat gainDb) {
    AudioEngine::Engine::getInstance().getPreamp().setGainDb(gainDb);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetGraphicEqBand(
    JNIEnv* /*env*/, jobject /*thiz*/, jint band, jfloat gainDb) {
    AudioEngine::Engine::getInstance().getGraphicEQ().setBandGain(band, gainDb);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetGraphicEqEnabled(
    JNIEnv* /*env*/, jobject /*thiz*/, jboolean enabled) {
    AudioEngine::Engine::getInstance().getGraphicEQ().setEnabled(enabled == JNI_TRUE);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetParametricEqBand(
    JNIEnv* /*env*/, jobject /*thiz*/, jint index, jint filterType, jfloat freq, jfloat gainDb, jfloat Q, jboolean enabled) {
    AudioEngine::Engine::getInstance().getParametricEQ().setBand(
        index, static_cast<AudioEngine::Biquad::Type>(filterType), freq, gainDb, Q, enabled == JNI_TRUE);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetCompressor(
    JNIEnv* /*env*/, jobject /*thiz*/, jfloat threshold, jfloat ratio, jfloat attack, jfloat release, jfloat knee, jfloat makeup) {
    AudioEngine::Engine::getInstance().getCompressor().setParameters(threshold, ratio, attack, release, knee, makeup);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetStereoWidth(
    JNIEnv* /*env*/, jobject /*thiz*/, jfloat width) {
    AudioEngine::Engine::getInstance().getStereoProcessor().setStereoWidth(width);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetUpmixAlgorithm(
    JNIEnv* /*env*/, jobject /*thiz*/, jint algoIndex) {
    AudioEngine::Engine::getInstance().getUpmixEngine().setAlgorithm(static_cast<AudioEngine::UpmixAlgorithm>(algoIndex));
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetCrossover(
    JNIEnv* /*env*/, jobject /*thiz*/, jfloat frequency, jfloat lfeGainDb) {
    auto& bm = AudioEngine::Engine::getInstance().getUpmixEngine().getBassManager();
    bm.setCrossoverFrequency(frequency);
    bm.setLfeGainDb(lfeGainDb);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetSpeakerChannel(
    JNIEnv* /*env*/, jobject /*thiz*/, jint channel, jfloat gainDb, jfloat delayMs, jboolean phaseInvert, jboolean mute, jboolean solo) {
    auto& mixer = AudioEngine::Engine::getInstance().getSpeakerMixer();
    mixer.setChannelGain(channel, gainDb);
    mixer.setChannelDelay(channel, delayMs);
    mixer.setChannelPhaseInvert(channel, phaseInvert == JNI_TRUE);
    mixer.setChannelMute(channel, mute == JNI_TRUE);
    mixer.setChannelSolo(channel, solo == JNI_TRUE);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetHrtf(
    JNIEnv* /*env*/, jobject /*thiz*/, jfloat azimuth, jfloat elevation, jfloat distance, jboolean enabled) {
    auto& hrtf = AudioEngine::Engine::getInstance().getHRTFProcessor();
    hrtf.setAzimuth(azimuth);
    hrtf.setElevation(elevation);
    hrtf.setDistance(distance);
    hrtf.setEnabled(enabled == JNI_TRUE);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetRoomSimulation(
    JNIEnv* /*env*/, jobject /*thiz*/, jint preset, jfloat decaySec, jfloat damping, jboolean enabled) {
    auto& room = AudioEngine::Engine::getInstance().getRoomProcessor();
    room.setPreset(static_cast<AudioEngine::RoomPreset>(preset));
    room.setReverbTime(decaySec);
    room.setDamping(damping);
    room.setEnabled(enabled == JNI_TRUE);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeSetBitPerfect(
    JNIEnv* /*env*/, jobject /*thiz*/, jboolean bitPerfect) {
    AudioEngine::Engine::getInstance().setBitPerfect(bitPerfect == JNI_TRUE);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeGetMeters(
    JNIEnv* env, jobject /*thiz*/, jfloatArray peakOut, jfloatArray rmsOut, jint channels) {
    jfloat* pPeak = env->GetFloatArrayElements(peakOut, nullptr);
    jfloat* pRms = env->GetFloatArrayElements(rmsOut, nullptr);

    AudioEngine::Engine::getInstance().getPeakLevels(pPeak, channels);
    AudioEngine::Engine::getInstance().getRmsLevels(pRms, channels);

    env->ReleaseFloatArrayElements(peakOut, pPeak, 0);
    env->ReleaseFloatArrayElements(rmsOut, pRms, 0);
}

JNIEXPORT void JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeGetFft(
    JNIEnv* env, jobject /*thiz*/, jfloatArray fftOut, jint bins) {
    jfloat* pFft = env->GetFloatArrayElements(fftOut, nullptr);
    AudioEngine::Engine::getInstance().getFftData(pFft, bins);
    env->ReleaseFloatArrayElements(fftOut, pFft, 0);
}

JNIEXPORT jfloat JNICALL
Java_com_example_ultimatemusicplayer_engine_NativeAudioEngine_nativeGetDspLoad(
    JNIEnv* /*env*/, jobject /*thiz*/) {
    return AudioEngine::Engine::getInstance().getDspLoad();
}

} // extern "C"
