package com.example.ultimatemusicplayer.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "tracks")
data class Track(
    @PrimaryKey val id: Long,
    val title: String,
    val artist: String,
    val album: String,
    val albumArtist: String? = null,
    val genre: String? = null,
    val year: Int = 0,
    val trackNumber: Int = 0,
    val discNumber: Int = 1,
    val durationMs: Long,
    val path: String,
    val uri: String,
    val albumArtUri: String? = null,
    val dateAdded: Long,
    val fileSize: Long,
    val mimeType: String,
    // Audio Technical Attributes
    val codec: String = "FLAC",
    val container: String = "FLAC",
    val bitrateKbps: Int = 1411,
    val sampleRateHz: Int = 96000,
    val bitDepth: Int = 24,
    val channels: Int = 2,
    val channelLayout: String = "Stereo 2.0",
    val isLossless: Boolean = true,
    val replayGainTrackDb: Float = 0.0f,
    val peakLevel: Float = 0.98f
)

@Entity(tableName = "artists")
data class Artist(
    @PrimaryKey val id: Long,
    val name: String,
    val trackCount: Int,
    val albumCount: Int
)

@Entity(tableName = "albums")
data class Album(
    @PrimaryKey val id: Long,
    val title: String,
    val artist: String,
    val year: Int,
    val trackCount: Int,
    val albumArtUri: String? = null
)

@Entity(tableName = "genres")
data class Genre(
    @PrimaryKey val id: Long,
    val name: String,
    val trackCount: Int
)

@Entity(tableName = "playlists")
data class Playlist(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val createdAt: Long = System.currentTimeMillis(),
    val trackCount: Int = 0
)

@Entity(tableName = "playlist_tracks", primaryKeys = ["playlistId", "trackId"])
data class PlaylistTrack(
    val playlistId: Long,
    val trackId: Long,
    val orderIndex: Int
)

@Entity(tableName = "folders")
data class Folder(
    @PrimaryKey val path: String,
    val name: String,
    val trackCount: Int
)

@Entity(tableName = "favorites")
data class Favorite(
    @PrimaryKey val trackId: Long,
    val addedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "playback_history")
data class PlaybackHistory(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val trackId: Long,
    val playedAt: Long = System.currentTimeMillis(),
    val completed: Boolean = true
)

@Entity(tableName = "equalizer_presets")
data class EqualizerPreset(
    @PrimaryKey val name: String,
    val isCustom: Boolean = false,
    val preampDb: Float = 0.0f,
    val bandGainsJson: String // Serialized array of 20 float band gains
)

@Entity(tableName = "dsp_presets")
data class DSPPreset(
    @PrimaryKey val name: String,
    val isCustom: Boolean = false,
    val eqPresetName: String = "Flat",
    val compressorEnabled: Boolean = true,
    val upmixAlgorithm: Int = 2, // Cinema
    val upmixChannels: Int = 8,  // 7.1
    val crossoverFreq: Float = 80.0f,
    val hrtfEnabled: Boolean = false,
    val roomPreset: Int = 0
)

@Entity(tableName = "audio_devices")
data class AudioDevice(
    @PrimaryKey val deviceId: String,
    val name: String,
    val type: String, // USB_DAC, BLUETOOTH, BUILTIN, HDMI
    val maxChannels: Int,
    val supportedSampleRates: String,
    val isBitPerfectCapable: Boolean
)
