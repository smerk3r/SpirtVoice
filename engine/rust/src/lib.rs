//! Small, safe DSP primitives. The desktop app can later call this crate
//! through a native bridge once the audio pipeline is integrated.

/// Apply gain to a sample buffer, clamping the gain to a safe range.
pub fn apply_gain(samples: &mut [f32], gain: f32) {
    let gain = gain.clamp(0.0, 8.0);
    for sample in samples {
        *sample *= gain;
    }
}

/// Soft-clip a sample buffer using tanh.
pub fn soft_clip(samples: &mut [f32], drive: f32) {
    let drive = drive.clamp(0.1, 10.0);
    for sample in samples {
        *sample = (*sample * drive).tanh();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gain_changes_samples() {
        let mut data = [0.25, -0.5];
        apply_gain(&mut data, 2.0);
        assert_eq!(data, [0.5, -1.0]);
    }

    #[test]
    fn clip_stays_bounded() {
        let mut data = [100.0, -100.0];
        soft_clip(&mut data, 1.0);
        assert!(data.iter().all(|v| v.abs() <= 1.0));
    }
}
