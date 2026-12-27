import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';

const text = (file) => readFileSync(file, 'utf8').trim();
const base64 = (file) => readFileSync(file).toString('base64');
const regions = JSON.parse(text('assets/regions.json'));
const paths = JSON.parse(gunzipSync(readFileSync('assets/paths.gz')));
mkdirSync('public/data', { recursive: true });
function asset(name, bytes) {
  const path = `data/${name}`;
  writeFileSync(`public/${path}`, bytes);
  return path;
}
// The initial view needs just one elevation grid. Keep each preset's optional
// map data together so switching on layers makes one request, not one per layer.
const webRegions = regions.map(({ img, labels, ...meta }, i) => ({
  ...meta,
  img: i ? asset(`${i}.png`, Buffer.from(img.split(',')[1], 'base64')) : img,
  features: asset(`${i}.bin`, gzipSync(JSON.stringify(labels.concat(paths[i])))),
}));
// Index both spellings, preserving the population order used for suggestions.
// Use the same normalization in the browser and at build time.
function fold(s) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
function cityBucket(term) {
  return /^[a-z]/.test(term) ? term[0] : 'other';
}
const cities = new Map();
for (const row of JSON.parse(gunzipSync(readFileSync('assets/cities.gz')))) {
  const names = [row[0], row[4]].filter(Boolean);
  for (const key of new Set(names.map(fold).map(cityBucket))) {
    if (!cities.has(key)) cities.set(key, []);
    cities.get(key).push(row);
  }
}
for (const [key, rows] of cities) asset(`cities-${key}.bin`, gzipSync(JSON.stringify(rows)));
// Deliver the map picker and its styles together, after the user opens Map.
const leaflet = `document.getElementById('mapStyles').textContent = ${JSON.stringify(text('vendor/leaflet.css'))};\n${text('vendor/leaflet.js')}`;
asset('leaflet.js', leaflet);
const app = ['topo', 'terrain', 'routes', 'relief', 'lab'].map((name) => text(`src/${name}.js`)).join('\n');
// The first terrain frame only needs layout, not the two embedded typefaces.
const fonts = `<style id="theme">
@font-face{font-family:DM;src:url(data:font/woff2;base64,${base64('assets/dm.woff2')});font-weight:400 700}
@font-face{font-family:Instrument;src:url(data:font/woff2;base64,${base64('assets/instrument.woff2')})}
</style>`;
const head = `<style id="mapStyles"></style><style>
${text('src/style.css')}
${text('src/lab.css')}
${text('src/routes.css')}
</style>`;
const page = text('src/index.html').replace(
  '<dialog id="labels"',
  () => text('src/routes.html') + '\n<dialog id="labels"',
);
for (const offline of [false, true]) {
  const data = {
    regions: JSON.stringify(offline ? regions : webRegions),
    land: offline ? text('assets/land.json') : 'null',
    cities: offline ? base64('assets/cities.gz') : '',
    paths: offline ? base64('assets/paths.gz') : '',
    renderer: base64('assets/render.wasm'),
  };
  const inject = (js) => js.replace(/__([a-z]+)__/g, (_, key) => data[key]);
  const script = (js) => `<script data-cfasync="false">\n${js}\n</script>`;
  const preview = script("if (atlas[0].field && !location.hash) drawPreview($('map'), atlas[0].field);");
  const scripts = [
    ...(offline ? [leaflet] : []),
    text('vendor/contours.js'),
    `${fold}\n${cityBucket}\n${inject(app)}`,
  ]
    .map(script)
    .join('\n');
  const html = page
    .replace('</head>', () => `${script(inject(text('src/surface.js')))}\n${head}\n</head>`)
    .replace('</body>', () => `${preview}\n${fonts}\n${scripts}\n${text('vendor/notices.html')}\n</body>`);
  writeFileSync(offline ? 'public/offline.html' : 'public/index.html', html);
}
