#include "spirtvoice/dsp.hpp"
#include <algorithm>
#include <cmath>

namespace spirtvoice::audio {
void apply_gain(std::span<float> samples, float gain) noexcept {
    gain = std::clamp(gain, 0.0F, 8.0F);
    for (float& sample : samples) sample *= gain;
}
void soft_clip(std::span<float> samples, float drive) noexcept {
    drive = std::clamp(drive, 0.1F, 10.0F);
    for (float& sample : samples) sample = std::tanh(sample * drive);
}
}
