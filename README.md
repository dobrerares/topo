# Topo

Make desktop and phone wallpapers from real elevation data. Start with one of 17 regions, or open **Map** to search for a place, enter coordinates or save a pin. Pan and zoom, pick a palette, then adjust contours, hillshade, grain and labels. Use **Preview** to check the crop at your chosen aspect ratio.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dobrerares/topo)

## Run locally

With Node.js 22 or newer, run `node build.mjs`. No npm install is needed. Open `public/offline.html` directly for offline use, or serve the whole `public/` directory for the fast web version:

```sh
python3 -m http.server 8080 --directory public
```

Visit http://localhost:8080. The web version includes the first region and loads other regions, map features and city suggestions from `data/` as needed. Opening **Map** loads Leaflet and its styles, so deploy the entire `public/` directory. **About Topo → Download Topo for offline use** saves a single HTML file with all 17 presets, layers and city suggestions. Saved locations and favorite palettes stay in browser storage. Custom terrain, street search and live map layers need internet access.

## Host on Cloudflare

- **Workers Static Assets:** use the button above, or run `npx wrangler deploy` from the repository. Wrangler runs the build and uploads only `public/`.
- **Pages:** connect the repository, use `node build.mjs` as the build command and `public` as the output directory. For Direct Upload, upload `public/` or a ZIP with `index.html` at its root.

Topo has no server, database or API keys. Cloudflare plan limits and each map provider’s usage terms apply. Public map services may throttle requests. Before hosting for heavy traffic, review the [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) and configure appropriate providers in `src/topo.js`.

## Rendering and exports

Use **Edit colors** to generate, customize and save palettes. Under **Terrain → Surface**, choose Gradient, Flat, Bands, Paper or Elevation. Paper stacks sheets with adjustable thickness, shadows and texture. Elevation uses three thresholds in metres. Save a favorite to reuse those thresholds and colors across regions without changing the surface mode.

Use **Sunlight** to aim the light with the compass or estimate the solar position for a UTC date and time at the region’s center. Shadows use the terrain inside the region. In **3D relief**, drag to orbit, Shift-drag to pan, and pinch or scroll to zoom. The perspective and vertical exaggeration are artistic controls.

In **Map layers**, tap a layer name to turn on its shapes and edit its style. The **Names** switch stays independent. **Geometry** sets the shared or per-layer color, pattern, line width, outline, marker size and opacity. **Labels** controls the font, size, density and text color. Try Poiana Brașov with ski runs and trails. Point features such as peaks use markers. Town outlines show residential areas, not legal borders. Coverage varies. Custom regions up to 40 km request live paths; larger ones only request peak and town points.

Open **GPX route** to import a track or route (up to 10 MB and 100,000 points). The file stays in the current tab and clears on reload. Topo fits a matching local preset or asks before downloading a matching region. Otherwise, select a region covering the track manually. Distance excludes gaps between segments. The profile and cumulative ascent require elevation on every point. Sharing and design history pause while the route is visible.

Open **Export** and choose **Screen**, **Phone** or **Print**. Screen supports custom dimensions. Phone includes model presets and a lock-screen preview. Both let you adjust the crop, add a region title and fade the edges. The clock and hardware are preview-only. Print frames a map at 2400 × 3000 px. PNGs render at the selected size. For an editable SVG, use Flat, Bands or Elevation with sunlight and 3D off, then choose SVG in Screen or Phone. Use **Share design** in the editor to share a preset design.

Edge fade and the phone’s clock fade each have their own color. **Neutral** darkens toward black, **Palette** follows the darkest swatch, and **Custom** opens the color picker. Increase the fade above 0% to see it. Both PNG and SVG include the fades.

Turn on **AMOLED mode** in Screen or Phone to blend into a pure black (#000000) border. The black margin and each side’s fade width are percentages of the shorter image dimension. A fade width of 0% leaves a hard edge on that side. Switching AMOLED off restores your regular edge fade. The clock fade stays independent.

On phones, Topo checks the screen resolution locally to choose a starting preset. Check **Phone model** if you use display zoom or share a resolution with another model. **Match phone corners** uses the preset’s screen radius and adjusts the inner curve to keep the black margin even. Browsers don’t report the actual curve. The presets approximate it with circular arcs using [reported iPhone measurements](https://github.com/kylebshr/ScreenCorners#values-reported) and estimated Android radii. Turn matching off to set **Corner radius** manually, including 0% for square corners.

The compiled renderer is checked in. Only when changing `src/render.c`, run `./compile.sh` with Zig 0.14.1 on your path, then `node build.mjs`. The WebAssembly renderer processes four terrain pixels at a time and samples the 3D relief texture. Browsers without WebAssembly SIMD use a JavaScript fallback. Both paths render PNGs at the requested resolution.

## Sources and privacy

- Elevation: [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). See the in-app credits for the underlying datasets. Terrain and labels are approximate, for artwork rather than navigation.
- Map tiles, names and paths: [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://www.openmaptiles.org/) · Data [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Preset ski paths come from [OpenSkiMap](https://openskimap.org/) downhill LineStrings. Extracted labels and paths in `assets/regions.json` and `assets/paths.gz` are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Live layer queries send the selected area to [Private.coffee Overpass](https://overpass.private.coffee/).
- To refresh the non-ski geometry, run `uv run scripts/extract-paths.py` before building. This optional network step uses OpenFreeMap tiles and Overpass. See the script for snapshot dates, archive requirements and caching.
- City suggestions: names and coordinates adapted from [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The web version requests a list from the host by first letter (a–z after removing accents, or `other`). The offline file looks up suggestions locally. Submitted searches can reach [Photon](https://photon.komoot.io/) and [Open-Meteo](https://open-meteo.com/). Custom locations request map and elevation tiles from OpenStreetMap and Mapzen. GPS is optional.
- Offline coastline: [Natural Earth](https://www.naturalearthdata.com/). Leaflet, D3 contour code, DM Sans and Instrument Serif notices are bundled in [vendor/notices.html](vendor/notices.html).
