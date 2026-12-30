# VLC's engine

`libvlc.js` and `libvlc.wasm` are VLC, built from its own source for the browser on 30 December 2026. As a whole they are under the GPL, version 2 or later: see [recipe/COPYING](recipe/COPYING). [recipe/LICENSE](recipe/LICENSE) says which parts are under what.

Its source, all of it:

- VLC itself, from `https://code.videolan.org/videolan/vlc.git`, at the commit in `VLC_COMMIT`.
- `recipe/`: the 33 patches, the small modules in C, and the scripts that build and link it. They are copied unchanged from [libvlc-wasm](https://github.com/lucasgelfond/libvlc-wasm), tag v0.2.1, commit 9f9f9c947c46454144456cf363ccd6b87c6e8bbc.
- The libraries it uses. VLC's own build fetches them and checks each against VLC's list. `SOURCES.sha256` has the name and the hash of each one that was fetched.

## To build it again

It takes about 15 minutes, in Docker, with Emscripten 6.0.0. In a copy of `recipe/`, run `./build.sh`. The engine comes out in `packages/core/wasm`. It will not be the same to the byte, because the date is in it.

This one was compiled with the internet off, and with nothing of the computer mounted:

1. `docker build -t lj-vlc-build:0.2.1 build`.
2. With a network, and a volume at `/cache`: put VLC at that commit in `/cache/vlc`, and the recipe in `/cache/work`. Run `build-vlc.sh` up to "running extras", for the patches.
3. Still with a network, run a copy of VLC's `extras/package/wasm-emscripten/build.sh` with `make` changed to `make fetch`, and `emmake make list` to `emmake make fetch; exit 0`. Then, in `contrib/contrib-emscripten`, `emmake make .sum-gcrypt .sum-lua`, which that leaves out. Then `pip download -d /cache/wheels "setuptools<81" wheel "flit_core<4"`.
4. With `--network none`, `PIP_NO_INDEX=1`, `PIP_FIND_LINKS=/cache/wheels`, and `/work` a link to `/cache/work`, run `build-vlc.sh`, then `link.sh`.

After a new build, change its hashes in `release/src/vlc-parts.ts`, and run every check.
