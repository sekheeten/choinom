#!/usr/bin/env bash
# Builds the Mongolian eSpeak NG voice into src/engine/wasm/ (espeak.mjs + espeak.wasm).
# Needs: git, cmake, a C compiler, and an activated emsdk (emcc, emcmake) on PATH.
# Run from the repository root:  bash voice/build.sh
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
commit="$(tr -d '[:space:]' < "$root/voice/ESPEAK_COMMIT")"
work="$root/.voice-build"
src="$work/src"
out="$root/src/engine/wasm"
jobs="$(nproc 2>/dev/null || echo 4)"

mkdir -p "$work" "$out"
if [ "$(git -C "$src" rev-parse HEAD 2>/dev/null || true)" != "$commit" ]; then
	rm -rf "$src"
	git init -q "$src"
	git -C "$src" fetch -q --depth 1 https://github.com/btseee/espeak-ng.git "$commit"
	git -C "$src" checkout -q FETCH_HEAD
fi

echo "== native build (compiles the voice data)"
cmake -S "$src" -B "$work/native" -DENABLE_TESTS=OFF -DUSE_MBROLA=OFF -DUSE_LIBPCAUDIO=OFF -DUSE_LIBSONIC=OFF > /dev/null
cmake --build "$work/native" -j "$jobs" > "$work/native.log"

echo "== pick the data the mn voice needs (+ English, which mn uses for Latin words)"
built="$work/native/espeak-ng-data"
data="$work/data/espeak-ng-data"
rm -rf "$work/data"
mkdir -p "$data/lang/xgn" "$data/lang/gmw" "$data/voices/!v"
cp "$built"/{phontab,phonindex,phondata,intonations,mn_dict,en_dict} "$data/"
cp "$built/lang/xgn/mn" "$data/lang/xgn/"
cp "$built/lang/gmw/en" "$data/lang/gmw/"
cp "$built/voices/!v/f3" "$data/voices/!v/"

echo "== emscripten build of libespeak-ng"
emcmake cmake -S "$src" -B "$work/em" -DBUILD_SHARED_LIBS=OFF -DUSE_ASYNC=OFF -DUSE_MBROLA=OFF \
	-DUSE_LIBSONIC=OFF -DUSE_LIBPCAUDIO=OFF -DENABLE_TESTS=OFF -DCOMPILE_INTONATIONS=OFF > /dev/null
cmake --build "$work/em" -j "$jobs" --target espeak-ng > "$work/em.log"

echo "== link"
# glue.c is C; the speech player inside libespeak-ng is C++, so link with em++.
emcc -O3 -c "$root/voice/glue.c" -I "$src/src/include" -o "$work/glue.o"
em++ -O3 "$work/glue.o" \
	"$work/em/src/libespeak-ng/libespeak-ng.a" \
	"$work/em/src/ucd-tools/libucd.a" \
	"$work/em/src/speechPlayer/libspeechPlayer.a" \
	--embed-file "$data@/espeak-ng-data" \
	-sMODULARIZE -sEXPORT_ES6 -sEXPORT_NAME=createEspeak \
	-sENVIRONMENT=web,worker,node -sALLOW_MEMORY_GROWTH \
	-sEXPORTED_RUNTIME_METHODS=cwrap,HEAP16,HEAP32 \
	--emit-tsd espeak.d.mts \
	-o "$out/espeak.mjs"

ls -l "$out"
