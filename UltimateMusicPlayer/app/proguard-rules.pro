# Room Database rules
-keep class androidx.room.** { *; }
-dontwarn androidx.room.**

# JNI & C++ Audio Engine rules
-keepclasseswithmembernames class com.example.ultimatemusicplayer.engine.NativeAudioEngine {
    native <methods>;
}

# Media3 rules
-keep class androidx.media3.** { *; }
-dontwarn androidx.media3.**

# Keep entities and DTOs
-keep class com.example.ultimatemusicplayer.data.model.** { *; }
