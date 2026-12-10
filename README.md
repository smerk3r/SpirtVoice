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
