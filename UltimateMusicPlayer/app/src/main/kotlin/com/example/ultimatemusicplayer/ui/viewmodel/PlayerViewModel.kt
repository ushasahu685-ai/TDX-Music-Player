package com.example.ultimatemusicplayer.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.ultimatemusicplayer.UltimateMusicPlayerApp
import com.example.ultimatemusicplayer.data.model.Track
import com.example.ultimatemusicplayer.data.scanner.MediaStoreScanner
import com.example.ultimatemusicplayer.engine.NativeAudioEngine
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class PlayerViewModel(application: Application) : AndroidViewModel(application) {

    private val db = (application as UltimateMusicPlayerApp).database
    private val scanner = MediaStoreScanner(application)
    val audioEngine = NativeAudioEngine.instance

    val allTracks: StateFlow<List<Track>> = db.trackDao().getAllTracks()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allAlbums = db.albumDao().getAllAlbums()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allArtists = db.artistDao().getAllArtists()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val favoriteTracks = db.favoriteDao().getFavoriteTracks()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val eqPresets = db.presetDao().getAllEqPresets()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _currentTrack = MutableStateFlow<Track?>(null)
    val currentTrack: StateFlow<Track?> = _currentTrack.asStateFlow()

    private val _isPlaying = MutableStateFlow(false)
    val isPlaying: StateFlow<Boolean> = _isPlaying.asStateFlow()

    private val _currentPositionMs = MutableStateFlow(0L)
    val currentPositionMs: StateFlow<Long> = _currentPositionMs.asStateFlow()

    private val _isBitPerfect = MutableStateFlow(false)
    val isBitPerfect: StateFlow<Boolean> = _isBitPerfect.asStateFlow()

    private val _selectedUpmixAlgo = MutableStateFlow(2) // Cinema
    val selectedUpmixAlgo: StateFlow<Int> = _selectedUpmixAlgo.asStateFlow()

    init {
        audioEngine.initialize(96000, 8)
        refreshLibrary()
        startMeterPolling()
    }

    fun refreshLibrary() {
        viewModelScope.launch {
            val tracks = scanner.scanAudioFiles()
            if (tracks.isNotEmpty()) {
                db.trackDao().insertAll(tracks)
                if (_currentTrack.value == null) {
                    _currentTrack.value = tracks.first()
                }
            }
        }
    }

    private fun startMeterPolling() {
        viewModelScope.launch {
            while (isActive) {
                if (_isPlaying.value) {
                    audioEngine.pollMeters()
                    _currentPositionMs.update { it + 50 }
                }
                delay(50)
            }
        }
    }

    fun playTrack(track: Track) {
        _currentTrack.value = track
        _isPlaying.value = true
        _currentPositionMs.value = 0
    }

    fun togglePlayPause() {
        _isPlaying.update { !it }
    }

    fun seekTo(positionMs: Long) {
        _currentPositionMs.value = positionMs
    }

    fun setBitPerfect(enabled: Boolean) {
        _isBitPerfect.value = enabled
        audioEngine.setBitPerfect(enabled)
    }

    fun setGraphicEqBand(band: Int, gainDb: Float) {
        audioEngine.setGraphicEqBand(band, gainDb)
    }

    fun setPreamp(gainDb: Float) {
        audioEngine.setPreamp(gainDb)
    }

    fun setUpmixAlgorithm(algoIndex: Int) {
        _selectedUpmixAlgo.value = algoIndex
        audioEngine.setUpmixAlgorithm(algoIndex)
    }

    fun setSpeakerChannel(channel: Int, gainDb: Float, delayMs: Float, phaseInvert: Boolean, mute: Boolean, solo: Boolean) {
        audioEngine.setSpeakerChannel(channel, gainDb, delayMs, phaseInvert, mute, solo)
    }
}
