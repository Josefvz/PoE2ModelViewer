# PoE2 Model Viewer

An unofficial, fan-made web page for viewing the 3D models of **Path of Exile 2**: characters, monsters, NPCs, items, armour, props and terrain. It's a way to appreciate the game's art up close.

It is a **single HTML file** with no install and no build step. It reads the models straight from **your own copy of the game**, locally in your browser. No game files are included here, none are uploaded anywhere, and the game folder is never modified.

> Not affiliated with, endorsed by or supported by Grinding Gear Games. Path of Exile 2 and all game content belong to Grinding Gear Games.

## Using it

1. Download [`index.html`](index.html) and open it in **Chrome** or **Edge**.
2. Click **Choose game folder…** and select your Path of Exile 2 folder (or its `Bundles2` subfolder).
   For Steam it is usually `C:\Program Files (x86)\Steam\steamapps\common\Path of Exile 2`.
3. Your browser may ask to "Upload" the files. Nothing is uploaded: this only lets the page read them on your PC.
   Listing the ~60,000 game files takes the browser 10–30 seconds, and the page may pause briefly while it does.
4. Browse the folder tree or search. Use **↑ / ↓** to flip through models.

The first load needs an internet connection, because the page loads [three.js](https://threejs.org) and the decompressor from the jsDelivr CDN.

### What to search for

| Search | What you get |
|---|---|
| `characters four` | All current player characters, fully dressed (e.g. `strintfour` = Templar, `intfourb` = Sorceress, `strdexintfourloginscene` = Scion) |
| `metadata/monsters/…` | Complete monsters with their attachments |
| `metadata/npc/…` | NPCs |
| `metadata/items/armours/…` | Armour pieces, shown on the player's base rig |
| `.fmt` files | Static meshes: weapons, props, doodads |
| `.tgt` files | Terrain tiles |

The chips under the search box filter by file type: `.ao` complete objects, `.sm` skinned meshes, `.fmt` static meshes, `.tgt` terrain tiles.

### Controls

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

## Features

- Reads the game's `Bundles2` storage directly (Oodle-compressed bundles, ~4.3 million indexed files).
- Complete objects (`.ao`) with their attachments, such as clothes, hair, necklaces, skirts and weapons, pinned where the game files place them.
- Skinned (`.smd`) and static (`.fmt`) meshes, and terrain tiles (`.tgt`/`.tgm`).
- Materials with colour, normal and glow textures (BC1/BC3/BC7 and more, decoded on the GPU), and alpha-tested and additive parts.
- Every object loops its own default clip from the game files (as it rests in game: a flail's head on its chain, an armour piece settling into place). There are no animation controls.
- Skeletons from `.ast` files, viewable with the Skeleton toggle; attachments are pinned to their bones.
- Per-part visibility, material and texture details, the raw source text of `.ao`/`.sm` files, and screenshots.

## Requirements and limitations

- **Chrome or Edge** on a desktop GPU with BC7 texture support (any recent Windows PC).
- You select the folder again each visit: browsers don't let a page remember folders under `Program Files`.
- Particle effects and shader effects (glow pulses, scrolling textures, dissolves) are not rendered. Materials are shown as a standard PBR approximation.
- Animations can't be chosen or played: each object only shows its default clip. For player characters that clip is a T-pose.

## Development

There is no build step: `index.html` is the whole app. The Node tools only drive tests in a real Chrome:

```powershell
npm install          # puppeteer-core, for the tools below
npm run serve        # serves index.html + your Bundles2 folder at http://127.0.0.1:8765
npm run smoke        # (with serve running) loads random models in headless Chrome, reports failures
npm run smoke -- metadata/characters/strint/strintfour.ao   # specific files, screenshots in tools/out/
npm run perf         # frame times and long tasks in the real file:// + folder-picker setup
```

Set `POE2_DIR` if the game is installed elsewhere, and `CHROME_PATH` to use another Chrome or Edge executable.

## Support

If you enjoy this tool, you can support its development on [Ko-fi](https://ko-fi.com/noniv). It's entirely optional: the viewer is and stays free and open source, and donations support work on the tool, not the game's content.

## Credits

- [three.js](https://github.com/mrdoob/three.js) for 3D rendering (MIT).
- [ooz-wasm](https://github.com/SnosMe/ooz-wasm), a WebAssembly build of the [ooz](https://github.com/powzix/ooz) decoder, which decompresses the game's bundles (GPL-3.0-or-later).
- [openPOE2](https://github.com/LakoMoor/openPOE2): the mesh, terrain and skeleton parsers follow its implementation (AGPL-3.0-only).
- [POE2AssetBrowser](https://github.com/trappuss/POE2AssetBrowser): its format documentation informed material and attachment handling.

## License

Copyright © 2026 Maksymilian Dendura.

Licensed under the [GNU Affero General Public License v3.0 only](LICENSE) (AGPL-3.0-only), without any warranty. AGPL is required because the format parsers are derived from openPOE2.
