#ifndef SPIRTVOICE_METER_H
#define SPIRTVOICE_METER_H

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
    float peak;
    float rms;
} SpirtVoiceMeter;

SpirtVoiceMeter spirtvoice_measure(const float *samples, unsigned long count);

#ifdef __cplusplus
}
#endif

#endif
