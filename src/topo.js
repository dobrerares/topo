const $ = (id) => document.getElementById(id);
const icons = {
  down: 'M6 9l6 6 6-6',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  shuffle: 'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9c1.5-2 2.5-3 4-3h3m-3-3 3 3-3 3',
  pen: 'M15 5l4 4m-16 12 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z',
  undo: 'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  desktop: 'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM8 21h8m-4-4v4',
  phone: 'M7 2h10q1 0 1 2v16q0 2-1 2H7q-1 0-1-2V4q0-2 1-2ZM11 18h2',
  target: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M1 12h5m12 0h5M12 1v5m0 12v5',
  x: 'M6 6l12 12M18 6 6 18',
  eye: 'M2 12Q12-4 22 12 12 28 2 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
  check: 'M4 12l5 5L20 6',
  swap: 'M3 8h17l-4-4m5 12H4l4 4',
};
Object.assign(icons, {
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  type: 'M4 7V4h16v3M12 4v16M8 20h8',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  star: 'M12 2l3.2 6.6 7.3 1-5.3 5.2 1.3 7.2-6.5-3.5L5.5 22l1.3-7.2-5.3-5.2 7.3-1Z',
  ski: 'M3 6l17 14M4 4l6 1M12 9l7 1-3 3M6 10l6 3-2 4M18 5a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0Z',
  peak: 'M2 19l8-15 5 9 2-4 5 10ZM7 10l3 2 3-2',
  town: 'M4 10l8-7 8 7v11H4ZM10 21v-7h4v7',
});
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
document
  .querySelectorAll('[data-icon]')
  .forEach((e) => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));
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
const formats = [
  ['Desktop 4K', 3840, 2160],
  ['Desktop QHD', 2560, 1440],
  ['Desktop HD', 1920, 1080],
  ['Laptop', 2880, 1800],
  ['Ultrawide', 3440, 1440],
  ['Phone', 1290, 2796],
  ['Phone HD', 1080, 2400],
  ['Tablet', 2048, 2732],
  ['Square', 2160, 2160],
  ['Custom', 2560, 1600],
  // Append to preserve the format IDs in existing design links.
  ['iPhone 17 / 17 Pro / 16 Pro', 1206, 2622, 'island'],
  ['iPhone 18 Pro Max / 17 Pro Max / 16 Pro Max', 1320, 2868, 'island'],
  ['iPhone 15 / 16', 1179, 2556, 'island'],
  ['iPhone 15 Plus', 1290, 2796, 'island'],
  ['iPhone 13 / 14', 1170, 2532, 'notch'],
  ['Galaxy S25 / A55', 1080, 2340, 'galaxy'],
  ['Galaxy S25+ / S25 Ultra', 1440, 3120, 'galaxy'],
  ['Pixel 9 Pro', 1280, 2856, 'pixel'],
  ['Pixel 9 Pro XL', 1344, 2992, 'pixel'],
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
  for (let pass = 0; pass < 2; pass++) {
    const d = pass ? n : 1;
    for (let i = 0; i < a.length; i++) {
      const p = pass ? Math.floor(i / n) : i % n;
      let total = 0;
      for (let j = -7; j <= 7; j++) total += a[i + (clamp(p + j, 0, n - 1) - p) * d] * (8 - Math.abs(j));
      b[i] = total / 64;
    }
    [a, b] = [b, a];
  }
  return a;
}
let wasm, cachedField, cachedGeometry;
try {
  const bytes = Uint8Array.from(atob('__renderer__'), (c) => c.charCodeAt(0));
  wasm = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
} catch {
  /* Sandboxed browsers may disallow WebAssembly. Use the JS renderer below. */
}

function cubic(a, b, c, d, t) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
function draw(canvas, w, h, field = grid, thumb = false, caption = false) {
  if (!field) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const n = Math.sqrt(field.length),
    long = Math.max(w, h),
    step = (n - 5) / (long * (thumb ? 1.2 : zoom)),
    x0 = 2 + (thumb ? 0.5 : cx) * (n - 5) - (w * step) / 2,
    y0 = 2 + (thumb ? 0.5 : cy) * (n - 5) - (h * step) / 2;
  const [table, ink] = ramp(thumb ? palettes[0].slice(1) : colors, thumb ? 0.63 : $('mid').value / 100);
  const smooth = thumb || style === 'gradient',
    flat = !thumb && style === 'flat',
    bands = +$('bands').value - 1,
    opacity = thumb ? 1 : $('opacity').value / 100;
  const density = thumb ? 27 : +$('density').value,
    weight = thumb ? 0.65 : +$('weight').value,
    shade = thumb ? 0.75 : smooth ? $('shade').value / 100 : 0;
  const width = weight * (thumb ? 1 : long / 1360),
    grain = smooth ? (thumb ? 25 : +$('grain').value) * 1.4e-10 : 0;
  const out = ctx.createImageData(w, h),
    p = out.data;
  if (wasm && n === 320 && w <= 5120 && long >= 320) {
    const { memory, render } = wasm;
    const cache = canvas === $('map') ? +wasm.__heap_base : 0;
    const mode = smooth ? -1 : flat ? 0 : bands,
      bevel = 0.07 * shade * Math.min(weight, 1);
    const key = [w, h, x0, y0, step, density, width, shade, opacity, mode].join(':');
    const reuse = cache && cachedField === field && cachedGeometry === key;
    if (cache) {
      const extra = cache + w * h * 4 - memory.buffer.byteLength;
      if (extra > 0) memory.grow(Math.ceil(extra / 65536));
    }
    if (!reuse) new Float32Array(memory.buffer, +wasm.terrain, field.length).set(field);
    new Float32Array(memory.buffer, +wasm.palette, table.length).set(table);
    new Float32Array(memory.buffer, +wasm.ink, 3).set(ink);
    const pixels = new Uint8Array(memory.buffer, +wasm.pixels, 64 * w * 4);
    for (let y = 0; y < h; y += 64) {
      const rows = Math.min(64, h - y);
      render(w, y, rows, x0, y0, step, density, width, bevel, shade, opacity, mode, grain, cache, reuse);
      p.set(pixels.subarray(0, rows * w * 4), y * w * 4);
    }
    if (cache) {
      cachedField = field;
      cachedGeometry = key;
    }
  } else {
    const row = new Float32Array(n),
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
          const idx = flat ? 0 : 3 * Math.round(1023 * (smooth ? tint : Math.round(tint * bands) / bands));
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
  if (!thumb) drawLabels(ctx, w, h, x0, y0, step, caption);
  if (caption) {
    const unit = Math.min(w, h),
      m = unit * 0.065,
      r = atlas[region];
    ctx.save();
    ctx.fillStyle = 'white';
    ctx.shadowColor = '#0009';
    ctx.shadowBlur = unit * 0.015;
    ctx.font = `${unit * 0.1}px Instrument,serif`;
    ctx.fillText(r.name, m, h - m - unit * 0.043, w - 2 * m);
    ctx.font = `${unit * 0.021}px monospace`;
    ctx.fillText($('coords').textContent, m, h - m, w - 2 * m);
    ctx.restore();
  }
}
let pending = false,
  settle,
  fadeNext = false,
  interactive = false;
const motionOK = matchMedia('(prefers-reduced-motion: no-preference)');
function transitionMap() {
  fadeNext = !!grid && motionOK.matches;
}
function refresh() {
  pending = false;
  recordDesign();
  if (!fadeNext) {
    redraw(interactive);
    if (interactive) settle = setTimeout(() => redraw(), 130);
    return;
  }
  fadeNext = false;
  const map = $('map'),
    previous = $('fading'),
    layer = document.createElement('canvas');
  layer.width = map.width;
  layer.height = map.height;
  const ctx = layer.getContext('2d');
  ctx.drawImage(map, 0, 0);
  if (previous) {
    ctx.globalAlpha = +getComputedStyle(previous).opacity;
    ctx.drawImage(previous, 0, 0, layer.width, layer.height);
    previous.remove();
  }
  layer.id = 'fading';
  layer.setAttribute('aria-hidden', 'true');
  map.after(layer);
  redraw();
  layer.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 480,
    easing: 'cubic-bezier(.34,0,.18,1)',
    fill: 'forwards',
  }).onfinish = () => layer.remove();
}
function redraw(fast = false) {
  if (!grid) return;
  const preview = $('crop').open,
    c = preview ? $('frame') : $('map');
  if (preview) {
    const [w, h] = size(),
      f = Math.min($('cropArt').clientWidth / w, $('cropArt').clientHeight / h);
    c.style.width = w * f + 'px';
    c.style.height = h * f + 'px';
  }
  const w = c.clientWidth,
    h = c.clientHeight;
  const ratio = Math.min(devicePixelRatio, (fast ? 950 : 2600) / Math.max(w, h));
  draw(
    c,
    Math.max(1, Math.round(w * ratio)),
    Math.max(1, Math.round(h * ratio)),
    grid,
    false,
    preview && $('caption').checked,
  );
  if (preview) drawFades(c, !!formats[+$('resolution').value][3]);
}
function update(fast = false) {
  clearTimeout(settle);
  interactive = fast === true;
  if (!pending) {
    pending = true;
    requestAnimationFrame(refresh);
  }
}
function framing(z, x, y) {
  zoom = clamp(z, 1, 5);
  const pad = 0.5 / zoom;
  cx = clamp(x, pad, 1 - pad);
  cy = clamp(y, pad, 1 - pad);
  $('zoom').value = Math.round(zoom * 100) + '%';
  $('minus').disabled = zoom <= 1;
  $('plus').disabled = zoom >= 5;
  update(true);
}
function zoomBy(f) {
  framing(zoom * f, cx, cy);
}
$('plus').onclick = () => zoomBy(1.15);
$('minus').onclick = () => zoomBy(1 / 1.15);
for (const c of [$('map'), $('frame')]) {
  const pointers = new Map();
  // Keep the terrain under the cursor or pinch midpoint fixed as the scale changes.
  function zoomAt(factor, x, y, dx = 0, dy = 0) {
    const rect = c.getBoundingClientRect();
    const span = Math.max(rect.width, rect.height);
    const next = clamp(zoom * factor, 1, 5);
    const shift = (1 / zoom - 1 / next) / span;
    framing(
      next,
      cx + (x - rect.left - rect.width / 2) * shift - dx / (zoom * span),
      cy + (y - rect.top - rect.height / 2) * shift - dy / (zoom * span),
    );
  }
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    c.classList.add('dragging');
  };
  c.onpointermove = (e) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    pointers.set(e.pointerId, e);
    if (pointers.size > 2) return;
    if (pointers.size === 2) {
      const [a, b] = pointers.values();
      const other = a === e ? b : a;
      const distance = (p) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      const before = distance(old);
      if (before > 0)
        zoomAt(
          distance(e) / before,
          (e.clientX + other.clientX) / 2,
          (e.clientY + other.clientY) / 2,
          (e.clientX - old.clientX) / 2,
          (e.clientY - old.clientY) / 2,
        );
      return;
    }
    const s = zoom * Math.max(c.clientWidth, c.clientHeight);
    framing(zoom, cx - (e.clientX - old.clientX) / s, cy - (e.clientY - old.clientY) / s);
  };
  c.onlostpointercapture = (e) => {
    pointers.delete(e.pointerId);
    if (!pointers.size) c.classList.remove('dragging');
  };
  c.onwheel = (e) => {
    e.preventDefault();
    zoomAt(Math.exp(-clamp(e.deltaY, -200, 200) * 0.0015), e.clientX, e.clientY);
  };
  c.onkeydown = (e) => {
    const k = e.key;
    if (k.startsWith('Arrow')) {
      e.preventDefault();
      framing(
        zoom,
        cx + (((k === 'ArrowRight') - (k === 'ArrowLeft')) * 0.04) / zoom,
        cy + (((k === 'ArrowDown') - (k === 'ArrowUp')) * 0.04) / zoom,
      );
    }
    if (['+', '=', '-'].includes(k)) zoomBy(k === '-' ? 1 / 1.15 : 1.15);
  };
}
function slider(el) {
  const v = +el.value;
  el.style.setProperty('--p', ((v - el.min) / (el.max - el.min)) * 100 + '%');
  $(el.id + 'Val').value = el.id === 'weight' ? v.toFixed(1) + ' px' : v + (el.id === 'shade' ? '%' : '');
}
const sliders = document.querySelectorAll('.panel input[type=range]');
sliders.forEach((el) => {
  slider(el);
  el.oninput = () => {
    slider(el);
    update(true);
  };
});
$('reset').onclick = () => {
  sliders.forEach((s) => {
    s.value = s.defaultValue;
    slider(s);
  });
  resetView();
};
function swatches() {
  [...$('palettes').children].forEach((el, i) => {
    const active = i === palette,
      [a, b, c, d] = active ? colors : palettes[i].slice(1);
    el.style.background = `linear-gradient(132deg,${a} 0% 31%,${b} 32% 57%,${c} 58% 80%,${d} 81%)`;
    el.setAttribute('aria-pressed', active);
  });
}
function setPalette(i) {
  transitionMap();
  palette = i;
  colors = palettes[i].slice(1);
  swatches();
  update();
}
palettes.forEach(([name], i) => {
  const b = document.createElement('button');
  b.className = 'swatch';
  b.title = name;
  b.setAttribute('aria-label', name);
  b.onclick = () => setPalette(i);
  $('palettes').append(b);
});
swatches();
function editColors() {
  $('stops').replaceChildren();
  const flat = style === 'flat';
  $('vector').hidden = style === 'gradient';
  $('mid').closest('label').hidden = flat;
  $('bands').closest('label').hidden = style !== 'bands';
  $('shade').closest('label').hidden = style !== 'gradient';
  $('grain').closest('label').hidden = style !== 'gradient';
  $('reverse').lastChild.textContent = flat ? 'Swap colors' : 'Reverse elevations';
  document
    .querySelectorAll('[data-style]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.style === style));
  [flat ? 'Background' : 'Valleys', 'Slopes', 'Peaks', 'Contour lines'].forEach((label, i) => {
    if (flat && (i === 1 || i === 2)) return;
    const box = document.createElement('button');
    box.className = 'colorline';
    box.value = colors[i];
    colorButton(box, label, i);
    $('stops').append(box);
  });
}
const ranges = document.querySelectorAll('dialog .slider input[type=range]');
for (const el of ranges) {
  el.oninput = () => {
    slider(el);
    if (el.id !== 'bands') $(el.id + 'Val').value += '%';
    update();
  };
  el.oninput();
}
document.querySelectorAll('[data-style]').forEach(
  (b) =>
    (b.onclick = () => {
      if (style === b.dataset.style) return;
      transitionMap();
      style = b.dataset.style;
      editColors();
      update();
    }),
);
$('edit').onclick = () => {
  editColors();
  $('colors').showModal();
};
$('restore').onclick = () => {
  setPalette(palette);
  for (const s of $('colors').querySelectorAll('input[type=range]')) {
    s.value = s.defaultValue;
    s.oninput();
  }
  editColors();
};
$('reverse').onclick = () => {
  transitionMap();
  const last = style === 'flat' ? 3 : 2;
  [colors[0], colors[last]] = [colors[last], colors[0]];
  swatches();
  editColors();
  update();
};
const thumbs = document.createElement('canvas');
function resetView() {
  region === presetCount ? framing(1, 0.5, 0.5) : framing(1.35, 0.57, 0.5);
}
function choose(i) {
  transitionMap();
  region = i;
  const r = atlas[i];
  grid = r.field;
  $('name').textContent = $('current').textContent = r.name;
  $('country').textContent = r.place;
  $('coords').innerHTML = positions(r);
  $('thumb').src = r.thumb;
  [...$('regions').children].forEach((b, j) => {
    b.setAttribute('aria-pressed', i === j);
    b.lastElementChild.style.display = i === j ? 'block' : 'none';
  });
  resetView();
  syncLabels();
}
const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
$('search').oninput = () => {
  let visible = 0;
  [...$('regions').children].forEach((b, i) => {
    b.hidden = !fold(atlas[i].name + ' ' + atlas[i].place).includes(fold($('search').value.trim()));
    if (!b.hidden) visible++;
  });
  $('empty').hidden = !!visible;
};
const crs = L.CRS.EPSG3857;
const worldPoint = (lat, lon) => crs.latLngToPoint(L.latLng(lat, lon), 0).divideBy(256);
const worldKm = (lat) => 40075.017 * Math.cos((lat * Math.PI) / 180);
const kmOptions = [3, 5, 10, 20, 40, 80, 160, 320];
let map,
  locationJob,
  searchId = 0,
  saved = [],
  persistent = true;
try {
  saved = JSON.parse(localStorage.getItem('isoline-places') || '[]').filter(
    (p) =>
      Number.isFinite(p.lat) &&
      Number.isFinite(p.lon) &&
      kmOptions.includes(p.km) &&
      typeof p.name === 'string',
  );
} catch {
  persistent = false;
}
function store() {
  try {
    localStorage.setItem('isoline-places', JSON.stringify(saved));
  } catch {
    persistent = false;
  }
}
const notice = (t) => ($('message').textContent = t);
// Leaflet snaps pans to whole pixels. Keep an entered GPS fix exact until the user moves it.
let fix;
const position = () => fix || map.getCenter().wrap();
function selection() {
  const { lat, lng } = position(),
    km = +$('km').value;
  return {
    lat: +lat.toFixed(6),
    lon: +lng.toFixed(6),
    km,
    name: $('titleInput').value.trim() || 'Custom location',
  };
}
const savedIndex = (p) =>
  saved.findIndex(
    (s) => Math.abs(s.lat - p.lat) < 0.00001 && Math.abs(s.lon - p.lon) < 0.00001 && s.km === p.km,
  );
function locate() {
  const p = selection();
  $('point').textContent = `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`;
  const pixels = (256 * 2 ** map.getZoom() * p.km) / worldKm(p.lat),
    [w, h] = size();
  $('extent').style.width = pixels * Math.min(1, w / h || 1) + 'px';
  $('extent').style.height = pixels * Math.min(1, h / w || 1) + 'px';
  const saved = savedIndex(p) >= 0;
  $('bookmark').setAttribute('aria-pressed', saved);
  $('bookmark').title = saved ? 'Remove saved location' : 'Save location';
  $('bookmark').setAttribute('aria-label', $('bookmark').title);
}
function center(lat, lon, name, km = +$('km').value) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 85 || Math.abs(lon) > 180) {
    notice('Use latitude from −85 to 85 and longitude from −180 to 180.');
    return;
  }
  searchId++;
  $('applyMap').disabled = false;
  $('results').replaceChildren();
  $('km').value = km;
  $('distance').textContent = km + ' km';
  $('km').setAttribute('aria-label', 'Coverage: ' + km + ' km');
  $('titleInput').value = name.slice(0, 40);
  notice('');
  const z = Math.floor(
    Math.log2((Math.min(...[map.getSize().x, map.getSize().y]) * 0.86 * worldKm(lat)) / (256 * km)),
  );
  fix = L.latLng(lat, lon);
  map.setView(fix, clamp(z, 2, 16), { animate: false, reset: true });
  locate();
}
function setupMap() {
  if (map) {
    map.invalidateSize({ pan: false });
    return;
  }
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  map = L.map('picker', {
    minZoom: 2,
    maxZoom: 16,
    zoomAnimation: motion,
    fadeAnimation: motion,
    worldCopyJump: true,
    attributionControl: false,
    zoomControl: true,
    scrollWheelZoom: 'center',
    doubleClickZoom: 'center',
    touchZoom: 'center',
  });
  L.control.attribution({ prefix: false }).addTo(map);
  if (location.protocol.startsWith('http')) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      referrerPolicy: 'strict-origin-when-cross-origin',
      attribution:
        '© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      updateWhenIdle: true,
    })
      .on('tileerror', () => {
        if (!$('message').textContent) notice('Some map tiles are offline. You can still enter coordinates.');
      })
      .addTo(map);
  } else {
    map.setView([0, 0], 2, { animate: false });
    L.geoJSON(__land__, {
      interactive: false,
      style: { color: '#93cbd2', fillColor: '#488188', weight: 1, fillOpacity: 0.9 },
    }).addTo(map);
    map.attributionControl.addAttribution('Natural Earth · Mapzen');
    for (const preset of atlas.slice(0, presetCount)) {
      const point = worldPoint(preset.lat, preset.lon),
        d = preset.span / 2;
      const bounds = [-1, 1].map((sign) =>
        crs.pointToLatLng(point.add([sign * d, sign * d]).multiplyBy(256), 0),
      );
      L.imageOverlay(preset.img, bounds, { opacity: 0.65 }).addTo(map);
      L.circleMarker([preset.lat, preset.lon], { radius: 4, color: 'white' })
        .bindTooltip(preset.name)
        .addTo(map);
    }
    const localNames = L.layerGroup().addTo(map);
    map.on('moveend', () => {
      localNames.clearLayers();
      if (map.getZoom() < 9) return;
      const taken = [];
      for (const preset of atlas.slice(0, presetCount))
        for (const [kind, name, lat, lon] of preset.labels) {
          if (!['town', 'peak'].includes(kind) || name.length > 20 || !map.getBounds().contains([lat, lon]))
            continue;
          const pixel = map.latLngToContainerPoint([lat, lon]);
          const bounds = map.getSize();
          if (
            pixel.x < 74 ||
            pixel.y < 28 ||
            pixel.x > bounds.x - 74 ||
            pixel.y > bounds.y - 34 ||
            pixel.distanceTo(bounds.divideBy(2)) < 38
          )
            continue;
          if (taken.some((p) => Math.abs(p.x - pixel.x) < 162 && Math.abs(p.y - pixel.y) < 58)) continue;
          const el = document.createElement('span');
          el.textContent = name;
          localNames.addLayer(
            L.tooltip({ permanent: true, direction: 'center' }).setLatLng([lat, lon]).setContent(el),
          );
          taken.push(pixel);
        }
    });
  }
  map.on('click', (e) => {
    fix = e.latlng.wrap();
    map.panTo(e.latlng, { animate: motion });
    locate();
  });
  map.on('move zoom', locate);
  map.on('dragstart', () => (fix = null));
  map.on('keydown', (e) => {
    if (e.originalEvent.key.startsWith('Arrow')) fix = null;
  });
  map.on('dragstart click', () => {
    searchId++;
    $('query').value = '';
    results.replaceChildren();
    $('applyMap').disabled = false;
    $('titleInput').value = '';
    notice('');
  });
  new ResizeObserver(() => {
    if (!$('world').hidden && $('places').open) {
      map.invalidateSize({ animate: false });
      locate();
    }
  }).observe($('picker'));
}
let paneResize;
const places = $('places');
function showPane(key, p, opening = false) {
  const from = !opening && motionOK.matches ? places.offsetHeight : 0;
  paneResize?.cancel();
  places.classList.remove('resizing');
  for (const b of document.querySelectorAll('[data-pane]')) {
    const active = b.dataset.pane === key;
    $(b.dataset.pane).hidden = !active;
    b.setAttribute('aria-pressed', active);
  }
  $('placeBody').scrollTop = 0;
  searchId++;
  locationJob?.abort();
  $('results').replaceChildren();
  notice('');
  if (key === 'world') {
    $('query').value = '';
    setupMap();
    const r = p || atlas[region];
    center(r.lat, r.lon, r.name, r.km || 20);
  } else if (key === 'saved') {
    $('pins').replaceChildren();
    $('storage').textContent = !persistent
      ? 'Storage unavailable. Pins last until you close this page.'
      : saved.length
        ? 'Saved in this browser. Reloading the terrain requires internet.'
        : 'Tap the star on the map to save a location on this device.';
    for (const [i, s] of saved.entries()) {
      const row = document.createElement('div');
      row.className = 'row';
      const go = document.createElement('button'),
        remove = document.createElement('button');
      go.textContent = s.name + ' · ' + s.km + ' km';
      go.onclick = () => showPane('world', s);
      remove.className = 'square';
      remove.innerHTML = icon('x');
      remove.setAttribute('aria-label', 'Remove ' + s.name);
      remove.onclick = () => {
        saved.splice(i, 1);
        store();
        showPane('saved');
      };
      row.append(go, remove);
      $('pins').append(row);
    }
  } else {
    $('search').value = '';
    $('search').oninput();
  }
  const to = places.offsetHeight;
  if (from && from !== to) {
    places.classList.add('resizing');
    paneResize = places.animate(
      { height: [from + 'px', to + 'px'] },
      { duration: 355, easing: 'cubic-bezier(.25,.8,.25,1)' },
    );
    paneResize.onfinish = () => places.classList.remove('resizing');
  }
}
function openPicker(pane) {
  $('query').value = '';
  places.showModal();
  showPane(pane, null, true);
}
$('region').onclick = () => openPicker('library');
$('pickMap').onclick = () => openPicker('world');
document.querySelectorAll('[data-pane]').forEach((b) => (b.onclick = () => showPane(b.dataset.pane)));
$('tryMap').onclick = () => {
  showPane('world');
  $('query').value = $('search').value;
  $('find').requestSubmit();
};
$('km').onchange = $('fit').onclick = () => {
  const p = selection();
  center(p.lat, p.lon, $('titleInput').value);
};
$('bookmark').onclick = () => {
  const p = selection(),
    i = savedIndex(p);
  if (i < 0) saved.unshift(p);
  else saved.splice(i, 1);
  store();
  locate();
  notice(
    i >= 0
      ? 'Removed from saved places.'
      : persistent
        ? 'Saved in this browser.'
        : 'Saved for this session only.',
  );
};
$('gps').onclick = () => {
  const id = ++searchId;
  const fail = () => {
    if (id === searchId) notice('Location unavailable. Allow location access on HTTPS or paste coordinates.');
  };
  if (!navigator.geolocation) return fail();
  notice('Finding your location…');
  navigator.geolocation.getCurrentPosition(
    (p) => {
      if (id === searchId) center(p.coords.latitude, p.coords.longitude, 'My location');
    },
    fail,
    { timeout: 10000 },
  );
};
const searches = new Map(),
  results = $('results');
let cityIndex, suggestionTimer;
async function loadCities() {
  const bytes = Uint8Array.from(atob('__cities__'), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const rows = await new Response(stream).json();
  for (const row of rows) row[4] = fold(row[0]) + '|' + fold(row[4]);
  return rows;
}
async function suggest(q, id) {
  const key = fold(q).split(',')[0].trim();
  const exact = [],
    partial = [];
  const add = (p, terms) => {
    if (terms === key || terms.startsWith(key + '|') || terms.endsWith('|' + key)) exact.push(p);
    else if (partial.length < 5 && (terms.startsWith(key) || terms.includes('|' + key))) partial.push(p);
  };
  atlas.slice(0, presetCount).forEach((r, i) => add({ ...r, preset: i }, fold(r.name)));
  for (const p of saved) add({ ...p, place: 'Saved pin' }, fold(p.name));
  cityIndex ??= loadCities().catch(() => []);
  const cities = await cityIndex;
  if (id !== searchId) return [];
  const countries = Intl.DisplayNames && new Intl.DisplayNames(['en'], { type: 'region' });
  const area = fold(q.split(',')[1] || '').trim();
  for (const [name, country, lat, lon, terms] of cities) {
    if (!terms.startsWith(key) && !terms.includes('|' + key)) continue;
    const place = countries?.of(country) || country;
    if (area && !fold(place).includes(area) && country.toLowerCase() !== area) continue;
    add({ name, place, lat, lon }, terms);
    if (exact.length >= 5) break;
  }
  return [...exact, ...partial].slice(0, 5);
}
function renderPlaces(rows, hint = '') {
  results.replaceChildren();
  results.scrollTop = 0;
  for (const { name, lat, lon, place, preset, km } of rows) {
    const b = document.createElement('button'),
      title = document.createElement('span'),
      detail = document.createElement('small');
    b.innerHTML = icon(preset == null ? 'pin' : 'peak');
    title.textContent = name;
    detail.textContent =
      place + ' · ' + (preset == null ? `${lat.toFixed(3)}, ${lon.toFixed(3)}` : 'Open offline preset');
    title.append(detail);
    b.append(title);
    results.append(b);
    b.onclick = () => {
      searchId++;
      $('query').blur();
      if (preset != null) {
        choose(preset);
        dismiss(places);
        return;
      }
      center(lat, lon, name, km);
      $('query').value = name;
    };
  }
  if (hint) {
    const info = document.createElement('div');
    info.className = 'hint';
    info.textContent = hint;
    results.append(info);
  }
}
async function lookup(q, id) {
  if (searches.has(q)) return searches.get(q);
  const key = encodeURIComponent(q);
  const sources = [
    'https://photon.komoot.io/api/?q=' + key + '&limit=5',
    'https://geocoding-api.open-meteo.com/v1/search?name=' + key + '&count=5&language=en&format=json',
  ];
  let answered = false;
  for (const [i, url] of sources.entries()) {
    if (id !== searchId) break;
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) continue;
      const data = await res.json();
      const rows = i
        ? (data.results || []).map((p) => ({
            name: p.name,
            lat: p.latitude,
            lon: p.longitude,
            place: [p.admin1, p.country].filter(Boolean).join(', '),
          }))
        : data.features.map((f) => {
            const t = f.properties,
              [lon, lat] = f.geometry.coordinates,
              name = t.name || [t.street, t.housenumber].filter(Boolean).join(' ') || q;
            const place =
              [...new Set([t.city, t.state || t.county, t.country].filter((x) => x && x !== name))].join(
                ', ',
              ) ||
              t.type ||
              'Map';
            return { name, place, lat, lon };
          });
      const valid = rows.filter(
        (p) => p.name && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 85,
      );
      answered = true;
      if (valid.length) {
        searches.set(q, valid);
        return valid;
      }
    } catch {
    } finally {
      clearTimeout(timer);
    }
  }
  return answered ? [] : null;
}
$('query').oninput = () => {
  const id = ++searchId,
    q = $('query').value.trim();
  clearTimeout(suggestionTimer);
  results.replaceChildren();
  notice('');
  $('applyMap').disabled = !!q;
  if (q.length < 2 || /^[\d+.,;\s-]+$/.test(q)) return;
  suggestionTimer = setTimeout(async () => {
    const rows = await suggest(q, id);
    if (id === searchId) renderPlaces(rows);
  }, 100);
};
$('find').onsubmit = async (e) => {
  e.preventDefault();
  clearTimeout(suggestionTimer);
  const id = ++searchId,
    q = $('query').value.trim();
  if (!q) return;
  $('query').blur();
  $('applyMap').disabled = true;
  results.replaceChildren();
  notice('');
  const coords = q.match(
    /^([+-]?\d+(?:\.\d+)?)\s*°?\s*([NS]?)\s*[,;\s]\s*([+-]?\d+(?:\.\d+)?)\s*°?\s*([EW]?)$/i,
  );
  if (coords)
    return center(
      +coords[1] * (/s/i.test(coords[2]) ? -1 : 1),
      +coords[3] * (/w/i.test(coords[4]) ? -1 : 1),
      '',
    );
  if (/^[\d+.,;\s-]+$/.test(q)) return notice('Enter two decimal coordinates, for example 45.58, 25.56.');
  const online = lookup(q, id),
    local = await suggest(q, id);
  if (id !== searchId) return;
  renderPlaces(local, 'Searching online…');
  const remote = await online;
  if (id !== searchId) return;
  const rows = [...local];
  for (const p of remote || [])
    if (
      !rows.some(
        (r) =>
          fold(r.name) === fold(p.name) && Math.abs(p.lat - r.lat) < 0.02 && Math.abs(p.lon - r.lon) < 0.02,
      )
    )
      rows.push(p);
  renderPlaces(
    rows,
    rows.length
      ? ''
      : remote
        ? 'No matching places. Try a town or decimal coordinates.'
        : 'Online search didn’t respond. Try a city name, coordinates or an offline preset.',
  );
};
// Fetch only the Terrarium tiles intersecting the requested square. Decode heights before resampling.
async function terrain(r, signal) {
  const center = worldPoint(r.lat, r.lon),
    span = r.span;
  if (center.y - span / 2 < 0 || center.y + span / 2 > 1)
    throw Error('This area reaches beyond the polar map limit. Choose a smaller area.');
  const z = clamp(Math.floor(Math.log2(2 / span)), 1, 15),
    n = 2 ** z,
    x = (center.x - span / 2) * n,
    y = (center.y - span / 2) * n;
  const left = Math.floor(x),
    top = Math.floor(y),
    width = Math.ceil(x + n * span) - left,
    height = Math.ceil(y + n * span) - top;
  const tiles = await Promise.all(
    Array.from({ length: width * height }, async (_, i) => {
      const px = (left + (i % width) + n) % n,
        py = top + Math.floor(i / width);
      const tilePath = `terrarium/${z}/${px}/${py}.png`;
      let response;
      for (const base of [
        'https://s3.amazonaws.com/elevation-tiles-prod/',
        'https://elevation-tiles-prod.s3.amazonaws.com/',
      ]) {
        if (signal.aborted) throw signal.reason;
        try {
          response = await fetch(base + tilePath, { signal });
          if (response.ok) break;
        } catch {}
      }
      if (!response?.ok)
        throw Error('Custom terrain needs a connection to Mapzen. Retry online or choose an offline preset.');
      const tile = await createImageBitmap(await response.blob()),
        c = document.createElement('canvas');
      c.width = c.height = 256;
      const ctx = c.getContext('2d');
      ctx.drawImage(tile, 0, 0);
      tile.close();
      return ctx.getImageData(0, 0, 256, 256).data;
    }),
  );
  // Interpolate decoded heights, never the individual RGB bytes of a Terrarium tile.
  function elevation(u, v) {
    u = clamp(u, 0, width * 256 - 1);
    v = clamp(v, 0, height * 256 - 1);
    const tile = tiles[(v >> 8) * width + (u >> 8)];
    const k = ((v % 256) * 256 + (u % 256)) * 4;
    return Math.max(0, tile[k] * 256 + tile[k + 1] + tile[k + 2] / 256 - 32768);
  }
  const samples = new Float32Array(320 * 320);
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 0; i < samples.length; i++) {
    const u = 256 * (x - left + ((i % 320) / 319) * span * n) - 0.5;
    const v = 256 * (y - top + (Math.floor(i / 320) / 319) * span * n) - 0.5;
    const col = Math.floor(u),
      row = Math.floor(v),
      dx = u - col,
      dy = v - row;
    const north = elevation(col, row) * (1 - dx) + elevation(col + 1, row) * dx;
    const south = elevation(col, row + 1) * (1 - dx) + elevation(col + 1, row + 1) * dx;
    const h = north * (1 - dy) + south * dy;
    samples[i] = h;
    lo = Math.min(lo, h);
    hi = Math.max(hi, h);
  }
  if (hi - lo < 0.5) throw Error('No land relief here. Try a wider area or move inland.');
  for (let i = 0; i < samples.length; i++) samples[i] = (samples[i] - lo) / (hi - lo);
  return smoothTerrain(samples, 320);
}
$('applyMap').onclick = async () => {
  const r = selection();
  r.span = r.km / worldKm(r.lat);
  r.place = `${r.km} km · Custom area`;
  const job = (locationJob = new AbortController()),
    timer = setTimeout(() => job.abort('timeout'), 30000);
  const button = $('applyMap');
  button.textContent = 'Loading terrain…';
  button.disabled = true;
  notice('');
  $('world').inert = true;
  try {
    r.field = await terrain(r, job.signal);
    if (job.signal.aborted) return;
    draw(thumbs, 162, 126, r.field, true);
    r.thumb = thumbs.toDataURL();
    atlas[presetCount] = r;
    choose(presetCount);
    dismiss(places);
  } catch (error) {
    if (!job.signal.aborted || job.signal.reason === 'timeout')
      notice(
        error.name === 'Error'
          ? error.message
          : 'Could not load terrain. Check your connection or try another area.',
      );
    job.abort();
  } finally {
    clearTimeout(timer);
    button.disabled = false;
    button.textContent = 'Use this area';
    $('world').inert = false;
  }
};

const groups = {
  peak: 'Peaks',
  water: 'Water & glaciers',
  town: 'Towns & villages',
  landmark: 'Landmarks',
  road: 'Roads',
  trail: 'Trails & huts',
  ski: 'Ski runs',
};
const enabled = new Set();
const labelFonts = { sans: 'DM, sans-serif', serif: 'Instrument, serif', mono: 'monospace' };
let labelFont = 'sans';
function selectFont(font) {
  labelFont = font;
  for (const button of $('labelFonts').children)
    button.setAttribute('aria-pressed', button.dataset.font === font);
  update();
}
for (const button of $('labelFonts').children) button.onclick = () => selectFont(button.dataset.font);
Object.assign(icons, {
  water: 'M2 8q3 3 6 0t6 0t7 0M2 13q3 3 6 0t6 0t7 0M2 18q3 3 6 0t6 0t7 0',
  landmark: 'M3 9h18L12 3ZM6 12v6m6-6v6m6-6v6M3 21h18',
  road: 'M4 21 8 3m8 0 4 18M12 3v4m0 4v3m0 4v3',
  trail: 'M4 21l9-18 8 18M8 13l6 1-4 7',
});
for (const [key, name] of Object.entries(groups)) {
  const label = document.createElement('label');
  label.className = 'toggle';
  label.innerHTML = icon(key) + name + `<input type="checkbox" id="show-${key}" role="switch">`;
  label.lastChild.onchange = (e) => {
    if (e.target.checked) enabled.add(key);
    else enabled.delete(key);
    syncLabels();
  };
  $('categories').append(label);
}
$('labelsButton').onclick = () => {
  $('labels').showModal();
  syncLabels();
};
$('clearLayers').onclick = () => {
  enabled.clear();
  $('categories')
    .querySelectorAll('input')
    .forEach((el) => (el.checked = false));
  syncLabels();
};
async function fetchLabels(r) {
  const p = worldPoint(r.lat, r.lon),
    d = r.span / 2,
    corner = (sign) => crs.pointToLatLng(p.add([sign * d, -sign * d]).multiplyBy(256), 0).wrap();
  const sw = corner(-1),
    ne = corner(1),
    box = [sw.lat, sw.lng, ne.lat, ne.lng].map((n) => n.toFixed(6)).join(',');
  const detail =
    r.km > 40
      ? ''
      : `nwr[natural~"^(water|glacier|bay|beach)$"][name];node[waterway=waterfall][name];nwr[tourism~"^(attraction|viewpoint|museum|alpine_hut|camp_site)$"][name];nwr[historic~"^(castle|monument|ruins)$"][name];way[highway~"^(motorway|trunk|primary|secondary|tertiary|path|footway)$"][name];way[aerialway][name];`;
  const pistes = detail ? 'way["piste:type"=downhill][area!=yes];out geom 2500;' : '';
  const query = `[out:json][timeout:18][bbox:${box}];(node[natural=peak][name];node[place~"${detail ? '^(city|town|village|hamlet)$' : '^(town|city)$'}"][name];${detail});out center 4500;${pistes}`;
  const res = await fetch(
    'https://overpass.private.coffee/api/interpreter?data=' + encodeURIComponent(query),
    { signal: AbortSignal.timeout(24000) },
  );
  if (!res.ok) throw Error();
  const data = await res.json();
  if (data.remark) throw Error();
  return data.elements
    .map((e) => {
      const t = e.tags,
        pt = e.center || e;
      if (t['piste:type'] === 'downhill' && e.geometry?.length > 1)
        return [
          'ski',
          t['piste:name'] || t.name || t.ref || '',
          e.geometry.map(({ lat, lon }) => [lat, lon]),
        ];
      const kind =
        t.natural === 'peak'
          ? 'peak'
          : t.place
            ? 'town'
            : t.natural || t.waterway
              ? 'water'
              : t.aerialway ||
                  ['path', 'footway'].includes(t.highway) ||
                  ['alpine_hut', 'camp_site'].includes(t.tourism)
                ? 'trail'
                : t.highway
                  ? 'road'
                  : 'landmark';
      return [kind, t['piste:name'] || t.name, pt.lat, pt.lon];
    })
    .filter((f) => f[0] === 'ski' || f[1]);
}
function syncLabels() {
  const r = atlas[region],
    on = enabled.size > 0;
  $('layersState').textContent =
    enabled.size === 1 ? groups[[...enabled][0]] : on ? enabled.size + ' layers' : 'Off';
  if (on && !r.labels && !r.loading && !r.failed) {
    r.loading = true;
    fetchLabels(r)
      .then((features) => (r.labels = features))
      .catch(() => (r.failed = true))
      .finally(() => {
        r.loading = false;
        if (atlas[region] === r) syncLabels();
      });
  }
  const status = !on
    ? ''
    : r.loading
      ? 'Loading names from OpenStreetMap…'
      : r.failed
        ? 'Name lookup unavailable. '
        : r.km > 40
          ? 'Above 40 km, only peaks and towns are available.'
          : !r.labels.some((f) => enabled.has(f[0]))
            ? 'No features in this area for these layers.'
            : '';
  $('labelHint').textContent =
    status ||
    (on
      ? 'Names appear where they fit. Preview the final crop.'
      : 'Choose which names to include in your wallpaper.');
  $('layerStatus').textContent = status;
  $('layerStatus').hidden = !status;
  if (on && r.failed) {
    const b = document.createElement('button');
    b.textContent = 'Retry';
    b.onclick = () => {
      r.failed = false;
      syncLabels();
    };
    $('labelHint').append(b);
  }
  $('vector').disabled = $('download').disabled = $('save').disabled = on && !!r.loading;
  update();
}
function drawLabels(ctx, w, h, x0, y0, step, caption, vectorText, vectorRuns) {
  const r = atlas[region];
  if (!enabled.size || !r.labels) return;
  const base = worldPoint(r.lat, r.lon),
    runs = [],
    points = [];
  function project(lat, lon) {
    const delta = worldPoint(lat, lon).subtract(base);
    delta.x -= Math.round(delta.x);
    return [(319 * (0.5 + delta.x / r.span) - x0) / step, (319 * (0.5 + delta.y / r.span) - y0) / step];
  }
  const inside = ([x, y]) => x > 0 && y > 0 && x < w && y < h;
  for (const [key, name, location, lon] of r.labels) {
    if (!enabled.has(key)) continue;
    let anchor;
    if (key === 'ski') {
      // Each way is independent. Never join nearby pistes or draw a line between label centers.
      const path = location.map(([lat, lng]) => project(lat, lng));
      if (
        path.every(([x]) => x < 0) ||
        path.every(([x]) => x > w) ||
        path.every(([, y]) => y < 0) ||
        path.every(([, y]) => y > h)
      )
        continue;
      runs.push(path);
      const visible = path.filter(inside);
      anchor = visible[Math.floor(visible.length / 2)];
    } else anchor = project(location, lon);
    if (!name || !anchor || !inside(anchor)) continue;
    const [x, y] = anchor;
    points.push({ x, y, name, key, d: Math.hypot(x - w / 2, y - h / 2) });
  }
  points.sort((a, b) => a.d - b.d);
  const main = ctx.canvas === $('map'),
    short = Math.min(w, h),
    unit = Math.sqrt(w * h),
    em = (Math.max(main ? (10 * w) / ctx.canvas.clientWidth : 0, unit * 0.014) * $('typeSize').value) / 100,
    boxes = [],
    names = new Set(),
    color = $('textColor').value,
    limit = Math.ceil($('frequency').value * 0.42);
  const [a, b, c] = color
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
  ctx.save();
  ctx.font = `600 ${em}px ${labelFonts[labelFont]}`;
  ctx.fillStyle = color;
  ctx.strokeStyle = a * 0.3 + b * 0.59 + c * 0.11 > 135 ? '#04131fe0' : '#fffffff0';
  ctx.lineWidth = em * 0.24;
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  if (runs.length) {
    const strokes = [
      [ctx.strokeStyle, em * 0.25],
      [color, em * 0.12],
    ];
    if (vectorRuns) vectorRuns(runs, strokes);
    else {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const path of runs) {
        ctx.moveTo(...path[0]);
        for (let i = 1; i < path.length; i++) ctx.lineTo(...path[i]);
      }
      for (const [stroke, width] of strokes) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  const order = [...enabled];
  const blocked = main
    ? [...document.querySelectorAll('.brand,#about,.location,.tools,.panel')].map((el) =>
        el.getBoundingClientRect(),
      )
    : [];
  const scale = main ? w / ctx.canvas.clientWidth : 1;
  // Give each active category a chance before filling the remaining space by distance.
  const first = order.map((key) => points.find((f) => f.key === key)).filter(Boolean);
  for (const { x, y, name, key } of [...first, ...points]) {
    if (names.has(name)) continue;
    const tw = ctx.measureText(name).width,
      start = x + tw + em * 2 < w ? x + em * 0.7 : x - tw - em * 0.7;
    const left = Math.min(x - em * 0.5, start),
      right = Math.max(x + em * 0.5, start + tw);
    if (
      blocked.some(
        (rect) =>
          left < rect.right * scale + em &&
          right > rect.left * scale - em &&
          y > rect.top * scale - em &&
          y < rect.bottom * scale + em,
      )
    )
      continue;
    if (left < em || right > w - em || y < em * 1.3 || y > h - em * 2 || (caption && y > h - short * 0.25))
      continue;
    if (boxes.some((p) => Math.abs(y - p.y) < em * 2.2 && left < p.right + em && right > p.left - em))
      continue;
    names.add(name);
    boxes.push({ left, right, y });
    vectorText?.(name, start, y, em, key === 'ski' ? null : [key, x]);
    ctx.strokeText(name, start, y);
    ctx.fillText(name, start, y);
    if (key !== 'ski') {
      ctx.beginPath();
      if (key === 'peak') {
        ctx.moveTo(x, y - em * 0.36);
        ctx.lineTo(x - em * 0.32, y + em * 0.22);
        ctx.lineTo(x + em * 0.32, y + em * 0.22);
        ctx.closePath();
      } else ctx.arc(x, y, em * 0.21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
    }
    if (names.size >= limit) break;
  }
  if (names.size || runs.length) {
    const fs = unit * 0.009;
    ctx.font = `500 ${fs}px DM, sans-serif`;
    ctx.textAlign = 'right';
    ctx.lineWidth = fs * 0.23;
    const credit = '© OpenStreetMap contributors · openstreetmap.org/copyright';
    vectorText?.(credit, w - fs, h - fs, fs, null, true);
    ctx.strokeText(credit, w - fs, h - fs, w * 0.85);
    ctx.fillText(credit, w - fs, h - fs, w * 0.85);
  }
  ctx.restore();
}

$('shuffle').onclick = () => {
  const other = (i, n) => (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
  setPalette(other(palette, palettes.length));
  choose(other(region, presetCount));
};
$('about').onclick = () => $('info').showModal();
async function dismiss(d, result = '') {
  if (!d.open || d.inert) return;
  if (d === places) {
    searchId++;
    locationJob?.abort();
  }
  // Keep the dialog in the top layer until its exit finishes, including in WebKit.
  d.inert = true;
  const exits = d.getAnimations().filter((a) => ['transform', 'opacity'].includes(a.transitionProperty));
  if (exits.length) await Promise.allSettled(exits.map((a) => a.finished));
  if (d === places) paneResize?.cancel();
  d.close(result);
  d.inert = false;
}
document.querySelectorAll('dialog').forEach((d) => {
  d.querySelectorAll('.close').forEach((b) => (b.onclick = () => dismiss(d)));
  d.oncancel = (e) => {
    e.preventDefault();
    dismiss(d);
  };
  d.onclick = (e) => {
    const box = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    )
      dismiss(d);
  };
});
const optionsDialog = $('options'),
  list = $('optionList');
for (const field of [$('km'), $('resolution'), $('phoneModel')])
  field.onclick = () => {
    const distance = field.id === 'km';
    const phones = field.id === 'phoneModel';
    $('optionHeading').textContent = distance ? 'Map coverage' : phones ? 'Phone model' : 'Resolution';
    list.replaceChildren();
    const rows = distance
      ? kmOptions.map((k) => [k + ' km', k, k < 10 ? 'Local' : k <= 40 ? 'Area' : 'Region', 'target'])
      : formats.map(([title, w, h], i) => [
          title,
          i,
          title === 'Custom' ? 'Set size' : `${w} × ${h}`,
          title === 'Custom' ? 'pen' : h > w ? 'phone' : 'desktop',
        ]);
    for (const [label, value, detail, symbol] of rows) {
      const model = !distance && formats[value][3];
      if (phones && !model) continue;
      if (model && !phones && value !== +field.value) continue;
      const b = document.createElement('button');
      b.value = value;
      b.setAttribute('aria-pressed', +field.value === value);
      if (model) b.className = 'model';
      b.innerHTML = `${icon(symbol)}<span>${label}</span><small>${detail}</small>${icon('check')}`;
      b.onclick = async () => {
        await dismiss(optionsDialog);
        field.value = value;
        field.onchange();
        if (label === 'Custom') $('cw').focus();
      };
      list.append(b);
    }
    if (field.id === 'resolution') {
      const devices = document.createElement('button');
      devices.innerHTML = `${icon('phone')}<span>Phone models</span><small>Topo Lab</small>${icon('expand')}`;
      devices.onclick = async () => {
        await dismiss(optionsDialog);
        lab.querySelector('[data-device=phone]').click();
        tab = 'devices';
        $('openLab').click();
      };
      list.append(devices);
    }
    const rect = field.getBoundingClientRect();
    optionsDialog.style.setProperty('--right', Math.max(12, innerWidth - rect.right - 8) + 'px');
    optionsDialog.style.setProperty(
      '--bottom',
      Math.min(innerHeight * 0.28, innerHeight - rect.top + 8) + 'px',
    );
    optionsDialog.showModal();
    list.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    document.activeElement.scrollIntoView({ block: 'nearest' });
  };
list.onkeydown = (e) => {
  const all = [...list.children],
    i = all.indexOf(e.target),
    n = all.length;
  const j = { ArrowUp: (i + n - 1) % n, ArrowDown: (i + 1) % n, Home: 0, End: n - 1 }[e.key];
  if (j !== undefined) {
    e.preventDefault();
    all[j].focus();
  }
};
const paint = $('paint'),
  spectrum = $('spectrum'),
  hue = $('hue'),
  code = $('code');
function colorButton(button, label, index) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = `<i></i>${label}<span></span>${icon('down')}`;
  const show = (hex) => {
    button.value = hex;
    button.firstChild.style.background = hex;
    button.querySelector('span').textContent = hex.toUpperCase();
  };
  show(button.value);
  button.onclick = () => {
    const original = button.value;
    $('paintTitle').textContent = label;
    $('previous').firstElementChild.style.background = original;
    let s, v;
    function preview(hex, typing = false) {
      show(hex);
      if (index !== undefined) {
        colors[index] = hex;
        swatches();
      }
      update();
      spectrum.style.setProperty('--base', `hsl(${hue.value} 100% 50%)`);
      spectrum.style.setProperty('--x', s * 100 + '%');
      spectrum.style.setProperty('--y', (1 - v) * 100 + '%');
      spectrum.setAttribute(
        'aria-label',
        `Saturation ${Math.round(s * 100)}%, brightness ${Math.round(v * 100)}%. Use arrow keys to adjust.`,
      );
      $('previous').lastElementChild.style.background = hex;
      if (!typing) code.value = hex.toUpperCase();
    }
    function read(hex, typing = false) {
      const [r, g, b] = hex
          .slice(1)
          .match(/../g)
          .map((t) => parseInt(t, 16) / 255),
        max = Math.max(r, g, b),
        d = max - Math.min(r, g, b);
      if (d)
        hue.value =
          (((max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 6) % 6) * 60;
      v = max;
      s = max ? d / max : 0;
      preview(hex, typing);
    }
    function mix() {
      const channels = [5, 3, 1].map((i) => {
        const k = (i + hue.value / 60) % 6;
        return Math.round(255 * v * (1 - s * clamp(Math.min(k, 4 - k))))
          .toString(16)
          .padStart(2, '0');
      });
      preview('#' + channels.join(''));
    }
    spectrum.onpointerdown = spectrum.onpointermove = (e) => {
      if (e.type === 'pointerdown') {
        spectrum.focus({ preventScroll: true });
        spectrum.setPointerCapture(e.pointerId);
      }
      if (!spectrum.hasPointerCapture(e.pointerId)) return;
      const rect = spectrum.getBoundingClientRect();
      s = clamp((e.clientX - rect.left) / rect.width);
      v = 1 - clamp((e.clientY - rect.top) / rect.height);
      mix();
    };
    spectrum.onkeydown = (e) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      const d = e.shiftKey ? 0.1 : 0.01;
      s = clamp(s + d * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')));
      v = clamp(v + d * ((e.key === 'ArrowUp') - (e.key === 'ArrowDown')));
      mix();
    };
    hue.oninput = mix;
    code.oninput = () => {
      if (code.validity.valid) read('#' + code.value.replace('#', ''), true);
    };
    code.onkeydown = (e) => {
      if (e.key === 'Enter') $('applyColor').click();
    };
    $('previous').onclick = () => {
      transitionMap();
      read(original);
    };
    $('samples').replaceChildren();
    for (const hex of [...colors, '#ffffff', '#000000']) {
      const b = document.createElement('button');
      b.title = hex;
      b.setAttribute('aria-label', 'Use ' + hex);
      b.style.setProperty('--sample', hex);
      b.onclick = () => {
        transitionMap();
        read(hex);
      };
      $('samples').append(b);
    }
    paint.returnValue = '';
    paint.onclose = () => {
      if (paint.returnValue !== 'apply') preview(original);
      else update();
    };
    $('applyColor').onclick = () => {
      if (code.reportValidity()) dismiss(paint, 'apply');
    };
    hue.value = 205;
    read(original);
    paint.showModal();
    paint.querySelector('.body').scrollTop = 0;
  };
}
colorButton($('textColor'), 'Label color');

function size() {
  return $('custom').hidden ? formats[+$('resolution').value].slice(1, 3) : [+$('cw').value, +$('ch').value];
}
function format() {
  const [title, , , model] = formats[+$('resolution').value];
  if (model || !$('phoneModel').value)
    $('phoneModel').value = model ? $('resolution').value : formats.findIndex((entry) => entry[3]);
  $('custom').hidden = title !== 'Custom';
  const [w, h] = size();
  $('format').textContent = model ? 'Phone' : title.replace('Desktop ', '');
  $('resolution').title = model ? title : 'Resolution';
  $('device').innerHTML = icon(h > w ? 'phone' : 'desktop');
  $('dims').textContent = `${w} × ${h}`;
}
if (innerWidth < 600) $('resolution').value = '5';
$('resolution').onchange = $('cw').oninput = $('ch').oninput = format;
format();
function valid() {
  if (!$('custom').hidden)
    for (const input of [$('cw'), $('ch')]) {
      input.required = true;
      if (!input.reportValidity()) return false;
    }
  return true;
}
$('view').onclick = $('preview').onclick = () => {
  if (valid()) {
    $('crop').showModal();
    $('outputSize').textContent = size().join(' × ') + ' px';
    redraw();
  }
};
$('caption').onchange = () => redraw();
$('crop').onclose = () => redraw();
// Sample the same bicubic surface as the canvas. Trace beyond the crop so the
// closed edges of the contour polygons never leave a frame around the artwork.
function svgArtwork(w, h, caption) {
  const n = Math.sqrt(grid.length),
    long = Math.max(w, h),
    step = (n - 5) / (long * zoom);
  const x0 = 2 + cx * (n - 5) - (w * step) / 2,
    y0 = 2 + cy * (n - 5) - (h * step) / 2;
  const scale = long / 900,
    pad = 4,
    nx = Math.ceil(w / scale) + 2 * pad,
    ny = Math.ceil(h / scale) + 2 * pad;
  const values = new Float32Array(nx * ny),
    row = new Float32Array(n);
  for (let y = 0; y < ny; y++) {
    const fy = clamp(y0 + (y - pad + 0.5) * scale * step, 1, n - 2.001),
      j = Math.floor(fy);
    for (let x = 0, i = j * n; x < n; x++, i++)
      row[x] = cubic(grid[i - n], grid[i], grid[i + n], grid[i + 2 * n], fy - j);
    for (let x = 0; x < nx; x++) {
      const fx = clamp(x0 + (x - pad + 0.5) * scale * step, 1, n - 2.001),
        i = Math.floor(fx);
      values[y * nx + x] = cubic(row[i - 1], row[i], row[i + 1], row[i + 2], fx - i);
    }
  }
  const trace = window.isolines().size([nx, ny]);
  const coord = (x) => Math.round((x - pad) * scale * 100) / 100;
  function path(level) {
    const parts = [];
    for (const rings of trace.contour(values, level).coordinates)
      for (const ring of rings) {
        const points = [];
        for (let i = 0; i < ring.length - 1; i++) {
          const [x, y] = ring[i],
            prev = ring[i - 1],
            next = ring[i + 1];
          if (prev && ((x === prev[0] && x === next[0]) || (y === prev[1] && y === next[1]))) continue;
          points.push(coord(x) + ',' + coord(y));
        }
        if (points.length > 2) parts.push('M' + points.join(' ') + 'Z');
      }
    return parts.join('');
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  function add(parent, tag, attributes, text) {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  }
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  add(svg, 'title', {}, atlas[region].name);
  add(svg, 'rect', { width: w, height: h, fill: colors[0] });
  if (style === 'bands') {
    const group = add(svg, 'g', { id: 'elevation-bands', 'fill-rule': 'evenodd' }),
      bands = +$('bands').value - 1,
      [table] = ramp(colors, $('mid').value / 100);
    for (let i = 1; i <= bands; i++) {
      const idx = 3 * Math.round((1023 * i) / bands),
        d = path(0.14 + (i - 0.5) / (bands * 1.16));
      if (d)
        add(group, 'path', {
          d,
          fill: `rgb(${Math.round(table[idx])},${Math.round(table[idx + 1])},${Math.round(table[idx + 2])})`,
        });
    }
  }
  const weight = (+$('weight').value * long) / 1360,
    density = +$('density').value,
    opacity = $('opacity').value / 100;
  if (weight && opacity) {
    const lines = add(svg, 'g', {
      id: 'contours',
      fill: 'none',
      stroke: colors[3],
      opacity,
      'stroke-linejoin': 'round',
    });
    for (let i = 1; i <= density; i++) {
      const d = path(i / density);
      if (d) add(lines, 'path', { d, 'stroke-width': weight * (i % 5 ? 0.9 : 1.64), 'data-level': i });
    }
  }
  const ctx = document.createElement('canvas').getContext('2d');
  if (enabled.size || caption) {
    const fonts = [...document.querySelector('style').sheet.cssRules].filter(
      (rule) => rule.type === CSSRule.FONT_FACE_RULE,
    );
    add(svg, 'style', {}, fonts.map((rule) => rule.cssText).join('\n'));
  }
  const labels = add(svg, 'g', {
    id: 'labels',
    'paint-order': 'stroke',
    'stroke-linejoin': 'round',
  });
  function vectorText(name, x, y, size, marker, credit) {
    const attrs = { fill: ctx.fillStyle, stroke: ctx.strokeStyle, 'stroke-width': ctx.lineWidth };
    const t = add(
      labels,
      'text',
      {
        ...attrs,
        x,
        y,
        'font-size': size,
        'font-family': labelFonts[credit ? 'sans' : labelFont],
        'font-weight': credit ? 500 : 600,
        'dominant-baseline': credit ? 'auto' : 'central',
        'text-anchor': credit ? 'end' : 'start',
      },
      name,
    );
    t.setAttribute('textLength', Math.min(ctx.measureText(name).width, w * 0.85));
    t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    if (marker) {
      const [key, m] = marker;
      if (key === 'peak')
        add(labels, 'path', {
          ...attrs,
          d: `M${m} ${y - size * 0.36}l${-size * 0.32} ${size * 0.58}h${size * 0.64}Z`,
        });
      else add(labels, 'circle', { ...attrs, cx: m, cy: y, r: size * 0.21 });
    }
  }
  drawLabels(ctx, w, h, x0, y0, step, caption, vectorText, (runs, strokes) => {
    const group = add(labels, 'g', { id: 'ski-runs', fill: 'none', 'stroke-linecap': 'round' });
    const d = runs
      .map((path) => 'M' + path.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '))
      .join('');
    for (const [stroke, width] of strokes) add(group, 'path', { d, stroke, 'stroke-width': width });
  });
  if (caption) {
    const unit = Math.min(w, h),
      m = unit * 0.065;
    for (const [text, y, size, font] of [
      [atlas[region].name, h - m - unit * 0.043, unit * 0.1, 'Instrument,serif'],
      [$('coords').textContent, h - m, unit * 0.021, 'monospace'],
    ]) {
      ctx.font = `${size}px ${font}`;
      add(
        svg,
        'text',
        {
          x: m,
          y,
          fill: 'white',
          'font-size': size,
          'font-family': font,
          textLength: Math.min(ctx.measureText(text).width, w - 2 * m),
          lengthAdjust: 'spacingAndGlyphs',
        },
        text,
      );
    }
  }
  for (const { id, vertical, stops, opacity } of fadeLayers(w, h, !!formats[+$('resolution').value][3])) {
    const gradient = add(svg, 'linearGradient', { id, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 });
    for (const [offset, alpha] of stops)
      add(gradient, 'stop', { offset, 'stop-color': '#050b14', 'stop-opacity': alpha });
    add(svg, 'rect', { width: w, height: h, fill: `url(#${id})`, opacity });
  }
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
}

let busy = false;
$('vector').onclick =
  $('download').onclick =
  $('save').onclick =
    async (e) => {
      if (busy || !grid || !valid()) return;
      const btn = e.currentTarget,
        old = btn.innerHTML,
        vector = btn === $('vector');
      busy = true;
      btn.disabled = true;
      btn.textContent = vector ? '…' : 'Saving…';
      const [w, h] = size(),
        r = atlas[region],
        c = document.createElement('canvas');
      try {
        await document.fonts.ready;
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        let blob;
        if (vector) blob = svgArtwork(w, h, $('caption').checked);
        else {
          deviceArt(c, formats[+$('resolution').value][3] ? 'phone' : 'desktop', w, h);
          blob = await new Promise((res) => c.toBlob(res, 'image/png'));
          if (!blob) throw Error('PNG encoding failed');
        }
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Topo-${r.name.replaceAll(' ', '-')}-${w}x${h}.${vector ? 'svg' : 'png'}`;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      } catch (err) {
        console.error(err);
        alert('This size could not be rendered on your device. Try a smaller resolution.');
      } finally {
        c.width = c.height = 1;
        btn.innerHTML = old;
        btn.disabled = false;
        busy = false;
      }
    };
const mobile = matchMedia('(max-width:760px)'),
  bar = $('sheetBar'),
  toggle = $('sheetToggle'),
  main = document.querySelector('main');
let swipe;
function setSheet(open) {
  swipe = null;
  main.style.removeProperty('--offset');
  main.classList.remove('dragging');
  main.classList.toggle('folded', !open);
  toggle.setAttribute('aria-expanded', open);
  $('settings').inert = !open;
}
function layout() {
  setSheet(true);
  (mobile.matches ? bar : $('settings').parentElement).append($('exports'));
}
mobile.onchange = layout;
layout();
toggle.onclick = (e) => {
  if (e.detail === 0) setSheet(main.classList.contains('folded'));
};
bar.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('#exports')) return;
  const open = !main.classList.contains('folded');
  swipe = { start: e.clientY, open, moved: false, room: $('settings').offsetHeight };
  toggle.setPointerCapture(e.pointerId);
};
toggle.onpointermove = (e) => {
  if (!swipe || !toggle.hasPointerCapture(e.pointerId)) return;
  const dy = e.clientY - swipe.start;
  if (!swipe.moved && Math.abs(dy) < 6) return;
  swipe.moved = true;
  main.classList.add('dragging');
  main.style.setProperty('--offset', clamp(dy + (swipe.open ? 0 : swipe.room), 0, swipe.room) + 'px');
};
toggle.onpointerup = (e) => {
  if (!swipe) return;
  const dy = e.clientY - swipe.start,
    drag = swipe.moved;
  setSheet(drag ? (Math.abs(dy) > 36 ? dy < 0 : swipe.open) : !swipe.open);
};
toggle.onpointercancel = () => {
  if (swipe) setSheet(swipe.open);
};
// Keep scrolling native for keyboard, wheel and momentum. Only the rail is custom.
for (const view of document.querySelectorAll(
  '#settings,#placeBody,#infoBody,.drawer .body,#optionList,#results,#labBody',
)) {
  const rail = document.createElement('span'),
    thumb = document.createElement('i');
  rail.className = 'rail';
  rail.hidden = true;
  rail.setAttribute('aria-hidden', 'true');
  rail.append(thumb);
  view.after(rail);
  view.classList.add('scrollable');
  let travel = 0,
    limit = 0,
    grab = 0;
  function sync() {
    if (limit > 0) thumb.style.transform = `translateY(${clamp(view.scrollTop / limit) * travel}px)`;
  }
  function measure() {
    const h = view.clientHeight,
      inset = view === results ? 7 : 12;
    limit = view.scrollHeight - h;
    rail.hidden = limit < 2 || h < 50;
    if (rail.hidden) return;
    const length = h - 2 * inset,
      size = Math.min(length - 4, Math.max(32, (length * h) / view.scrollHeight));
    travel = length - size;
    rail.style.top = view.offsetTop + inset + 'px';
    rail.style.left = view.offsetLeft + view.offsetWidth - 14 + 'px';
    rail.style.height = length + 'px';
    thumb.style.height = size + 'px';
    sync();
  }
  const observer = new ResizeObserver(measure);
  function observe() {
    observer.disconnect();
    observer.observe(view);
    for (const child of view.children) observer.observe(child);
  }
  new MutationObserver(observe).observe(view, { childList: true });
  observe();
  view.addEventListener('scroll', sync, { passive: true });
  rail.onwheel = (e) => {
    e.preventDefault();
    view.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view.clientHeight : 1);
  };
  function drag(e) {
    const y = e.clientY - rail.getBoundingClientRect().top - grab;
    view.scrollTop = clamp(y / travel) * limit;
  }
  rail.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    rail.setPointerCapture(e.pointerId);
    rail.classList.add('active');
    grab = e.target === thumb ? e.clientY - thumb.getBoundingClientRect().top : thumb.offsetHeight / 2;
    drag(e);
  };
  rail.onpointermove = (e) => {
    if (rail.hasPointerCapture(e.pointerId)) drag(e);
  };
  rail.onlostpointercapture = () => rail.classList.remove('active');
}
new ResizeObserver(update).observe($('map'));
window.addEventListener('resize', update);
async function init() {
  for (const [i, r] of atlas.slice(0, presetCount).entries()) {
    const img = new Image();
    img.src = r.img;
    await img.decode();
    r.field = prepare(img);
    draw(thumbs, 162, 126, r.field, true);
    r.thumb = thumbs.toDataURL();
    const b = document.createElement('button');
    b.className = 'choice';
    b.innerHTML = `<img class="thumb" alt="" src="${r.thumb}"><span>${r.name}<small>${r.place}</small></span>${icon('check')}`;
    b.onclick = () => {
      choose(i);
      dismiss(places);
    };
    $('regions').append(b);
    if (i === 0) {
      choose(0);
    } else {
      b.setAttribute('aria-pressed', false);
      b.lastElementChild.style.display = 'none';
    }
  }
  $('shuffle').disabled = false;
}
$('shuffle').disabled = true;
