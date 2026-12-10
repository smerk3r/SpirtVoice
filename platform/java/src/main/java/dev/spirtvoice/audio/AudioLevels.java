package dev.spirtvoice.audio;

/** Immutable peak and RMS values for a block of mono PCM samples. */
public record AudioLevels(double peak, double rms) {
    public static AudioLevels measure(float[] samples) {
        if (samples == null || samples.length == 0) {
            return new AudioLevels(0.0, 0.0);
        }

        double peak = 0.0;
        double sumSquares = 0.0;
        for (float sample : samples) {
            double value = sample;
            peak = Math.max(peak, Math.abs(value));
            sumSquares += value * value;
        }
        return new AudioLevels(peak, Math.sqrt(sumSquares / samples.length));
    }
}
