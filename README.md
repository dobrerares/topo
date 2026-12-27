# Topo

Make desktop and phone wallpapers from real elevation data. Start with one of 17 regions, or open **Map** to search for a place, enter coordinates or save a pin. Pan and zoom, pick a palette, then adjust contours, hillshade, grain and labels. Use **Preview** to check the crop at your chosen aspect ratio.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dobrerares/topo)

## Run locally

With Node.js 22 or newer, run `node build.mjs`. No npm install is needed. Open `public/index.html` directly for offline use, or serve it over HTTP for live map tiles:

```sh
python3 -m http.server 8080 --directory public
```

Visit http://localhost:8080. The build inlines the app, fonts, renderer, city index, elevation, labels and paths into a single HTML file. Presets, city suggestions, GPX imports and exports work offline. Saved locations and favorite palettes stay in browser storage. Custom terrain, street search and live map layers need internet access.

## Host on Cloudflare

- **Workers Static Assets:** use the button above, or run `npx wrangler deploy` from the repository. Wrangler runs the build and uploads only `public/`.
- **Pages:** connect the repository, use `node build.mjs` as the build command and `public` as the output directory. For Direct Upload, upload `public/` or a ZIP with `index.html` at its root.

Topo has no server, database or API keys. Cloudflare plan limits and each map provider’s usage terms apply. Public map services may throttle requests. Before hosting for heavy traffic, review the [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) and configure appropriate providers in `src/topo.js`.

## Rendering and exports

Use **Edit colors** to generate, customize and save palettes. Under **Terrain → Surface**, choose Gradient, Flat, Bands, Paper or Elevation. Paper stacks sheets with adjustable thickness, shadows and texture. Elevation uses three thresholds in metres. Save a favorite to reuse those thresholds and colors across regions without changing the surface mode.

Use **Sunlight** to aim the light with the compass or estimate the solar position for a UTC date and time at the region’s center. Shadows use the terrain inside the region. In **3D relief**, drag to orbit, Shift-drag to pan, and pinch or scroll to zoom. The perspective and vertical exaggeration are artistic controls.

In **Map layers**, switch shapes and names on separately. **Geometry** sets the shared color, pattern, line width, outline, marker size and opacity. Select an active layer to override its style. **Labels** controls the font, size, density and text color. Try Poiana Brașov with ski runs and trails. Point features such as peaks use markers. Town outlines show residential areas, not legal borders. Coverage varies. Custom regions up to 40 km request live paths; larger ones only request peak and town points.

Open **GPX route** to import a track or route (up to 10 MB and 100,000 points). The file stays in the current tab and clears on reload. Topo fits a matching preset when possible. Otherwise, select a region covering the track manually. Distance excludes gaps between segments. The profile and cumulative ascent require elevation on every point. Sharing and design history pause while the route is visible.

Choose a quick size in the editor, or open **Topo Lab → Devices** for phone models, lock-screen previews and edge fades. The clock and hardware are preview-only. Lab also shares preset designs and exports framed prints. PNGs render at the selected size. Flat, Bands and Elevation support editable SVG paths when sunlight and 3D are off.

The compiled renderer is checked in. Only when changing `src/render.c`, run `./compile.sh` with Zig 0.14.1 on your path, then `node build.mjs`. Browsers that block WebAssembly use a JavaScript fallback.

## Sources and privacy

- Elevation: [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). See the in-app credits for the underlying datasets. Terrain and labels are approximate, for artwork rather than navigation.
- Map tiles, names and paths: [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://www.openmaptiles.org/) · Data [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Preset ski paths come from [OpenSkiMap](https://openskimap.org/) downhill LineStrings. Extracted labels and paths in `assets/regions.json` and `assets/paths.gz` are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Live layer queries send the selected area to [Private.coffee Overpass](https://overpass.private.coffee/).
- To refresh the non-ski geometry, run `uv run scripts/extract-paths.py` before building. This optional network step uses OpenFreeMap tiles and Overpass. See the script for snapshot dates, archive requirements and caching.
- Offline search: names and coordinates adapted from [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Submitted searches can reach [Photon](https://photon.komoot.io/) and [Open-Meteo](https://open-meteo.com/). Custom locations request map and elevation tiles from OpenStreetMap and Mapzen. GPS is optional.
- Offline coastline: [Natural Earth](https://www.naturalearthdata.com/). Leaflet, D3 contour code, DM Sans and Instrument Serif notices are bundled in [vendor/notices.html](vendor/notices.html).
