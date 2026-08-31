package com.example.ultimatemusicplayer

import org.junit.Test
import org.junit.Assert.*

class DspUnitTest {
    @Test
    fun testBiquadGainCalculation() {
        val gainDb = 6.0f
        val linearGain = Math.pow(10.0, (gainDb / 20.0).toDouble()).toFloat()
        assertEquals(1.9952623f, linearGain, 0.001f)
    }

    @Test
    fun testChannelAllocation() {
        val channelLabels = listOf("FL", "FR", "C", "LFE", "SL", "SR", "RL", "RR")
        assertEquals(8, channelLabels.size)
        assertEquals("LFE", channelLabels[3])
    }
}
