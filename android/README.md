# Move by Move for Android

The Android app wraps the production Move by Move website:

- https://freechessanalysis.vercel.app/analysis

## Analysis engines

### Lite (default)

On compatible devices, the **Lite** profile prefers a native Stockfish 19.0.1 Lite build:

- Android 10 (API 29) or newer
- 64-bit ARM (`arm64-v8a`)
- The native Lite executable and its pinned small NNUE network are bundled in the APK.

The native engine is compiled from the pinned [Stockfish.js 19.0.1 source](https://github.com/nmrugg/stockfish.js/tree/v19.0.1) using the upstream `LITE_NET=yes` configuration. It retains the small Lite feature set and `nn-61e7af4bb97d.nnue` network. It runs directly on the phone CPU and uses up to the available logical cores minus one, leaving one core available for Android and the interface. Hash memory adapts to the device's reported RAM and is capped at 256 MB.

On Android without native ARM64 support, Lite falls back to the multithreaded Stockfish 19 Lite WebAssembly build when cross-origin isolation and `SharedArrayBuffer` are available. Otherwise it uses the SHA-256-verified single-threaded Lite build.

### Full

The **Full** profile continues to prefer the official Stockfish 19 ARM64 universal Android executable on compatible devices. It uses the phone CPU directly, supports multiple UCI threads and receives an adaptive Hash size. The executable is packaged as `libstockfish.so` and launched from Android's read-only native library directory.

### Economy

The **Economy** profile uses the single-threaded Lite build with a smaller Hash and reduced search limits. This mode is intended for devices where lower memory and heat use matters more than full analysis depth. For a full game review, the standard Lite profile keeps the requested depth and MultiPV while distributing the search across the native engine threads.

The site itself remains independent of Android code. An internet connection is still required to load the website and download WebAssembly fallbacks. Local studies and preferences live in the app's WebView storage and are separate from Chrome's browser storage.

## Native Stockfish provenance

Full engine:

- Official release: https://github.com/official-stockfish/Stockfish/releases/tag/sf_19
- Corresponding source: https://github.com/official-stockfish/Stockfish/tree/sf_19
- Download: `stockfish-android-arm64-universal.tar.gz`
- SHA-256: `ebb24051aa4a222b4daaf049b882ecf1163d370c128fe02316602643f4d5e426`

Lite engine:

- Pinned source: https://github.com/nmrugg/stockfish.js/tree/v19.0.1
- Source commit: `0d5dd7944f88c817c07a26bc4fb1905d5f9c46d6`
- Build configuration: `ARCH=arm64-universal COMP=ndk OS=Android LITE_NET=yes`
- Network: `nn-61e7af4bb97d.nnue`

The Lite engine is compiled from upstream C++ source, not rewritten in C or Rust. The build applies one guarded native-entry-point compatibility edit (`uci.loop()` to `uci->loop()`) required by the upstream `unique_ptr` interface; search, evaluation, and NNUE code are not changed. This avoids introducing a different engine or losing strength through an unvalidated port. See `THIRD_PARTY_NOTICES.md` for licenses and attribution.

## Build

Requirements: JDK 17, Android SDK Platform 35, Android Build Tools 35.0.0, Gradle 8.9 and Android NDK 27.2.12479018.

Prepare the verified native engines, then build:

```sh
bash tools/prepare-android-stockfish.sh
bash tools/prepare-android-stockfish-lite.sh
bash tools/prepare-android-abi-stubs.sh
cd android
gradle --no-daemon :app:assembleRelease
```

The APK is written to `app/build/outputs/apk/release/app-release.apk`.

## Versioning and releases

Update `version.txt` for each Android release using `MAJOR.MINOR.PATCH`. The Gradle build derives Android's version code from those three numbers. Merging Android changes into `main` runs the Android workflow, builds and verifies both native engines, checks that the Lite NNUE is packaged, and publishes the APK to GitHub Releases.

The current workflow uses the GitHub runner's temporary debug signing key. This is suitable for direct sideload testing but does not provide a stable update-signing identity. Before relying on seamless in-place updates, configure a private, persistent Android release keystore in GitHub Actions secrets. Never commit a release keystore or its password to this public repository.

This sideloaded APK is not a Google Play release.
