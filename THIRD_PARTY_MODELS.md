# Third-party model notices

## DeepFilterNet3

SpirtVoice's Windows build downloads the DeepFilterNet3 ONNX speech-enhancement model from the official Rikorose/DeepFilterNet repository at commit
`7b14b895fe7fc42cab72b4a4c1e49c982bd6404b`.

- Upstream: https://github.com/Rikorose/DeepFilterNet
- Model archive SHA-256: `c94d91f70911001c946e0fabb4aa9adc37045f45a03b56008cb0c8244cb63616`
- License: dual-licensed MIT OR Apache-2.0, at the user's option.
- Purpose: speech enhancement / background-noise reduction. This is not a voice-identity conversion model.
- The model is approximately 8 MB; it does not make the installer 1 GB.

The build verifies the archive SHA-256 before extracting model files. The model's upstream license files and attribution must accompany any redistribution. See the upstream repository for the complete license texts and notices.
