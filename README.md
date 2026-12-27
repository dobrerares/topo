# Topo

Make desktop and phone wallpapers from real elevation data. Start with one of 17 regions, or open **Map** to search for a place, enter coordinates or save a pin. Pan and zoom, pick a palette, then adjust contours, hillshade, grain and labels. Use **Preview** to check the crop at your chosen aspect ratio.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/dobrerares/topo)

## Run locally

With Node.js 22 or newer, run `node build.mjs`. No npm install is needed. Open `public/index.html` directly for offline use, or serve it over HTTP for live map tiles:

```sh
python3 -m http.server 8080 --directory public
```

Visit http://localhost:8080. The build inlines the app, fonts, renderer, city index, elevation and labels into a single HTML file. Presets, city suggestions and exports work offline. Saved locations stay in browser storage. Custom terrain, street search and live labels need internet access.

## Host on Cloudflare

- **Workers Static Assets:** use the button above, or run `npx wrangler deploy` from the repository. Wrangler runs the build and uploads only `public/`.
- **Pages:** connect the repository, use `node build.mjs` as the build command and `public` as the output directory. For Direct Upload, upload `public/` or a ZIP with `index.html` at its root.

Topo has no server, database or API keys. Cloudflare plan limits and each map provider’s usage terms apply. Public map services may throttle requests. Before hosting for heavy traffic, review the [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) and configure appropriate providers in `src/topo.js`.

## Rendering and exports

The WebAssembly renderer caches the full-size preview’s contour coverage, lighting and elevation. Palette changes reuse those values. Gradient mode includes adjustable grain; set it to 0% for a clean fill. Flat and Bands also offer editable SVG paths. PNG exports render at the chosen size, independent of the preview.

Choose a quick size in the editor, or open **Topo Lab → Devices** for specific phone models, lock-screen previews and edge fades. The clock and hardware are preview-only. Lab also lets you save palettes in your browser, share preset designs and export framed prints. In **Map labels**, choose Sans, Serif or Mono. Try Poiana Brașov with **Ski runs** on to trace downhill pistes. Custom regions up to 40 km use live OpenStreetMap paths where available.

The compiled renderer is checked in. Only when changing `src/render.c`, run `./compile.sh` with Zig 0.14.1 on your path, then `node build.mjs`. Browsers that block WebAssembly use a JavaScript fallback.

## Sources and privacy

- Elevation: [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). See the in-app credits for the underlying datasets. Terrain and labels are approximate, for artwork rather than navigation.
- Map tiles, labels and ski runs: [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Preset ski paths come from [OpenSkiMap](https://openskimap.org/) downhill LineStrings, rounded to five decimal places without altitude. The extracted labels and paths in `assets/regions.json` are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Live label queries send the chosen area to [Private.coffee Overpass](https://overpass.private.coffee/).
- Offline search: names and coordinates adapted from [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Submitted searches can reach [Photon](https://photon.komoot.io/) and [Open-Meteo](https://open-meteo.com/). Custom locations request map and elevation tiles from OpenStreetMap and Mapzen. GPS is optional.
- Offline coastline: [Natural Earth](https://www.naturalearthdata.com/). Leaflet, D3 contour code, DM Sans and Instrument Serif notices are bundled in [vendor/notices.html](vendor/notices.html).
