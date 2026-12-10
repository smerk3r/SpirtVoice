# SpirtVoice language map

This document maps source languages to real responsibilities. A language appearing in GitHub's language statistics does not mean that its module is already connected to the live audio pipeline.

| Language | Responsibility | Current status |
|---|---|---|
| JavaScript | Electron app behavior and UI integration | App layer |
| HTML | Application view structure | App layer |
| CSS | Themes and layout | App layer |
| C | Small portable audio-meter primitive | Source module |
| C++ | Native DSP primitives | Source module |
| Rust | Safe DSP primitives and tests | Source module |
| C# | Windows audio endpoint discovery via NAudio | Platform module |
| Python | Consent-aware AI task validation | Service foundation |
| Go | Audio level utility package and tests | Service utility |
| Java | JVM audio-level utility | Platform utility |
| Kotlin | Android audio-level utility | Platform utility |
| Swift | macOS Core Audio device model | Platform model |

## Integration status

The additional language modules are foundations and examples, not a finished real-time voice changer. They are not yet wired together or called by the Electron audio pipeline. A production virtual microphone still needs platform-specific driver/routing work and end-to-end testing.
