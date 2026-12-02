# CLAUDE.md

Notes for Claude Code sessions working on this repo.

## What this is

**PoE2 Model Viewer**: an unofficial, single-file web page (`index.html`) that reads the 3D models of a locally installed **Path of Exile 2** and shows them with three.js. The owner is Maksymilian Dendura (GitHub `Noniv`); the repo is https://github.com/Noniv/PoE2ModelViewer. The goal is appreciating the game's art direction.

## Ground rules from the owner

- **One file, no build step.** All app code lives in `index.html`. Libraries come from jsDelivr via the import map, pinned to exact versions: `three@0.170.0` and `ooz-wasm@2.0.0`. Don't add a bundler or framework.
- **Opening the game: one "Choose game folder…" button, nothing else.** The owner removed the path text field, "Copy path", "Remember folder"/"Reopen", and drag-and-drop. A typed path can't be used by a web page, so showing one only confuses users. Don't bring these back.
- **Never fabricate data.** If positioning, animation or material info is missing, find it in the game files or leave the result as-is and say so. The owner explicitly does not want made-up numbers.
- **Never commit game files**, extracted assets, or screenshots of game art.
- **Don't push** unless the owner asks in that session. Committing is fine when asked. Author identity: `Maksymilian Dendura` (global git config).
- Licensing: **AGPL-3.0-only**, because the parsers are derived from openPOE2 (AGPL-3.0-only). Keep the license header at the top of `index.html`, the About & credits dialog, `README.md` and `LICENSE` consistent. Credit any new third-party code or format source in all three.

## Layout of index.html

Sections are separated by `/* ==== … ==== */` banner comments, in this order:

1. **Helpers**: `decodeText` (UTF-16LE with or without BOM, or UTF-8), the `F16` half-float table, `murmur64a` (BigInt), and the `Cur` byte reader.
2. **Mesh formats**: `parseDolm` (shared geometry block), `parseSmd`, `parseFmt`, `parseTgm`.
3. **Text formats**: `parseSm`, `parseTgt`, `parseAoText` (block/key parser), `parseMat`.
4. **`.ast`**: `parseAst` (bones plus clip headers; v8+ clip data is in a nested bundle, v6/v7 is inline) and `astTracks`.
5. **`.dds`**: `parseDds`, which returns mip levels.
6. **Storage**: `S` (the `File` map from the folder input, or `?src=` URL mode), `readRange`, `bundleInfo`, `readBundle` (decodes only the needed 256 KB blocks, with an LRU block cache).
7. **Index**: `loadIndex` parses `_.index.bin`, builds an open-addressing hash table over the file records (`lookup(path)`), and generates only the paths the list needs (`.ao .sm .fmt .tgt`, plus `.ast` grouped by folder).
8. **Folder selection and the loader popup**: `pickFolder`, `useFileList`, `start`, and the loader functions (`loaderShow`/`loaderStep`/`loaderHide`).
9. **Model list**: virtualized tree and search (`LIST`, `rebuildList`, `renderList`, keyboard navigation).
10. **Three.js scene**: renderer, lights, the `OPT` toggles, the render loop, and `NATIVE_TO_THREE`.
11. **Textures and materials**: `ddsToTexture`, `loadTexture`, `getMaterial`, `applyMatOptions`, `patchNormalMap`.
12. **Geometry and skeletons**: `addMeshParts` (one Mesh/SkinnedMesh per shape, with shared attributes), `buildSkeleton`, `guessSkeleton`.
13. **Loaders**: `loadFmt`, `loadSm`, `loadTgt`, `resolveAo` (cached, merges the `extends` chain), `loadAo` (attachments, sockets, base player rig).
14. **Load/unload**: `loadModel` (sequence token, bind, `compileAsync`, swap), `frameModel`.
15. **Animation**: animation sets (built-in clips plus copies of the same rig in subfolders), `buildClip` (retargets by bone name), `playAttachmentClips`, and `syncTimeUI` (throttled).
16. **Info panel, toolbar, shortcuts, startup.** `window.__viewer` exposes `loadModel`, `IDX`, `MODEL` and `playClip` for the test tools.

## Game data facts (verified against the install, Dec 2026)

- **Storage**: `Bundles2/_.index.bin` plus `*.bundle.bin`. A bundle has a 60-byte header, then u32 block sizes, then Oodle blocks of 256 KB each. `ooz-wasm` decodes all of them.
- **Path hash**: MurmurHash64A, seed `0x1337b33f`, over the lower-case path. All index paths are lower case.
- **Index**: ~65k bundles and ~4.3M files. Most entries are shader caches with no extension.
- **Coordinates**: native space is −Z up, −Y forward, **left-handed** (checked with the L/R shoulder and foot bones). The model root uses `NATIVE_TO_THREE` = (x, −z, −y), a mirror; three.js flips the winding automatically.
- **Bone matrices** in `.ast` are parent-local, and `Matrix4.fromArray` reads them correctly as column-major.
- **Normals** are signed int8/127. Older `.fmt` and `.smd` v1/v2 files store them biased by 128; `readVertices` detects which by checking vector length.
- **Normal maps** are often packed RG plus gloss/AO, so `patchNormalMap` rebuilds Z from XY.
- **`.tgt` sub-tiles** are `<root>_c{col}r{row}.tgm`, but 1×1 tiles use plain `<root>.tgm`.
- **Attachments**:
  - `attached_object = "<bone|socket|<root>> path.ao [alias X]"`.
  - The child `.ao` can override its pin point with `attach_bone_override = "chest_jntBnd"` (necklaces etc.); its rig is authored relative to that bone.
  - Sockets come from `ClientAnimationController` (`socket` / `parent` / `translation`).
  - Bone names are also matched loosely (`spine1` → `spine_1_jntBnd`).
- **Worn items** (`metadata/items/armours/…`, `metadata/characters/…`) have no skeleton of their own. They use the player base rig from `Metadata/Characters/Character.ao` → `Art/Models/CharactersFour/OneRig.ast`, including that file's sockets.
- **Player animations**: copies of `onerig.ast` under `art/models/charactersfour/animations/<move>/` hold the move sets. Attached rigs play their `default_animation`, or an idle, or their first clip.
- **`.ast` v6/v7 clips are inline**: `[tracks][?][fps][flags][nameLen] name`, then the same track records as v8+. All 4,504 such files parse exactly to EOF.
- **Characters**: `metadata/characters/<attr>/<attr>four.ao` and `…fourb.ao` are the current classes. `strdexint/strdexintfourloginscene.ao` is the Scion. The plain `<attr>.ao` files are old low-poly models.

## Performance gotchas (all measured)

- **Chrome blocks `showDirectoryPicker` under `Program Files`**, so the app uses `<input webkitdirectory>`.
- **Clear the folder input right after reading it** (`$('#dirInput').value = ''` in `useFileList`). Otherwise Chrome stores every file path in the page state and re-sends ~66 MB to the browser process whenever a form control changes, freezing the whole browser.
- **Never write form controls every frame.** `syncTimeUI` is throttled to ~10 Hz and only writes changed values. The timeline slider is a form control.
- **Shaders**: `renderer.debug.checkShaderErrors = false`, plus `renderer.compileAsync` before a model is shown.
- **Folder selection**: Chrome itself blocks the page for ~6 s while building the ~60k-entry FileList. The loader popup only animates `transform`/`opacity`, so the compositor keeps it moving during that block (verified with a trace: 120 fps). The popup appears only after the dialog closes (focus regained or `document.hasFocus()` polling), never while the user is still choosing.

## Testing

```powershell
npm install
npm run serve                     # background: serves index.html + Bundles2 at :8765 (?src= mode)
npm run smoke                     # random models per type; exit code 1 on failures/page errors
npm run smoke -- <path> [<path>]  # specific files with screenshots in tools/out/
npm run perf                      # headful Chrome, file:// + folder input; fps and long tasks
```

- `tools/config.mjs` holds the paths; override with `POE2_DIR` and `CHROME_PATH`. The owner's machine: Steam install under `C:\Program Files (x86)`, Chrome, RTX 5070 Ti.
- Baseline (Dec 2026): smoke had 0 failures over hundreds of models. Perf was ~120 fps for every scene, with no long tasks after loading.
- Headless can't exercise the native folder dialog or Chrome's "Upload N files?" prompt. Tests set the folder with `uploadFile` on `#dirInput` (puppeteer), or use `page.waitForFileChooser()` with `chooser.accept([...])`.
- Huge Chrome traces (>512 MB) can't be passed to `JSON.parse`. Trace files have one event per line, so stream them line by line.

## Ideas not done yet

- Particle effects (`.pet`/`.epk`) and shader-graph effects are not rendered.
- Class-specific attachment clips (e.g. Heartseeker's `dex_battle` vs `str_battle`, chosen by script in the `.ao`): the viewer plays the first clip.
- Item and monster display names from `.datc64` tables (see POE2AssetBrowser's docs/FORMATS.md §9).
