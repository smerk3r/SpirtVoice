# SpirtVoice

SpirtVoice is an original cross-platform desktop voice changer project for Windows 10/11, Linux, and macOS.

## Project status

This repository starts with the desktop application foundation and a working UI prototype. Real-time microphone capture and local audio effects are included in the initial app. System-wide virtual microphone drivers and AI voice conversion require platform-specific native components and a model/runtime backend; they are not represented as complete until implemented and tested.

## Development

- Node.js 20+
- npm

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run dist
```

The Windows installer target is named `SpirtVoice-Setup.exe`. GitHub Actions builds Windows, Linux, and macOS artifacts.

## Privacy and consent

Custom voice uploads are intended only for voices the uploader owns or has explicit permission to use. The initial prototype validates media duration and keeps the selected file local; it does not train or clone a voice model. AI voice conversion will require a separately configured inference backend and explicit consent flow.

## License

See LICENSE.


## Multi-language architecture

The repository now includes source modules in several languages, each with a specific role:

| Language | Intended role |
|---|---|
| JavaScript | Electron desktop shell, UI state, app integration |
| HTML/CSS | Application interface and styling |
| C++ | Low-level native audio DSP primitives |
| Rust | Safe cross-platform DSP library primitives |
| C# | Windows audio endpoint discovery through NAudio |
| Python | AI/audio task validation and future local inference integration |

### Native module status

- C++ and Rust currently contain working gain and soft-clipping primitives.
- The C# Windows project enumerates active capture and playback endpoints.
- The Python package validates supported audio files and requires explicit permission before accepting a voice task.
- These modules are source foundations and are **not yet connected to the Electron audio pipeline**. The AI inference runtime and system-wide virtual microphone driver are not implemented yet.

### Run module checks

Rust DSP tests:

```bash
cd engine/rust
cargo test
```

C++ DSP library:

```bash
cmake -S native/audio -B native/audio/build
cmake --build native/audio/build
```

Python package check:

```bash
cd ai-service
python -c "from spirtvoice_ai.tasks import describe_backend; print(describe_backend())"
```
