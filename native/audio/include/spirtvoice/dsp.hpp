#pragma once
#include <span>

namespace spirtvoice::audio {
// Applies a linear gain to interleaved or mono float samples in-place.
void apply_gain(std::span<float> samples, float gain) noexcept;
// A lightweight soft clipper to reduce harsh digital clipping.
void soft_clip(std::span<float> samples, float drive = 1.0F) noexcept;
}
