package audiogo

import "math"

// Meter contains normalized peak and RMS levels for a mono sample block.
type Meter struct {
	Peak float64 `json:"peak"`
	RMS  float64 `json:"rms"`
}

// Measure calculates peak and RMS without modifying the input samples.
func Measure(samples []float32) Meter {
	if len(samples) == 0 {
		return Meter{}
	}

	var peak, sumSquares float64
	for _, sample := range samples {
		value := float64(sample)
		magnitude := math.Abs(value)
		if magnitude > peak {
			peak = magnitude
		}
		sumSquares += value * value
	}
	return Meter{Peak: peak, RMS: math.Sqrt(sumSquares / float64(len(samples)))}
}
