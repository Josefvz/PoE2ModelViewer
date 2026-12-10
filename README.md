# PoE2 Model Viewer

View the 3D models of Path of Exile 2 in your browser: characters, monsters, NPCs, items, props and terrain.

Open the viewer: https://noniv.github.io/PoE2ModelViewer/

It reads the models from your own Path of Exile 2 install, on your computer. It doesn't upload or change any of your files, and this repository contains no game files.

This is an unofficial fan project. It isn't affiliated with or endorsed by Grinding Gear Games, who own Path of Exile 2 and its content.

## How to use it

1. Open the viewer in Chrome or Edge.
2. Click "Choose game folder…" and select your Path of Exile 2 folder. On Steam it's usually `C:\Program Files (x86)\Steam\steamapps\common\Path of Exile 2`.
3. If the browser asks to upload the files, accept. Nothing leaves your PC; this only lets the page read them. Listing the game's 60,000 or so files takes 10 to 30 seconds.
4. Pick a model from the list or search for one. The ↑ and ↓ keys move through the list.

Browsers don't remember folders under Program Files, so you'll choose the folder again on each visit.

## Search tips

- `characters four` lists the player characters with their full outfits. For example, `strintfour` is the Templar and `intfourb` is the Sorceress.
- `monsters` and `npc` find creatures and characters by folder name.
- The buttons under the search box filter by type: `.ao` for complete objects, `.sm` and `.fmt` for single models, `.tgt` for terrain tiles.

## Controls

| Input | Action |
|---|---|
| Left drag / right drag / wheel | Rotate / pan / zoom |
| Double-click | Focus on the clicked point |
| `F` | Frame the model |
| `T` `N` `W` | Textures, normal maps, wireframe |
| `K` `H` `G` | Skeleton, hidden helper parts, grid |
| `R` | Auto-rotate |
| `P` | Save a screenshot |
| `/` | Jump to search |

## Good to know

- Each object plays its default animation from the game files, and you can't pick other animations. Player characters stand in a T-pose.
- Particle effects and some shader effects, such as pulsing glows, aren't shown.
- You need a graphics card with BC7 texture support, which any recent PC has.
- The first visit needs an internet connection to load three.js and the decompressor.

## Support

If you enjoy the viewer, you can support it on [Ko-fi](https://ko-fi.com/noniv). It stays free and open source either way.

## Development

`index.html` is the whole app, with no build step. The Node scripts in `tools/` test it in a real Chrome:

```powershell
npm install
npm run serve        # serves index.html and your Bundles2 folder at http://127.0.0.1:8765
npm run smoke        # with serve running: loads random models and reports failures
npm run smoke -- metadata/characters/strint/strintfour.ao   # specific models, screenshots in tools/out/
npm run perf         # frame times and long tasks in the normal file:// setup
```

Set `POE2_DIR` if the game is installed somewhere else, and `CHROME_PATH` to use a different Chrome or Edge.

## Credits

- [three.js](https://github.com/mrdoob/three.js) renders the models (MIT).
- [ooz-wasm](https://github.com/SnosMe/ooz-wasm), a WebAssembly build of [ooz](https://github.com/powzix/ooz), decompresses the game files (GPL-3.0-or-later).
- The mesh, terrain and skeleton parsers follow [openPOE2](https://github.com/LakoMoor/openPOE2) (AGPL-3.0-only).
- The format notes in [POE2AssetBrowser](https://github.com/trappuss/POE2AssetBrowser) helped with materials and attachments.

## License

Copyright © 2026 Maksymilian Dendura. Released under the [GNU AGPL v3.0 only](LICENSE), without any warranty. The AGPL license comes from openPOE2, which the parsers are based on.
