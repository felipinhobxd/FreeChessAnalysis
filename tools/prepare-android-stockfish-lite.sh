#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STOCKFISH_COMMIT="0d5dd7944f88c817c07a26bc4fb1905d5f9c46d6"
NDK_VERSION="27.2.12479018"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
if [[ -z "$ANDROID_SDK_ROOT" ]]; then
  echo "ANDROID_HOME or ANDROID_SDK_ROOT must point to the Android SDK." >&2
  exit 1
fi
NDK_HOME="${ANDROID_NDK_HOME:-$ANDROID_SDK_ROOT/ndk/$NDK_VERSION}"
TOOLCHAIN="$NDK_HOME/toolchains/llvm/prebuilt/linux-x86_64/bin"
if [[ ! -x "$TOOLCHAIN/aarch64-linux-android29-clang++" ]]; then
  echo "Android NDK $NDK_VERSION was not found at $NDK_HOME." >&2
  exit 1
fi
export PATH="$TOOLCHAIN:$PATH"

SOURCE="$WORK/stockfish.js"
echo "Fetching pinned Stockfish.js 19.0.1 source..."
git init -q "$SOURCE"
git -C "$SOURCE" remote add origin https://github.com/nmrugg/stockfish.js.git
git -C "$SOURCE" fetch --depth 1 origin "$STOCKFISH_COMMIT"
git -C "$SOURCE" checkout --detach -q FETCH_HEAD
ACTUAL_COMMIT="$(git -C "$SOURCE" rev-parse HEAD)"
if [[ "$ACTUAL_COMMIT" != "$STOCKFISH_COMMIT" ]]; then
  echo "Stockfish.js source commit does not match the pinned revision." >&2
  exit 1
fi

# Stockfish.js keeps a legacy WebAssembly entry-point call in main.cpp.
# Native UCIEngine is a unique_ptr in Stockfish 19; adapt only that call to
# the upstream Stockfish 19 form. No search/evaluation source is changed.
MAIN_CPP="$SOURCE/src/main.cpp"
if [[ "$(grep -Fc 'uci.loop();' "$MAIN_CPP")" -ne 1 ]]; then
  echo "Unexpected Stockfish.js main.cpp entry point; refusing an unreviewed patch." >&2
  exit 1
fi
sed -i 's/uci\.loop();/uci->loop();/' "$MAIN_CPP"
grep -Fq 'uci->loop();' "$MAIN_CPP"


echo "Downloading and validating the pinned Lite NNUE network..."
make -C "$SOURCE/src" net LITE_NET=yes
NETWORK="$SOURCE/src/nn-61e7af4bb97d.nnue"
if [[ ! -s "$NETWORK" ]]; then
  echo "The Stockfish Lite NNUE network was not downloaded." >&2
  exit 1
fi
NETWORK_SHA="$(sha256sum "$NETWORK" | cut -d ' ' -f1)"
if [[ "$NETWORK_SHA" != 61e7af4bb97d* ]]; then
  echo "The Lite NNUE network SHA-256 does not match its pinned filename." >&2
  exit 1
fi

JOBS="$(getconf _NPROCESSORS_ONLN 2>/dev/null || nproc)"
echo "Compiling Stockfish 19.0.1 Lite for ARM64 universal Android using $JOBS build jobs..."
make -C "$SOURCE/src" -j"$JOBS" ARCH=arm64-universal COMP=ndk OS=Android LITE_NET=yes build

ENGINE="$SOURCE/src/stockfish"
if [[ ! -s "$ENGINE" ]]; then
  echo "The native Stockfish Lite executable was not produced." >&2
  exit 1
fi
ENGINE_INFO="$(file -b "$ENGINE")"
if [[ "$ENGINE_INFO" != *"ELF 64-bit"* || "$ENGINE_INFO" != *"ARM aarch64"* ]]; then
  echo "The Stockfish Lite build is not an ARM64 ELF: $ENGINE_INFO" >&2
  exit 1
fi
readelf -h "$ENGINE" | grep -q 'Machine:.*AArch64'
readelf -h "$ENGINE" | grep -q 'Type:.*DYN'

JNI="$ROOT/android/app/src/main/jniLibs/arm64-v8a"
ASSETS="$ROOT/android/app/src/main/assets"
mkdir -p "$JNI" "$ASSETS"
install -m 0755 "$ENGINE" "$JNI/libstockfish-lite.so"
install -m 0644 "$NETWORK" "$ASSETS/nn-61e7af4bb97d.nnue"
install -m 0644 "$SOURCE/Copying.txt" "$ASSETS/Stockfish-Lite-Copying.txt"

echo "Native Stockfish Lite is ready:"
file "$JNI/libstockfish-lite.so"
sha256sum "$JNI/libstockfish-lite.so" "$ASSETS/nn-61e7af4bb97d.nnue"
