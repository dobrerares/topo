#!/bin/sh
set -eu
zig cc -target wasm32-freestanding -msimd128 -mnontrapping-fptoint -O3 -nostdlib -Wl,--no-entry -Wl,--strip-all \
  -Wl,--export=render -Wl,--export=terrain -Wl,--export=palette -Wl,--export=ink \
  -Wl,--export=pixels -Wl,--export=__heap_base -Wl,--export=shadeRow src/render.c -o assets/render.wasm
chmod 644 assets/render.wasm
