import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Keep the downloadable page and the Cloudflare deployment byte-for-byte identical.
const text = (file) => readFileSync(file, 'utf8').trim();
const base64 = (file) => readFileSync(file).toString('base64');
const data = {
  regions: text('assets/regions.json'),
  land: text('assets/land.json'),
  cities: base64('assets/cities.gz'),
  paths: base64('assets/paths.gz'),
  renderer: base64('assets/render.wasm'),
};
const app = text('src/topo.js').replace(/__([a-z]+)__/g, (_, name) => data[name]);
const head = `<style>
${text('vendor/leaflet.css')}
@font-face{font-family:DM;src:url(data:font/woff2;base64,${base64('assets/dm.woff2')});font-weight:100 1000}
@font-face{font-family:Instrument;src:url(data:font/woff2;base64,${base64('assets/instrument.woff2')})}
${text('src/style.css')}
${text('src/lab.css')}
${text('src/routes.css')}
</style>`;
const scripts = ['vendor/leaflet.js', 'vendor/contours.js']
  .map(text)
  .concat([app, ...['terrain', 'routes', 'relief', 'lab'].map((name) => text(`src/${name}.js`))].join('\n'))
  .map((js) => `<script>\n${js}\n</script>`)
  .join('\n');
const page = text('src/index.html')
  .replace('<dialog id="labels"', () => text('src/routes.html') + '\n<dialog id="labels"')
  .replace('</head>', () => `${head}\n</head>`)
  .replace('</body>', () => `${scripts}\n${text('vendor/notices.html')}\n</body>`);
mkdirSync('public', { recursive: true });
writeFileSync('public/index.html', page);
