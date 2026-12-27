const $ = (id) => document.getElementById(id);
const atlas = __regions__;
const presetCount = atlas.length;
let style = 'gradient';
const palettes = [
  ['Glacier', '#030e21', '#105274', '#7acbcf', '#e5fcff'],
  ['Moss', '#081816', '#376354', '#d3db9a', '#fcffe0'],
  ['Ember', '#301222', '#b44224', '#ffb961', '#ffebbe'],
  ['Orchid', '#1a123f', '#7656b6', '#f0bbec', '#fff1ff'],
  ['Dune', '#372924', '#a37c59', '#eddebc', '#fffbee'],
  ['Graphite', '#0a0b0f', '#474c54', '#d8dce1', '#ffffff'],
];
let region = 0,
  palette = 0,
  colors = palettes[0].slice(1),
  zoom = 1.35,
  cx = 0.57,
  cy = 0.5,
  grid;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
const positions = (r) =>
  `${Math.abs(r.lat).toFixed(4)}° ${r.lat < 0 ? 'S' : 'N'} &nbsp; ${Math.abs(r.lon).toFixed(4)}° ${r.lon < 0 ? 'W' : 'E'}`;
function ramp(stops, mid) {
  const rgb = stops.map((c) =>
    c
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16)),
  );
  const table = new Float32Array(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const v = i / 1023,
      j = v < mid ? 0 : 1,
      t = j ? (v - mid) / (1 - mid) : v / mid;
    for (let k = 0; k < 3; k++) table[i * 3 + k] = rgb[j][k] * (1 - t) + rgb[j + 1][k] * t;
  }
  return [table, rgb[3]];
}
// Smooth the DEM before interpolating to keep the contours continuous at poster sizes.
function prepare(image) {
  const c = document.createElement('canvas'),
    n = (c.width = c.height = image.width),
    ctx = c.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const px = ctx.getImageData(0, 0, n, n).data;
  const samples = new Float32Array(n * n);
  for (let i = 0; i < samples.length; i++) samples[i] = px[i * 4] / 255;
  return smoothTerrain(samples, n);
}
function smoothTerrain(a, n) {
  let b = new Float32Array(n * n);
  // The 1,2,…,8,…,2,1 kernel is two moving sums of eight samples.
  // Extend the edge before both passes so boundary heights stay unchanged.
  const line = new Float64Array(n + 14);
  for (let pass = 0; pass < 2; pass++) {
    const d = pass ? n : 1;
    for (let i = 0; i < n; i++) {
      const start = pass ? i : i * n;
      line.fill(a[start], 0, 7);
      for (let x = 0; x < n; x++) line[x + 7] = a[start + x * d];
      line.fill(line[n + 6], n + 7);
      for (const length of [n + 7, n]) {
        let sum = 0;
        for (let x = 0; x < 7; x++) sum += line[x];
        for (let x = 0; x < length; x++) {
          const old = line[x];
          line[x] = sum += line[x + 7];
          sum -= old;
        }
      }
      for (let x = 0; x < n; x++) b[start + x * d] = line[x] / 64;
    }
    [a, b] = [b, a];
  }
  return a;
}
let renderer, wasm, cachedField, cachedGeometry, cachedPixels, cachedColors;
try {
  const bytes = Uint8Array.from(atob('__renderer__'), (c) => c.charCodeAt(0));
  renderer = new WebAssembly.Module(bytes);
  wasm = new WebAssembly.Instance(renderer).exports;
} catch {
  /* Sandboxed browsers may disallow WebAssembly. Use the JS renderer below. */
}

function cubic(a, b, c, d, t) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
// Leave room for lock-screen shortcuts, including in full-size and vector output.
function shortcutInset(w, h) {
  return h > w && isPhone() ? w * 0.22 : 0;
}
function drawPreview(canvas, field, fast = false, caption = false) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    ratio = Math.min(devicePixelRatio, (fast ? 950 : 2600) / Math.max(w, h));
  draw(canvas, Math.max(1, Math.round(w * ratio)), Math.max(1, Math.round(h * ratio)), field, false, caption);
}
function draw(canvas, w, h, field = grid, thumb = false, caption = false, texture = false) {
  if (!field) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const n = Math.sqrt(field.length),
    long = Math.max(w, h),
    step = (n - 5) / (long * (thumb ? 1.2 : texture ? 1 : zoom)),
    x0 = texture ? 2 : 2 + (thumb ? 0.5 : cx) * (n - 5) - (w * step) / 2,
    y0 = texture ? 2 : 2 + (thumb ? 0.5 : cy) * (n - 5) - (h * step) / 2;
  if (grid && !thumb && !texture && $('reliefOn').checked) {
    drawRelief(ctx, field, long);
    drawRouteStats(ctx, w, h, caption);
  } else {
    if (!thumb && style === 'paper') drawPaper(ctx, w, h, x0, y0, step);
    else drawSurface(ctx, w, h, field, thumb, x0, y0, step);
    if (thumb || !grid) return;
    if ($('sunOn').checked) lightSurface(ctx, w, h, x0, y0, step);
    drawLabels(ctx, w, h, x0, y0, step, caption);
    drawRoute(ctx, w, h, x0, y0, step, caption, texture);
  }
  if (!texture) drawCredit(ctx, w, h);
  if (caption) {
    const unit = Math.min(w, h),
      m = unit * 0.065,
      baseline = h - m - shortcutInset(w, h);
    ctx.save();
    ctx.fillStyle = 'white';
    ctx.shadowColor = '#0009';
    ctx.shadowBlur = unit * 0.015;
    ctx.font = `${unit * 0.1}px Instrument,serif`;
    ctx.fillText(atlas[region].name, m, baseline - unit * 0.043, w - 2 * m);
    ctx.font = `${unit * 0.021}px monospace`;
    ctx.fillText($('coords').textContent, m, baseline, w - 2 * m);
    ctx.restore();
  }
}
function drawSurface(ctx, w, h, field, thumb, x0, y0, step, surface = style) {
  const n = Math.sqrt(field.length),
    long = Math.max(w, h),
    canvas = ctx.canvas;
  const heights = !thumb && surface === 'altitude' ? normalizedLimits() : null;
  const [table, ink] = ramp(thumb ? palettes[0].slice(1) : colors, thumb ? 0.63 : $('mid').value / 100);
  if (heights) {
    altitudeColors().forEach((hex, i) =>
      table.set(
        hex
          .slice(1)
          .match(/../g)
          .map((v) => parseInt(v, 16)),
        i * 3,
      ),
    );
  }
  const smooth = thumb || surface === 'gradient',
    flat = !thumb && surface === 'flat',
    bands = thumb ? 0 : +$('bands').value - 1,
    opacity = thumb ? 1 : $('opacity').value / 100;
  const density = thumb ? 27 : +$('density').value,
    weight = thumb ? 0.65 : +$('weight').value,
    shade = thumb ? 0.75 : smooth && !$('sunOn').checked ? $('shade').value / 100 : 0;
  const width = weight * (thumb ? 1 : long / 1360),
    grain = smooth ? (thumb ? 25 : +$('grain').value) * 1.4e-10 : 0;
  let out;
  if (!heights && wasm && n === 320 && w <= 5120 && long >= 320) {
    const { memory, render } = wasm;
    const cache = canvas === $('map') ? +wasm.__heap_base : 0;
    const mode = smooth ? -1 : flat ? 0 : bands,
      bevel = 0.07 * shade * Math.min(weight, 1);
    const key = [w, h, x0, y0, step, density, width, shade, opacity, mode].join(':');
    const reuse = cache && cachedField === field && cachedGeometry === key;
    // Layer edits only need a clean copy of the terrain beneath the paths and labels.
    const colorKey = cache && [colors, $('mid').value, grain].join(':');
    if (reuse && colorKey === cachedColors) {
      ctx.putImageData(cachedPixels, 0, 0);
      return;
    }
    out =
      cache && cachedPixels?.width === w && cachedPixels.height === h
        ? cachedPixels
        : ctx.createImageData(w, h);
    if (cache) {
      const extra = cache + (w * h + 3) * 4 - memory.buffer.byteLength;
      if (extra > 0) memory.grow(Math.ceil(extra / 65536));
    }
    if (!reuse) new Float32Array(memory.buffer, +wasm.terrain, field.length).set(field);
    new Float32Array(memory.buffer, +wasm.palette, table.length).set(table);
    new Float32Array(memory.buffer, +wasm.ink, 3).set(ink);
    const pixels = new Uint8Array(memory.buffer, +wasm.pixels, 64 * w * 4);
    for (let y = 0; y < h; y += 64) {
      const rows = Math.min(64, h - y);
      render(w, y, rows, x0, y0, step, density, width, bevel, shade, opacity, mode, grain, cache, reuse);
      out.data.set(pixels.subarray(0, rows * w * 4), y * w * 4);
    }
    if (cache) {
      cachedField = field;
      cachedGeometry = key;
      cachedPixels = out;
      cachedColors = colorKey;
    }
  } else {
    out = ctx.createImageData(w, h);
    const p = out.data,
      row = new Float32Array(n),
      values = new Float32Array(w + 2),
      prev = new Float32Array(w + 2);
    let seed;
    for (let y = -1; y < h; y++) {
      if (y % 64 === 0) seed = 4311 + Math.imul(2654435761, y);
      const fy = clamp(y0 + y * step, 1, n - 2.001),
        j = Math.floor(fy),
        f = fy - j;
      for (let x = 0, i = j * n; x < n; x++, i++)
        row[x] = cubic(field[i - n], field[i], field[i + n], field[i + 2 * n], f);
      for (let x = -1; x <= w; x++) {
        const fx = clamp(x0 + x * step, 1, n - 2.001),
          i = Math.floor(fx);
        values[x + 1] = cubic(row[i - 1], row[i], row[i + 1], row[i + 2], fx - i);
      }
      if (y >= 0)
        for (let x = 1, k = y * w * 4; x <= w; x++, k += 4) {
          const v = values[x],
            dx = (values[x + 1] - values[x - 1]) * 0.5,
            dy = v - prev[x],
            slope = Math.sqrt(dx * dx + dy * dy);
          const elevation = v * density,
            level = Math.round(elevation),
            major = level % 5 === 0;
          const dist = Math.abs(elevation - level) / (density * slope + 0.000001),
            half = width * (major ? 0.82 : 0.45);
          const line =
            level && width
              ? clamp(half + 0.5 - dist) * clamp(half * 2) * opacity * (smooth ? (major ? 0.9 : 0.64) : 1)
              : 0;
          const light = (shade * (dx + dy * 0.8)) / Math.sqrt(0.000055 * step * step + slope * slope);
          const tint = clamp((v - 0.14) * 1.16 + 0.045 * light);
          const idx = heights
            ? 3 * ((v >= heights[0]) + (v >= heights[1]) + (v >= heights[2]))
            : flat
              ? 0
              : 3 * Math.round(1023 * (smooth ? tint : Math.round(tint * bands) / bands));
          const lum = 1 + 0.48 * light + 0.07 * shade * Math.min(weight, 1) * (elevation - level);
          seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
          for (let c = 0; c < 3; c++)
            p[k + c] = table[idx + c] * lum * (1 - line) + ink[c] * line + seed * grain;
          p[k + 3] = 255;
        }
      prev.set(values);
    }
  }
  ctx.putImageData(out, 0, 0);
}
const thumbs = document.createElement('canvas');
function loadPreset(i) {
  const r = atlas[i];
  if (!r.preparing) {
    const img = new Image();
    img.src = r.img;
    r.preparing = img
      .decode()
      .then(() => {
        r.field = prepare(img);
        draw(thumbs, 162, 126, r.field, true);
        r.thumb = thumbs.toDataURL();
      })
      .catch(() => {
        r.preparing = null;
        throw Error(`Could not load ${r.name}. Check your connection and try again.`);
      });
  }
  return r.preparing;
}
// Decode and smooth while the rest of the page streams in. Shared designs
// select their own area and framing once the editor has validated the link.
if (!location.hash) loadPreset(0).catch(() => {});
