# Third-party notices

## Stockfish 19

The Android APK includes the unmodified official Stockfish 19 ARM64 universal Android executable, distributed under the GNU General Public License version 3 (GPL-3.0-or-later).

- Copyright: Stockfish developers
- Official source release: https://github.com/official-stockfish/Stockfish/tree/sf_19
- Exact source commit: https://github.com/official-stockfish/Stockfish/commit/edb0d9db6731067ec50ce619ff372b463bc4dd5d
- Official binary archive: https://github.com/official-stockfish/Stockfish/releases/download/sf_19/stockfish-android-arm64-universal.tar.gz
- Upstream archive SHA-256: \`ebb24051aa4a222b4daaf049b882ecf1163d370c128fe02316602643f4d5e426\`
- License: [Stockfish-Copying.txt](Stockfish-Copying.txt)

The binary is fetched from the official Stockfish release and verified against the SHA-256 digest above before it is packaged. It is not patched or modified by this project.

The complete corresponding Stockfish source for the distributed version is available from the exact upstream source commit linked above. The license terms grant recipients the rights described in GPLv3, including the right to receive, modify and redistribute the covered work in accordance with that license.


## Stockfish 19.0.1 Lite (native ARM64)

The Android Lite executable is compiled from the pinned Stockfish.js source release. The universal binary runtime-dispatches between ARMv8 and ARMv8 DotProd CPU implementations. The engine implementation remains the upstream C++ search/evaluation code, compiled with the upstream Lite configuration and small NNUE network. The build script applies one guarded entry-point compatibility edit in `main.cpp` (`uci.loop()` to `uci->loop()`) because native Stockfish 19 constructs `UCIEngine` as a `std::unique_ptr`; this does not alter search or evaluation.

- Upstream project: https://github.com/nmrugg/stockfish.js/tree/v19.0.1
- Exact source commit: https://github.com/nmrugg/stockfish.js/commit/0d5dd7944f88c817c07a26bc4fb1905d5f9c46d6
- Build configuration: `ARCH=arm64-universal COMP=ndk OS=Android LITE_NET=yes`
- Engine source license: GNU General Public License version 3 (GPL-3.0-or-later); the upstream `Copying.txt` is bundled as `Stockfish-Lite-Copying.txt`.
- Network file: `nn-61e7af4bb97d.nnue`
- The upstream build script validates the network SHA-256 against its pinned filename. The network is distributed by the Stockfish network repository under CC0: https://github.com/official-stockfish/networks

The complete corresponding source revision is publicly available at the exact commit linked above. The APK build workflow packages the matching GPL license text.
