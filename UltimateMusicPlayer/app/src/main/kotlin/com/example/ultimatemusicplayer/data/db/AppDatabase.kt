package com.example.ultimatemusicplayer.data.db

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.example.ultimatemusicplayer.data.model.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        Track::class,
        Artist::class,
        Album::class,
        Genre::class,
        Playlist::class,
        PlaylistTrack::class,
        Folder::class,
        Favorite::class,
        PlaybackHistory::class,
        EqualizerPreset::class,
        AudioDevice::class,
        DSPPreset::class
    ],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun trackDao(): TrackDao
    abstract fun albumDao(): AlbumDao
    abstract fun artistDao(): ArtistDao
    abstract fun playlistDao(): PlaylistDao
    abstract fun favoriteDao(): FavoriteDao
    abstract fun presetDao(): PresetDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "ultimate_music_player_db"
                ).addCallback(DatabaseCallback(scope)).build()
                INSTANCE = instance
                instance
            }
        }

        private class DatabaseCallback(
            private val scope: CoroutineScope
        ) : RoomDatabase.Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                super.onCreate(db)
                INSTANCE?.let { database ->
                    scope.launch(Dispatchers.IO) {
                        populateDefaultPresets(database.presetDao())
                    }
                }
            }

            suspend fun populateDefaultPresets(presetDao: PresetDao) {
                val defaultGains = "[0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]"
                val rockGains = "[4.5, 3.5, 2.0, 0.0, -1.0, -1.5, 0.0, 1.5, 3.0, 4.0, 4.5, 4.0, 3.5, 3.0, 2.5, 3.0, 3.5, 4.0, 4.5, 4.5]"
                val bassGains = "[6.0, 5.5, 5.0, 4.0, 3.0, 2.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]"
                val jazzGains = "[3.0, 2.5, 1.5, 1.5, 0.5, 0.0, 0.0, 0.0, 1.0, 2.0, 2.5, 3.0, 2.5, 2.0, 1.5, 1.0, 1.5, 2.0, 2.5, 2.5]"

                presetDao.insertEqPreset(EqualizerPreset("Flat", false, 0.0f, defaultGains))
                presetDao.insertEqPreset(EqualizerPreset("Rock", false, 0.0f, rockGains))
                presetDao.insertEqPreset(EqualizerPreset("Bass Boost", false, -2.0f, bassGains))
                presetDao.insertEqPreset(EqualizerPreset("Jazz", false, 0.0f, jazzGains))

                presetDao.insertDspPreset(DSPPreset("Studio 7.1", false, "Flat", true, 2, 8, 80.0f, false, 0))
                presetDao.insertDspPreset(DSPPreset("Immersive Cinema", false, "Rock", true, 2, 8, 100.0f, true, 1))
                presetDao.insertDspPreset(DSPPreset("Concert Hall", false, "Jazz", true, 1, 6, 80.0f, true, 2))
            }
        }
    }
}
