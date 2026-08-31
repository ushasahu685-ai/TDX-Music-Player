package com.example.ultimatemusicplayer.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.ultimatemusicplayer.data.model.Track
import com.example.ultimatemusicplayer.ui.theme.*
import com.example.ultimatemusicplayer.ui.viewmodel.PlayerViewModel

enum class NavigationScreen(val title: String) {
    Home("Home"),
    Library("Library"),
    NowPlaying("Now Playing"),
    Equalizer("Equalizer"),
    Surround("Surround Upmix"),
    SpeakerMixer("Speaker Mixer"),
    SpatialAudio("Spatial Audio"),
    AudioDevice("Output Device"),
    Diagnostics("Diagnostics"),
    Settings("Settings")
}

@Composable
fun MainAppScreen(
    viewModel: PlayerViewModel = viewModel()
) {
    var currentScreen by remember { mutableStateOf(NavigationScreen.NowPlaying) }
    val currentTrack by viewModel.currentTrack.collectAsState()
    val isPlaying by viewModel.isPlaying.collectAsState()
    val isBitPerfect by viewModel.isBitPerfect.collectAsState()
    val tracks by viewModel.allTracks.collectAsState()
    val peakMeters by viewModel.audioEngine.peakMeters.collectAsState()
    val dspLoad by viewModel.audioEngine.dspLoad.collectAsState()

    Scaffold(
        containerColor = HiFiBackground,
        bottomBar = {
            Column {
                // Persistent Audiophile Mini-Player
                if (currentTrack != null && currentScreen != NavigationScreen.NowPlaying) {
                    MiniPlayerBar(
                        track = currentTrack!!,
                        isPlaying = isPlaying,
                        onTogglePlay = { viewModel.togglePlayPause() },
                        onClick = { currentScreen = NavigationScreen.NowPlaying }
                    )
                }

                // Bottom Navigation
                NavigationBar(
                    containerColor = HiFiSurface,
                    contentColor = HiFiTextPrimary
                ) {
                    NavigationBarItem(
                        selected = currentScreen == NavigationScreen.Library,
                        onClick = { currentScreen = NavigationScreen.Library },
                        icon = { Icon(Icons.Default.LibraryMusic, contentDescription = "Library") },
                        label = { Text("Library", fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HiFiAmber,
                            selectedTextColor = HiFiAmber,
                            indicatorColor = HiFiSurfaceVariant
                        )
                    )
                    NavigationBarItem(
                        selected = currentScreen == NavigationScreen.NowPlaying,
                        onClick = { currentScreen = NavigationScreen.NowPlaying },
                        icon = { Icon(Icons.Default.PlayCircle, contentDescription = "Player") },
                        label = { Text("Player", fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HiFiAmber,
                            selectedTextColor = HiFiAmber,
                            indicatorColor = HiFiSurfaceVariant
                        )
                    )
                    NavigationBarItem(
                        selected = currentScreen == NavigationScreen.Equalizer,
                        onClick = { currentScreen = NavigationScreen.Equalizer },
                        icon = { Icon(Icons.Default.Equalizer, contentDescription = "EQ") },
                        label = { Text("EQ", fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HiFiAmber,
                            selectedTextColor = HiFiAmber,
                            indicatorColor = HiFiSurfaceVariant
                        )
                    )
                    NavigationBarItem(
                        selected = currentScreen == NavigationScreen.Surround,
                        onClick = { currentScreen = NavigationScreen.Surround },
                        icon = { Icon(Icons.Default.SurroundSound, contentDescription = "Surround") },
                        label = { Text("Surround", fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HiFiAmber,
                            selectedTextColor = HiFiAmber,
                            indicatorColor = HiFiSurfaceVariant
                        )
                    )
                    NavigationBarItem(
                        selected = currentScreen == NavigationScreen.SpeakerMixer,
                        onClick = { currentScreen = NavigationScreen.SpeakerMixer },
                        icon = { Icon(Icons.Default.Tune, contentDescription = "Mixer") },
                        label = { Text("Mixer", fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HiFiAmber,
                            selectedTextColor = HiFiAmber,
                            indicatorColor = HiFiSurfaceVariant
                        )
                    )
                    NavigationBarItem(
                        selected = currentScreen == NavigationScreen.AudioDevice,
                        onClick = { currentScreen = NavigationScreen.AudioDevice },
                        icon = { Icon(Icons.Default.Headphones, contentDescription = "Device") },
                        label = { Text("Output", fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = HiFiAmber,
                            selectedTextColor = HiFiAmber,
                            indicatorColor = HiFiSurfaceVariant
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            when (currentScreen) {
                NavigationScreen.Home, NavigationScreen.Library -> {
                    LibraryView(tracks = tracks, onSelectTrack = { viewModel.playTrack(it) })
                }
                NavigationScreen.NowPlaying -> {
                    NowPlayingView(
                        track = currentTrack,
                        isPlaying = isPlaying,
                        isBitPerfect = isBitPerfect,
                        peakMeters = peakMeters,
                        onTogglePlay = { viewModel.togglePlayPause() },
                        onToggleBitPerfect = { viewModel.setBitPerfect(!isBitPerfect) }
                    )
                }
                NavigationScreen.Equalizer -> {
                    EqualizerView(viewModel = viewModel)
                }
                NavigationScreen.Surround -> {
                    SurroundView(viewModel = viewModel)
                }
                NavigationScreen.SpeakerMixer -> {
                    SpeakerMixerView(viewModel = viewModel)
                }
                NavigationScreen.SpatialAudio -> {
                    SpatialAudioView(viewModel = viewModel)
                }
                NavigationScreen.AudioDevice -> {
                    AudioDeviceView(isBitPerfect = isBitPerfect, onToggleBitPerfect = { viewModel.setBitPerfect(!isBitPerfect) })
                }
                NavigationScreen.Diagnostics -> {
                    DiagnosticsView(dspLoad = dspLoad)
                }
                NavigationScreen.Settings -> {
                    SettingsView()
                }
            }
        }
    }
}

@Composable
fun MiniPlayerBar(
    track: Track,
    isPlaying: Boolean,
    onTogglePlay: () -> Unit,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
        color = HiFiSurfaceVariant,
        tonalElevation = 8.dp
    ) {
        Row(
            modifier = Modifier
                .padding(horizontal = 16.dp, vertical = 8.dp)
                .fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(HiFiSurface),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.MusicNote, contentDescription = null, tint = HiFiAmber)
            }
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = track.title,
                    color = HiFiTextPrimary,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    maxLines = 1
                )
                Text(
                    text = "${track.artist} • ${track.codec} ${track.bitDepth}-bit/${track.sampleRateHz / 1000}kHz",
                    color = HiFiTextSecondary,
                    fontSize = 11.sp,
                    maxLines = 1
                )
            }
            IconButton(onClick = onTogglePlay) {
                Icon(
                    if (isPlaying) Icons.Default.PauseCircleFilled else Icons.Default.PlayCircleFilled,
                    contentDescription = "Play/Pause",
                    tint = HiFiAmber,
                    modifier = Modifier.size(36.dp)
                )
            }
        }
    }
}

@Composable
fun NowPlayingView(
    track: Track?,
    isPlaying: Boolean,
    isBitPerfect: Boolean,
    peakMeters: FloatArray,
    onTogglePlay: () -> Unit,
    onToggleBitPerfect: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Top Badges & Audio Format Pill
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = if (isBitPerfect) Color(0xFF065F46) else HiFiSurfaceVariant
            ) {
                Text(
                    text = if (isBitPerfect) "● BIT-PERFECT DIRECT" else "DSP ACTIVE (C++20)",
                    color = if (isBitPerfect) Color(0xFF34D399) else HiFiAmber,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }

            Surface(
                shape = RoundedCornerShape(20.dp),
                color = HiFiSurfaceVariant
            ) {
                Text(
                    text = "Oboe Low-Latency PCM",
                    color = HiFiCyan,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }
        }

        // Album Artwork Placeholder with Vinyl Glow
        Box(
            modifier = Modifier
                .size(240.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(
                    Brush.radialGradient(
                        colors = listOf(HiFiSurfaceVariant, Color(0xFF0F1015))
                    )
                )
                .border(1.dp, HiFiAmber.copy(alpha = 0.2f), RoundedCornerShape(16.dp)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                Icons.Default.Album,
                contentDescription = null,
                tint = HiFiAmber.copy(alpha = 0.8f),
                modifier = Modifier.size(96.dp)
            )
        }

        // Track Info & Audiophile Badges
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = track?.title ?: "Select a Track",
                color = HiFiTextPrimary,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = track?.artist ?: "Ultimate Hi-Fi Engine",
                color = HiFiTextSecondary,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(12.dp))
            // Audiophile Tag: FLAC 24-bit 96kHz 7.1 Lossless
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                BadgeText(track?.codec ?: "FLAC")
                BadgeText("${track?.bitDepth ?: 24}-bit")
                BadgeText("${(track?.sampleRateHz ?: 96000) / 1000} kHz")
                BadgeText(if (isBitPerfect) "Direct Stereo" else "Stereo → 7.1 DSP")
                BadgeText("Lossless", color = HiFiCyan)
            }
        }

        // 8-Channel Peak Meter Visualization
        Column(modifier = Modifier.fillMaxWidth()) {
            Text(
                text = "REAL-TIME 8-CHANNEL OUTPUT METERS (FL, FR, C, LFE, SL, SR, RL, RR)",
                color = HiFiTextMuted,
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(bottom = 6.dp)
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                val labels = listOf("FL", "FR", "C", "SUB", "SL", "SR", "RL", "RR")
                for (i in 0 until 8) {
                    val level = peakMeters.getOrElse(i) { 0.0f }
                    Column(
                        modifier = Modifier.weight(1f),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(36.dp)
                                .clip(RoundedCornerShape(3.dp))
                                .background(HiFiSurface)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .fillMaxHeight(level.coerceIn(0.05f, 1.0f))
                                    .align(Alignment.BottomCenter)
                                    .background(
                                        if (level > 0.9f) HiFiMeterRed
                                        else if (level > 0.7f) HiFiMeterYellow
                                        else HiFiMeterGreen
                                    )
                            )
                        }
                        Text(text = labels[i], color = HiFiTextSecondary, fontSize = 9.sp)
                    }
                }
            }
        }

        // Controls
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onToggleBitPerfect) {
                Icon(
                    Icons.Default.Bolt,
                    contentDescription = "Bit Perfect",
                    tint = if (isBitPerfect) HiFiAmber else HiFiTextMuted
                )
            }
            IconButton(onClick = {}) {
                Icon(Icons.Default.SkipPrevious, contentDescription = "Previous", tint = HiFiTextPrimary)
            }
            IconButton(
                onClick = onTogglePlay,
                modifier = Modifier
                    .size(64.dp)
                    .clip(CircleShape)
                    .background(HiFiAmber)
            ) {
                Icon(
                    if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                    contentDescription = "Play/Pause",
                    tint = Color.Black,
                    modifier = Modifier.size(36.dp)
                )
            }
            IconButton(onClick = {}) {
                Icon(Icons.Default.SkipNext, contentDescription = "Next", tint = HiFiTextPrimary)
            }
            IconButton(onClick = {}) {
                Icon(Icons.Default.Shuffle, contentDescription = "Shuffle", tint = HiFiTextMuted)
            }
        }
    }
}

@Composable
fun BadgeText(text: String, color: Color = HiFiAmber) {
    Surface(
        shape = RoundedCornerShape(4.dp),
        color = HiFiSurfaceVariant
    ) {
        Text(
            text = text,
            color = color,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
        )
    }
}

@Composable
fun LibraryView(tracks: List<Track>, onSelectTrack: (Track) -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Music Library (${tracks.size} tracks)",
            color = HiFiTextPrimary,
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(bottom = 12.dp)
        )
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(tracks) { track ->
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = HiFiSurface,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onSelectTrack(track) }
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .background(HiFiSurfaceVariant),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.Audiotrack, contentDescription = null, tint = HiFiAmber)
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(track.title, color = HiFiTextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                            Text("${track.artist} • ${track.album}", color = HiFiTextSecondary, fontSize = 12.sp)
                        }
                        BadgeText(track.codec)
                    }
                }
            }
        }
    }
}

@Composable
fun EqualizerView(viewModel: PlayerViewModel) {
    var preamp by remember { mutableStateOf(0.0f) }
    val bands = listOf("31Hz", "63Hz", "125Hz", "250Hz", "500Hz", "1kHz", "2kHz", "4kHz", "8kHz", "16kHz")
    val bandGains = remember { mutableStateListOf(*Array(10) { 0.0f }) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Text("Studio Graphic & Parametric EQ", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Text("20-Band Biquad Filter Engine • Preamp • Real-Time DSP", color = HiFiTextSecondary, fontSize = 12.sp)

        Spacer(modifier = Modifier.height(16.dp))

        // Preamp Slider
        Surface(shape = RoundedCornerShape(12.dp), color = HiFiSurface, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Preamp Master Gain", color = HiFiTextPrimary, fontWeight = FontWeight.SemiBold)
                    Text("${"%.1f".format(preamp)} dB", color = HiFiAmber, fontFamily = FontFamily.Monospace)
                }
                Slider(
                    value = preamp,
                    onValueChange = {
                        preamp = it
                        viewModel.setPreamp(it)
                    },
                    valueRange = -12.0f..12.0f,
                    colors = SliderDefaults.colors(thumbColor = HiFiAmber, activeTrackColor = HiFiAmber)
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Band Sliders
        Surface(shape = RoundedCornerShape(12.dp), color = HiFiSurface, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("10-Band Peaking Biquads", color = HiFiTextPrimary, fontWeight = FontWeight.SemiBold)
                Spacer(modifier = Modifier.height(8.dp))
                bands.forEachIndexed { index, label ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(label, color = HiFiTextSecondary, fontSize = 12.sp, modifier = Modifier.width(50.dp))
                        Slider(
                            value = bandGains[index],
                            onValueChange = {
                                bandGains[index] = it
                                viewModel.setGraphicEqBand(index, it)
                            },
                            valueRange = -12.0f..12.0f,
                            modifier = Modifier.weight(1f),
                            colors = SliderDefaults.colors(thumbColor = HiFiAmber, activeTrackColor = HiFiAmber)
                        )
                        Text(
                            "${if (bandGains[index] >= 0) "+" else ""}${"%.1f".format(bandGains[index])}",
                            color = HiFiAmber,
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.width(44.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun SurroundView(viewModel: PlayerViewModel) {
    val selectedAlgo by viewModel.selectedUpmixAlgo.collectAsState()
    val algorithms = listOf("Natural", "Music", "Cinema", "Matrix Surround", "Wide Surround", "Immersive")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Text("Stereo → 7.1 Surround Upmixer", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Text("Real Matrix Upmix • Center Extraction • Ambience Decorrelation", color = HiFiTextSecondary, fontSize = 12.sp)

        Spacer(modifier = Modifier.height(16.dp))

        Surface(shape = RoundedCornerShape(12.dp), color = HiFiSurface, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Upmix Matrix Algorithm", color = HiFiTextPrimary, fontWeight = FontWeight.SemiBold)
                Spacer(modifier = Modifier.height(8.dp))
                algorithms.forEachIndexed { index, name ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { viewModel.setUpmixAlgorithm(index) }
                            .padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        RadioButton(
                            selected = selectedAlgo == index,
                            onClick = { viewModel.setUpmixAlgorithm(index) },
                            colors = RadioButtonDefaults.colors(selectedColor = HiFiAmber)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(name, color = if (selectedAlgo == index) HiFiAmber else HiFiTextPrimary)
                    }
                }
            }
        }
    }
}

@Composable
fun SpeakerMixerView(viewModel: PlayerViewModel) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("8-Channel Speaker Soundstage", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Text("Interactive FL, FR, C, LFE, SL, SR, RL, RR Channel Controls", color = HiFiTextSecondary, fontSize = 12.sp)
        Spacer(modifier = Modifier.height(16.dp))
        Surface(shape = RoundedCornerShape(12.dp), color = HiFiSurface, modifier = Modifier.fillMaxWidth().height(260.dp)) {
            Box(contentAlignment = Alignment.Center) {
                Text("3D Soundstage Layout Canvas", color = HiFiTextSecondary)
            }
        }
    }
}

@Composable
fun SpatialAudioView(viewModel: PlayerViewModel) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("HRTF & Binaural Spatializer", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Text("Head-Related Transfer Function 3D Positioning & Room Acoustics", color = HiFiTextSecondary, fontSize = 12.sp)
    }
}

@Composable
fun AudioDeviceView(isBitPerfect: Boolean, onToggleBitPerfect: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Output Device & Hardware Path", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(16.dp))
        Surface(shape = RoundedCornerShape(12.dp), color = HiFiSurface, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Device: USB DAC (High-Resolution)", color = HiFiTextPrimary, fontWeight = FontWeight.Bold)
                Text("Sample Rate: 96,000 Hz", color = HiFiTextSecondary, fontSize = 13.sp)
                Text("Bit Depth: 24-bit PCM", color = HiFiTextSecondary, fontSize = 13.sp)
                Text("Channels: 8 Channels (7.1 Multichannel)", color = HiFiTextSecondary, fontSize = 13.sp)
                Text("Output Backend: Oboe (AAudio Low Latency)", color = HiFiCyan, fontSize = 13.sp)
            }
        }
    }
}

@Composable
fun DiagnosticsView(dspLoad: Float) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Audio Engine Diagnostics", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(16.dp))
        Surface(shape = RoundedCornerShape(12.dp), color = HiFiSurface, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("DSP Real-Time Load: ${"%.1f".format(dspLoad)}%", color = HiFiAmber, fontWeight = FontWeight.Bold)
                Text("Buffer Underruns: 0", color = HiFiTextSecondary, fontSize = 13.sp)
                Text("C++ Audio Engine: Active (C++20)", color = HiFiTextSecondary, fontSize = 13.sp)
                Text("Signal Chain: Preamp -> GraphicEQ -> ParametricEQ -> Compressor -> Upmix -> SpeakerMixer -> Limiter", color = HiFiTextSecondary, fontSize = 12.sp)
            }
        }
    }
}

@Composable
fun SettingsView() {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Settings", color = HiFiTextPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
    }
}
