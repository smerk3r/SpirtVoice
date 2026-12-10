#include "spirtvoice_meter.h"
#include <math.h>

SpirtVoiceMeter spirtvoice_measure(const float *samples, unsigned long count) {
    SpirtVoiceMeter result = {0.0f, 0.0f};
    if (samples == 0 || count == 0) return result;

    double sum = 0.0;
    for (unsigned long i = 0; i < count; ++i) {
        float value = samples[i];
        float magnitude = fabsf(value);
        if (magnitude > result.peak) result.peak = magnitude;
        sum += (double)value * (double)value;
    }
    result.rms = (float)sqrt(sum / (double)count);
    return result;
}
