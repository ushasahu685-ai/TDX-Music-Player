cmake_minimum_required(VERSION 3.22.1)

project("ultimate_audio_engine")

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find Oboe package from Prefab
find_package(oboe REQUIRED CONFIG)

# Include directories
include_directories(
    include
)

# Source files
set(SOURCE_FILES
    src/PcmBuffer.cpp
    src/Resampler.cpp
    src/Preamp.cpp
    src/GraphicEQ.cpp
    src/ParametricEQ.cpp
    src/Compressor.cpp
    src/Limiter.cpp
    src/StereoProcessor.cpp
    src/BassManager.cpp
    src/CenterExtractor.cpp
    src/SurroundExtractor.cpp
    src/UpmixEngine.cpp
    src/ChannelMatrix.cpp
    src/ChannelRouter.cpp
    src/SpeakerMixer.cpp
    src/HRTFProcessor.cpp
    src/SpatialProcessor.cpp
    src/RoomProcessor.cpp
    src/AudioOutput.cpp
    src/AudioEngine.cpp
    src/JniBridge.cpp
)

add_library(ultimate_audio_engine SHARED ${SOURCE_FILES})

target_link_libraries(ultimate_audio_engine
    PRIVATE
    oboe::oboe
    android
    log
    OpenSLES
    m
)

# Compiler optimization flags
target_compile_options(ultimate_audio_engine PRIVATE
    -O3
    -ffast-math
    -funroll-loops
    -fvisibility=hidden
)
