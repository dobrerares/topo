const defaultLimits = [1000, 2000, 3000];
const defaultSnow = '#b7d5e3';
let limits = [...defaultLimits],
  snow = defaultSnow,
  texture = 'pulp',
  azimuth = 305,
  byTime = false;
const altitudeColors = () => [...colors.slice(0, 3), snow];
function normalizedLimits() {
  const { min, max } = atlas[region];
  return limits.map((v) => (v - min) / (max - min));
}
const terrainInputs = ['depth', 'shadow', 'sunHeight', 'tilt', 'rotation', 'exaggeration', 'perspective'];
const terrainSliders = document.querySelectorAll('#terrain input[type=range]');
const today = new Date().toISOString().slice(0, 10);
$('sunDate').value = today;
$('sunTime').value = '07:00';
const degrees = Math.PI / 180;
// Approximate apparent solar time from longitude and the equation of time (NOAA).
function sunPosition() {
  if (!byTime) return [azimuth, +$('sunHeight').value];
  const { lat, lon } = atlas[region],
    phi = lat * degrees;
  const date = $('sunDate').valueAsDate,
    minutes = $('sunTime').valueAsNumber / 60000;
  const start = Date.UTC(date.getUTCFullYear(), 0, 1),
    end = Date.UTC(date.getUTCFullYear() + 1, 0, 1);
  const g = (2 * Math.PI * (date - start + (minutes - 720) * 60000)) / (end - start);
  const correction =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const hour = ((minutes + correction) / 4 + lon - 180) * degrees;
  const height = Math.asin(Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(hour));
  const bearing = Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi));
  return [(bearing / degrees + 180) % 360, height / degrees];
}
for (let i = 0; i < 4; i++) {
  const row = document.createElement('label');
  row.className = 'row';
  row.innerHTML = `<i></i>${i ? 'From' : 'Below'} ${i ? `<input type="number" min="0" max="9000" step="1" aria-label="Elevation ${i} in metres" />` : '<output></output>'} m`;
  if (i) {
    const input = row.querySelector('input');
    input.onchange = () => {
      limits[i - 1] = clamp(
        Math.round(input.valueAsNumber || 0),
        i === 1 ? 0 : limits[i - 2] + 1,
        i === 3 ? 9000 : limits[i] - 1,
      );
      syncTerrain();
      update();
    };
  }
  $('limits').append(row);
}
function syncTerrain() {
  const sun = $('sunOn').checked,
    view = $('reliefOn').checked;
  $('vector').hidden = sun || view || ['gradient', 'paper'].includes(style);
  $('mid').closest('label').hidden = ['flat', 'altitude'].includes(style);
  $('bands').closest('label').hidden = !['bands', 'paper'].includes(style);
  $('shade').closest('label').hidden = style !== 'gradient' || sun;
  $('grain').closest('label').hidden = style !== 'gradient' && !(style === 'paper' && texture !== 'smooth');
  $('material').hidden = style !== 'paper';
  $('lines').hidden = style === 'paper';
  $('altitudes').hidden = style !== 'altitude';
  const r = atlas[region];
  $('heightRange').textContent = `${r.name} · ${Math.round(r.min)}–${Math.round(r.max)} m`;
  [...$('limits').children].forEach((row, i) => {
    row.firstElementChild.style.background = altitudeColors()[i];
    row.lastElementChild.value = limits[Math.max(0, i - 1)];
  });
  for (const [key, selected] of [
    ['style', style],
    ['texture', texture],
    ['sun', byTime ? 'time' : 'manual'],
  ]) {
    for (const b of document.querySelectorAll(`[data-${key}]`))
      b.setAttribute('aria-pressed', b.dataset[key] === selected);
  }
  $('surfaceState').textContent = document.querySelector(`[data-style="${style}"]`).textContent;
  $('surfaceState').parentElement.classList.toggle('active', style !== 'gradient');
  $('viewState').textContent = view ? `Tilt ${$('tilt').value}°` : 'Off';
  $('sunState').parentElement.classList.toggle('active', sun);
  $('viewState').parentElement.classList.toggle('active', view);
  $('map').setAttribute(
    'aria-label',
    view
      ? '3D terrain. Drag to orbit. Use arrow keys to pan, plus and minus to zoom.'
      : 'Terrain. Drag or use arrow keys to pan, plus and minus to zoom.',
  );
  $('solarInputs').hidden = !byTime;
  $('sunHeight').disabled = byTime;
  const [direction, height] = sunPosition(),
    angle = Math.round(direction) % 360;
  $('compass').style.setProperty('--angle', direction + 'deg');
  $('compass').setAttribute('aria-valuenow', angle);
  $('bearing').value =
    angle + '° ' + ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(angle / 45) % 8];
  $('sunState').textContent = sun ? (height < 0 ? 'Night' : $('bearing').value) : 'Off';
  $('sunHeightVal').value = Math.round(height) + '°';
  $('sunHeight').style.setProperty('--p', Math.max(0, height) / 0.9 + '%');
  $('sunHint').textContent = byTime
    ? height < 0
      ? 'The sun is below the horizon.'
      : `Approximate solar position at ${r.name}. Times are UTC.`
    : 'Drag the sun around the compass to move the shadows.';
}
// Only sample the style cards while the surface picker is in use.
function previewSurfaces() {
  if (!grid || $('surface').hidden) return;
  const w = 320,
    h = 144,
    span = Math.sqrt(grid.length) - 5,
    step = span / (w * zoom),
    x = 2 + cx * span - (w * step) / 2,
    y = 2 + cy * span - (h * step) / 2;
  for (const button of $('surfaces').children) {
    let canvas = button.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.setAttribute('aria-hidden', 'true');
      button.prepend(canvas);
    }
    const ctx = canvas.getContext('2d');
    if (button.dataset.style === 'paper') drawPaper(ctx, w, h, x, y, step);
    else drawSurface(ctx, w, h, grid, false, x, y, step, button.dataset.style);
  }
}
$('surface').onchange = previewSurfaces;
for (const button of document.querySelectorAll('[data-pane-id]'))
  button.onclick = () => {
    syncTerrain();
    for (const tab of $('terrain').querySelectorAll('[data-pane-id]')) {
      const selected = tab.dataset.paneId === button.dataset.paneId;
      tab.setAttribute('aria-pressed', selected);
      $(tab.dataset.paneId).hidden = !selected;
    }
    if (!$('terrain').open) $('terrain').showModal();
    $('terrain').querySelector('.body').scrollTop = 0;
    previewSurfaces();
  };
for (const b of $('terrain').querySelectorAll('[data-style],[data-texture],[data-sun]'))
  b.onclick = () => {
    if (b.dataset.style) style = b.dataset.style;
    if (b.dataset.texture) {
      texture = b.dataset.texture;
      previewSurfaces();
    }
    if (b.dataset.sun) {
      byTime = b.dataset.sun === 'time';
      $('sunOn').checked = true;
    }
    transitionMap();
    syncTerrain();
    update();
  };
for (const s of terrainSliders) {
  slider(s);
  s.oninput = () => {
    slider(s);
    const camera = !!s.closest('#camera');
    if (camera) $('reliefOn').checked = true;
    if (s.id === 'sunHeight') $('sunOn').checked = true;
    if (camera || s.id === 'sunHeight') syncTerrain();
    update(true, camera);
  };
}
$('sunDate').onchange = $('sunTime').onchange = () => {
  if (!$('sunDate').value) $('sunDate').value = today;
  if (!$('sunTime').value) $('sunTime').value = '07:00';
  $('sunOn').checked = true;
  syncTerrain();
  update();
};
$('sunOn').onchange = $('reliefOn').onchange = () => {
  transitionMap();
  syncTerrain();
  update();
};
const compass = $('compass');
function aim(angle) {
  byTime = false;
  $('sunOn').checked = true;
  azimuth = (Math.round(angle) + 360) % 360;
  syncTerrain();
  update(true);
}
compass.onpointerdown = (e) => {
  compass.setPointerCapture(e.pointerId);
  compass.classList.add('dragging');
  compass.onpointermove(e);
};
compass.onpointermove = (e) => {
  if (!compass.hasPointerCapture(e.pointerId)) return;
  const rect = compass.getBoundingClientRect();
  aim(Math.atan2(e.clientX - rect.left - rect.width / 2, rect.top + rect.height / 2 - e.clientY) / degrees);
};
compass.onlostpointercapture = () => compass.classList.remove('dragging');
compass.onkeydown = (e) => {
  const step = { ArrowLeft: -1, ArrowDown: -1, ArrowUp: 1, ArrowRight: 1 }[e.key];
  if (step) {
    e.preventDefault();
    aim(sunPosition()[0] + step * (e.shiftKey ? 10 : 1));
  }
};
$('reset').onclick = () => {
  transitionMap();
  for (const s of terrainSliders) {
    s.value = s.defaultValue;
    slider(s);
  }
  style = 'gradient';
  limits = [...defaultLimits];
  texture = 'pulp';
  $('sunOn').checked = $('reliefOn').checked = byTime = false;
  azimuth = 305;
  $('sunDate').value = today;
  $('sunTime').value = '07:00';
  syncTerrain();
  resetView();
  update();
};
function orbit(dx, dy) {
  $('rotation').value = (+$('rotation').value + dx * 0.55 + 720) % 360;
  $('tilt').value = +$('tilt').value - dy * 0.4;
  slider($('rotation'));
  slider($('tilt'));
  $('viewState').textContent = `Tilt ${$('tilt').value}°`;
  update(true, true);
}
function drawRelief(ctx, field, long) {
  const size = long > 2600 ? 3072 : 2048;
  if (!reliefTexture || reliefTexture.width < size) {
    reliefTexture = document.createElement('canvas');
    draw(reliefTexture, size, size, field, false, false, true);
  }
  renderRelief(ctx, reliefTexture, field, {
    zoom,
    cx,
    cy,
    colors,
    tilt: +$('tilt').value,
    rotation: +$('rotation').value,
    exaggeration: +$('exaggeration').value,
    perspective: +$('perspective').value,
    sunlight: $('sunOn').checked,
  });
}

// Sweep the horizon from the sun-facing edge, carrying an interpolated shadow
// height from the previous row/column. Distances and elevations are both metres.
function lightSurface(ctx, w, h, x0, y0, step) {
  const [bearing, height] = sunPosition(),
    r = atlas[region],
    n = 320;
  const x = Math.sin(bearing * degrees),
    y = -Math.cos(bearing * degrees);
  const horizontal = Math.abs(x) > Math.abs(y),
    major = horizontal ? x : y,
    minor = horizontal ? y : x;
  const spacing = (r.span * worldKm(r.lat) * 1000) / (n - 1),
    scale = (r.max - r.min) / spacing;
  const drop = Math.tan(height * degrees) / (Math.abs(major) * scale),
    offset = minor / Math.abs(major);
  const mask = new Float32Array(n * n),
    horizon = new Float32Array(n * n);
  const sin = Math.sin(height * degrees),
    cos = Math.cos(height * degrees);
  for (let a = 0; a < n; a++) {
    const j = major > 0 ? n - 1 - a : a;
    for (let b = 0; b < n; b++) {
      const i = horizontal ? j + b * n : b + j * n;
      const prev = i + Math.sign(major) * (horizontal ? 1 : n);
      const next = prev + Math.sign(offset) * (horizontal ? n : 1);
      const projected =
        !a || b + offset < 0 || b + offset > n - 1
          ? -1
          : horizon[prev] * (1 - Math.abs(offset)) + horizon[next] * Math.abs(offset) - drop;
      horizon[i] = Math.max(grid[i], projected);
      const dx = ((grid[i + 1] - grid[i - 1]) * scale) / 2,
        dy = ((grid[i + n] - grid[i - n]) * scale) / 2;
      const direct = (sin - cos * (x * dx + y * dy)) / Math.sqrt(1 + dx * dx + dy * dy);
      const visibility = clamp(1 - (projected - grid[i]) * scale * 5);
      mask[i] = height < 0 ? 0.32 : 0.54 + 0.91 * clamp(direct) * visibility;
    }
  }
  const image = ctx.getImageData(0, 0, w, h),
    pixels = image.data;
  const warmth = height < 0 ? -0.24 : 0.32 * clamp(1 - height / 40);
  // Roll off highlights instead of clipping sunlit snow and contours to white.
  const expose = (v) => (v < 180 ? v : 255 - (75 * 75) / (v - 105));
  for (let j = 0, k = 0; j < h; j++) {
    const v = y0 + step * j,
      row = Math.floor(v),
      f = v - row;
    for (let i = 0; i < w; i++, k += 4) {
      const u = x0 + step * i,
        col = Math.floor(u),
        t = u - col,
        a = row * n + col;
      const l =
        (mask[a] * (1 - t) + mask[a + 1] * t) * (1 - f) + (mask[a + n] * (1 - t) + mask[a + n + 1] * t) * f;
      pixels[k] = expose(pixels[k] * l * (1 + warmth));
      pixels[k + 1] = expose(pixels[k + 1] * l);
      pixels[k + 2] = expose(pixels[k + 2] * l * (1 - warmth * 0.65));
    }
  }
  ctx.putImageData(image, 0, 0);
}
// The picker and full-size wallpaper use different crops. Keep their paths independent.
const paperCache = new WeakMap();
function drawPaper(ctx, w, h, x0, y0, step) {
  const count = +$('bands').value,
    long = Math.max(w, h),
    scale = long / 1360;
  const key = [region, w, h, x0, y0, step, count].join(':');
  let sheets = paperCache.get(ctx);
  if (sheets?.key !== key || sheets.field !== grid) {
    const path = contourPaths(w, h, x0, y0, step, long < 1000 ? 360 : 720, 24);
    const paths = Array.from({ length: count - 1 }, (_, i) => new Path2D(path((i + 1) / count)));
    sheets = { key, field: grid, paths };
    paperCache.set(ctx, sheets);
  }
  const [table] = ramp(colors, $('mid').value / 100);
  const depth = scale * $('depth').value;
  ctx.save();
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  for (const [i, path] of sheets.paths.entries()) {
    const index = Math.round((1023 * (i + 1)) / (count - 1)) * 3;
    const rgb = table.slice(index, index + 3);
    ctx.save();
    ctx.translate(0, depth);
    ctx.shadowColor = `rgba(0,0,0,${$('shadow').value / 110})`;
    ctx.shadowBlur = depth * 2.4;
    ctx.shadowOffsetX = depth * 0.8;
    ctx.shadowOffsetY = depth * 0.9;
    ctx.fillStyle = `rgb(${rgb.map((v) => v * 0.58).join(',')})`;
    ctx.fill(path, 'evenodd');
    ctx.restore();
    ctx.fillStyle = `rgb(${rgb.join(',')})`;
    ctx.fill(path, 'evenodd');
    ctx.strokeStyle = '#ffffff59';
    ctx.lineWidth = scale * 0.85;
    ctx.stroke(path);
  }
  ctx.restore();
  if (texture === 'smooth' || +$('grain').value === 0) return;
  const image = ctx.getImageData(0, 0, w, h),
    p = image.data,
    strength = $('grain').value / 100;
  let seed = 421;
  const weave = new Float32Array(long);
  if (texture === 'linen') for (let i = 0; i < long; i++) weave[i] = Math.sin((i * 1.9) / scale) * 14;
  for (let y = 0, k = 0; y < h; y++)
    for (let x = 0; x < w; x++, k += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const noise = (seed * 1.25e-8 + weave[x] + weave[y]) * strength;
      p[k] += noise;
      p[k + 1] += noise;
      p[k + 2] += noise;
    }
  ctx.putImageData(image, 0, 0);
}
