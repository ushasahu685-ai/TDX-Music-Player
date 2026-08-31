package com.example.ultimatemusicplayer.engine

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class NativeAudioEngine {

    companion object {
        init {
            System.loadLibrary("ultimate_audio_engine")
        }

        val instance: NativeAudioEngine by lazy { NativeAudioEngine() }
    }

    private val _dspLoad = MutableStateFlow(0.0f)
    val dspLoad: StateFlow<Float> = _dspLoad.asStateFlow()

    private val _peakMeters = MutableStateFlow(FloatArray(8) { 0.0f })
    val peakMeters: StateFlow<FloatArray> = _peakMeters.asStateFlow()

    private val _rmsMeters = MutableStateFlow(FloatArray(8) { 0.0f })
    val rmsMeters: StateFlow<FloatArray> = _rmsMeters.asStateFlow()

    private val _fftData = MutableStateFlow(FloatArray(128) { 0.0f })
    val fftData: StateFlow<FloatArray> = _fftData.asStateFlow()

    fun initialize(sampleRate: Int = 96000, channels: Int = 8): Boolean {
        return nativeInit(sampleRate, channels)
    }

    fun shutdown() {
        nativeShutdown()
    }

    fun writePcm(data: FloatArray, frames: Int, channels: Int) {
        nativeWritePcm(data, frames, channels)
    }

    fun setPreamp(gainDb: Float) {
        nativeSetPreamp(gainDb)
    }

    fun setGraphicEqBand(band: Int, gainDb: Float) {
        nativeSetGraphicEqBand(band, gainDb)
    }

    fun setGraphicEqEnabled(enabled: Boolean) {
        nativeSetGraphicEqEnabled(enabled)
    }

    fun setParametricEqBand(index: Int, filterType: Int, freq: Float, gainDb: Float, q: Float, enabled: Boolean) {
        nativeSetParametricEqBand(index, filterType, freq, gainDb, q, enabled)
    }

    fun setCompressor(threshold: Float, ratio: Float, attack: Float, release: Float, knee: Float, makeup: Float) {
        nativeSetCompressor(threshold, ratio, attack, release, knee, makeup)
    }

    fun setStereoWidth(width: Float) {
        nativeSetStereoWidth(width)
    }

    fun setUpmixAlgorithm(algoIndex: Int) {
        nativeSetUpmixAlgorithm(algoIndex)
    }

    fun setCrossover(frequency: Float, lfeGainDb: Float) {
        nativeSetCrossover(frequency, lfeGainDb)
    }

    fun setSpeakerChannel(channel: Int, gainDb: Float, delayMs: Float, phaseInvert: Boolean, mute: Boolean, solo: Boolean) {
        nativeSetSpeakerChannel(channel, gainDb, delayMs, phaseInvert, mute, solo)
    }

    fun setHrtf(azimuth: Float, elevation: Float, distance: Float, enabled: Boolean) {
        nativeSetHrtf(azimuth, elevation, distance, enabled)
    }

    fun setRoomSimulation(preset: Int, decaySec: Float, damping: Float, enabled: Boolean) {
        nativeSetRoomSimulation(preset, decaySec, damping, enabled)
    }

    fun setBitPerfect(bitPerfect: Boolean) {
        nativeSetBitPerfect(bitPerfect)
    }

    fun pollMeters() {
        val peak = FloatArray(8)
        val rms = FloatArray(8)
        nativeGetMeters(peak, rms, 8)
        _peakMeters.value = peak
        _rmsMeters.value = rms

        val fft = FloatArray(128)
        nativeGetFft(fft, 128)
        _fftData.value = fft

        _dspLoad.value = nativeGetDspLoad()
    }

    // JNI Native Declarations
    private external fun nativeInit(sampleRate: Int, channels: Int): Boolean
    private external fun nativeShutdown()
    private external fun nativeWritePcm(data: FloatArray, frames: Int, channels: Int)
    private external fun nativeSetPreamp(gainDb: Float)
    private external fun nativeSetGraphicEqBand(band: Int, gainDb: Float)
    private external fun nativeSetGraphicEqEnabled(enabled: Boolean)
    private external fun nativeSetParametricEqBand(index: Int, filterType: Int, freq: Float, gainDb: Float, q: Float, enabled: Boolean)
    private external fun nativeSetCompressor(threshold: Float, ratio: Float, attack: Float, release: Float, knee: Float, makeup: Float)
    private external fun nativeSetStereoWidth(width: Float)
    private external fun nativeSetUpmixAlgorithm(algoIndex: Int)
    private external fun nativeSetCrossover(frequency: Float, lfeGainDb: Float)
    private external fun nativeSetSpeakerChannel(channel: Int, gainDb: Float, delayMs: Float, phaseInvert: Boolean, mute: Boolean, solo: Boolean)
    private external fun nativeSetHrtf(azimuth: Float, elevation: Float, distance: Float, enabled: Boolean)
    private external fun nativeSetRoomSimulation(preset: Int, decaySec: Float, damping: Float, enabled: Boolean)
    private external fun nativeSetBitPerfect(bitPerfect: Boolean)
    private external fun nativeGetMeters(peakOut: FloatArray, rmsOut: FloatArray, channels: Int)
    private external fun nativeGetFft(fftOut: FloatArray, bins: Int)
    private external fun nativeGetDspLoad(): Float
}
