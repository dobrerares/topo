#!/bin/sh
set -eu
zig cc -target wasm32-freestanding -O3 -nostdlib -Wl,--no-entry -Wl,--strip-all \
  -Wl,--export=render -Wl,--export=terrain -Wl,--export=palette -Wl,--export=ink \
  -Wl,--export=pixels -Wl,--export=__heap_base src/render.c -o assets/render.wasm
