package audiogo

import (
	"math"
	"testing"
)

func TestMeasure(t *testing.T) {
	got := Measure([]float32{1, -1, 0, 0})
	if got.Peak != 1 {
		t.Fatalf("peak = %v, want 1", got.Peak)
	}
	if math.Abs(got.RMS-math.Sqrt(0.5)) > 1e-9 {
		t.Fatalf("RMS = %v, want %v", got.RMS, math.Sqrt(0.5))
	}
}

func TestMeasureEmpty(t *testing.T) {
	if got := Measure(nil); got != (Meter{}) {
		t.Fatalf("empty input = %+v, want zero meter", got)
	}
}
