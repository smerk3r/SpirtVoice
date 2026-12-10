package dev.spirtvoice.audio

import kotlin.math.abs
import kotlin.math.sqrt

data class AudioLevels(val peak: Float, val rms: Float)

/** Calculates level information for a mono PCM block without changing it. */
fun measureAudio(samples: FloatArray): AudioLevels {
    if (samples.isEmpty()) return AudioLevels(0f, 0f)

    var peak = 0f
    var sumSquares = 0.0
    for (sample in samples) {
        peak = maxOf(peak, abs(sample))
        sumSquares += sample.toDouble() * sample.toDouble()
    }
    return AudioLevels(peak, sqrt(sumSquares / samples.size).toFloat())
}
