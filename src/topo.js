const icons = {
  share: 'M8 8H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-3M12 15V2m-5 5 5-5 5 5',
  contour:
    'M2 12C4 7 6 2 11 2S23 7 22 12 16 22 11 22 0 18 2 12ZM6 12C8 8 8 5 12 6S20 10 18 13 14 19 10 18 4 16 6 12ZM10 12Q12 8 14 12T10 14Z',
  relief: 'm2 17 6-11 4 5 4-8 6 14-10 5-10-5ZM8 6l2 10 6-13m-6 13 12 1M2 17l8-1 2 6',
  layers: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  track:
    'M5 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM19 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM8 18h10a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h10',
  down: 'M6 9l6 6 6-6',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  shuffle: 'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9c1.5-2 2.5-3 4-3h3m-3-3 3 3-3 3',
  pen: 'M15 5l4 4m-16 12 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z',
  undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  reset: 'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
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
$('offlineCopy').hidden = !atlas[0].features;
const formats = [
  ['Desktop 4K', 3840, 2160],
  ['Desktop QHD', 2560, 1440],
  ['Desktop HD', 1920, 1080],
  ['Laptop', 2880, 1800],
  ['Ultrawide', 3440, 1440],
  // Phone profiles include the display corner radius at native resolution.
  ['Phone', 1290, 2796, 'island', 165],
  ['Phone HD', 1080, 2400, 'pixel', 104],
  ['Tablet', 2048, 2732],
  ['Square', 2160, 2160],
  ['Custom', 2560, 1600],
  // Append to preserve the format IDs in existing design links.
  ['iPhone 17 / 17 Pro / 16 Pro', 1206, 2622, 'island', 186],
  ['iPhone 18 Pro Max / 17 Pro Max / 16 Pro Max', 1320, 2868, 'island', 186],
  ['iPhone 15 / 16', 1179, 2556, 'island', 165],
  ['iPhone 15 Plus', 1290, 2796, 'island', 165],
  ['iPhone 13 / 14', 1170, 2532, 'notch', 142],
  // Android frame radii are approximate. The Ultra has much squarer corners.
  ['Galaxy S25 / A55', 1080, 2340, 'galaxy', 86],
  ['Galaxy S25+', 1440, 3120, 'galaxy', 115],
  ['Pixel 9 Pro', 1280, 2856, 'pixel', 174],
  ['Pixel 9 Pro XL', 1344, 2992, 'pixel', 183],
  ['Galaxy S25 Ultra', 1440, 3120, 'galaxy', 56],
];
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
  drawPreview(c, grid, fast, preview && $('caption').checked);
  if (preview) drawFades(c, isPhone());
}
let reliefTexture;
function update(fast = false, cameraOnly = false) {
  if (!cameraOnly) reliefTexture = null;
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
  update(true, true);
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
    if ($('reliefOn').checked && !e.shiftKey) {
      orbit(e.clientX - old.clientX, e.clientY - old.clientY);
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
  const unit = {
    weight: ' px',
    routeWidth: ' px',
    pathWidth: ' px',
    halo: ' px',
    depth: ' px',
    exaggeration: '×',
    tilt: '°',
    rotation: '°',
    perspective: '°',
    sunHeight: '°',
    bands: '',
    density: '',
  };
  $(el.id + 'Val').value = (el.id === 'weight' ? v.toFixed(1) : v) + (unit[el.id] ?? '%');
}
function swatches() {
  [...$('palettes').children].forEach((el, i) => {
    const active = i === palette,
      stops = active ? colors : palettes[i].slice(1);
    stops.forEach((color, j) => (el.firstElementChild.children[j].style.fill = color));
    el.lastElementChild.textContent = stops.some((hex, j) => hex !== palettes[i][j + 1])
      ? 'Custom'
      : palettes[i][0];
    el.setAttribute('aria-pressed', active);
  });
}
function setPalette(i) {
  transitionMap();
  palette = i;
  colors = palettes[i].slice(1);
  snow = defaultSnow;
  swatches();
  update();
}
palettes.forEach(([name], i) => {
  const b = document.createElement('button');
  b.className = 'swatch';
  b.innerHTML = `<svg viewBox="0 0 48 48" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0H48V48H0Z"/>
    <path d="M0 21C12 9 21 24 27 10Q30 3 37 0H48V48H0Z"/>
    <path d="M0 36C12 19 27 35 34 17Q38 7 48 8V48H0Z"/>
    <path d="M10 48C17 39 32 46 40 31Q43 24 48 23V48Z"/>
  </svg><span>${name}</span>`;
  b.onclick = () => setPalette(i);
  $('palettes').append(b);
});
swatches();
function editColors() {
  $('stops').replaceChildren();
  const flat = style === 'flat';
  const labels =
    style === 'altitude'
      ? [`Below ${limits[0]} m`, ...limits.map((v) => `From ${v} m`), 'Contour lines']
      : [flat ? 'Background' : 'Valleys', 'Slopes', 'Peaks', 'Contour lines'];
  labels.forEach((label, i) => {
    if (flat && (i === 1 || i === 2)) return;
    if (style === 'paper' && i === 3) return;
    const index = style === 'altitude' ? [0, 1, 2, 4, 3][i] : i;
    const box = document.createElement('button');
    box.className = 'colorline';
    box.value = index === 4 ? snow : colors[index];
    colorButton(box, label, index);
    $('stops').append(box);
  });
}
const ranges = document.querySelectorAll(
  '#labels .slider input[type=range], #routes .slider input[type=range]',
);
for (const el of ranges) {
  el.oninput = () => {
    slider(el);
    if (el.closest('#pathStyle')) saveStroke();
    update();
  };
  slider(el);
}
$('edit').onclick = () => {
  editColors();
  $('colors').showModal();
  $('colors').querySelector('.body').scrollTop = 0;
};
$('restore').onclick = () => {
  setPalette(palette);
  editColors();
};
$('reverse').onclick = () => {
  transitionMap();
  if (style === 'altitude') [colors[0], colors[1], colors[2], snow] = altitudeColors().reverse();
  else {
    const last = style === 'flat' ? 3 : 2;
    [colors[0], colors[last]] = [colors[last], colors[0]];
  }
  swatches();
  editColors();
  update();
};
let selectionId = 0;
async function selectPreset(i) {
  const id = ++selectionId;
  try {
    await loadPreset(i);
    if (id !== selectionId) return;
    choose(i);
    if (places.open) dismiss(places);
  } catch (error) {
    if (id === selectionId) alert(error.message);
  }
}
function resetView() {
  region === presetCount ? framing(1, 0.5, 0.5) : framing(1.35, 0.57, 0.5);
}
function choose(i) {
  selectionId++;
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
  syncTerrain();
  syncRoute();
}
$('search').oninput = () => {
  let visible = 0;
  [...$('regions').children].forEach((b, i) => {
    b.hidden = !fold(atlas[i].name + ' ' + atlas[i].place).includes(fold($('search').value.trim()));
    if (!b.hidden) visible++;
  });
  $('empty').hidden = !!visible;
};
// Normalized Web Mercator, independent of the interactive map picker.
function worldPoint(lat, lon) {
  const phi = (clamp(lat, -85.05112878, 85.05112878) * Math.PI) / 180;
  return { x: lon / 360 + 0.5, y: 0.5 - Math.asinh(Math.tan(phi)) / (2 * Math.PI) };
}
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
  } else if (!atlas[0].features) {
    map.setView([0, 0], 2, { animate: false });
    L.geoJSON(__land__, {
      interactive: false,
      style: { color: '#93cbd2', fillColor: '#488188', weight: 1, fillOpacity: 0.9 },
    }).addTo(map);
    map.attributionControl.addAttribution('Natural Earth · Mapzen');
    for (const preset of atlas.slice(0, presetCount)) {
      const point = L.point(worldPoint(preset.lat, preset.lon)),
        d = preset.span / 2;
      const bounds = [-1, 1].map((sign) =>
        L.CRS.EPSG3857.pointToLatLng(point.add([sign * d, sign * d]).multiplyBy(256), 0),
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
          if (
            !['town', 'peak'].includes(kind) ||
            Array.isArray(lat) ||
            name.length > 20 ||
            !map.getBounds().contains([lat, lon])
          )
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
let paneResize, mapLibrary;
const places = $('places');
async function showPane(key, p, opening = false) {
  const id = ++selectionId;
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
  if (key === 'world') $('query').value = '';
  else if (key === 'saved') {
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
  if (key !== 'world') return;
  const world = $('world');
  if (!window.L) {
    world.inert = true;
    notice('Loading map…');
    try {
      mapLibrary ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.onload = resolve;
        script.onerror = reject;
        script.src = 'data/leaflet.js';
        document.head.append(script);
      });
      await mapLibrary;
    } catch {
      mapLibrary = null;
      if (id === selectionId) notice('Could not load the map. Reopen Map to retry.');
      return;
    }
    if (id !== selectionId) return;
  }
  world.inert = false;
  setupMap();
  const r = p || atlas[region];
  center(r.lat, r.lon, r.name, r.km || 20);
  return true;
}
function openPicker(pane) {
  $('query').value = '';
  places.showModal();
  showPane(pane, null, true);
}
$('region').onclick = () => openPicker('library');
$('pickMap').onclick = () => openPicker('world');
document.querySelectorAll('[data-pane]').forEach((b) => (b.onclick = () => showPane(b.dataset.pane)));
$('tryMap').onclick = async () => {
  if (!(await showPane('world'))) return;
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
  cityIndex = new Map(),
  results = $('results');
let suggestionTimer;
async function unpack(encoded) {
  let source;
  if (encoded.startsWith('data/')) {
    const response = await fetch(encoded);
    if (!response.ok) throw Error('Could not load map data');
    source = response.body;
  } else {
    source = new Blob([Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))]).stream();
  }
  const stream = source.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}
async function loadCities(source) {
  const rows = await unpack(source);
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
  const bucket = atlas[0].features ? cityBucket(key) : 'offline';
  if (!cityIndex.has(bucket)) {
    cityIndex.set(
      bucket,
      loadCities('__cities__' || `data/cities-${bucket}.bin`).catch(() => {
        cityIndex.delete(bucket);
        return [];
      }),
    );
  }
  const cities = await cityIndex.get(bucket);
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
      place + ' · ' + (preset == null ? `${lat.toFixed(3)}, ${lon.toFixed(3)}` : 'Open preset');
    title.append(detail);
    b.append(title);
    results.append(b);
    b.onclick = () => {
      searchId++;
      $('query').blur();
      if (preset != null) {
        selectPreset(preset);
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
        : 'Online search didn’t respond. Try a city name, coordinates or a preset.',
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
        throw Error('Custom terrain needs a connection to Mapzen. Retry online or choose a preset.');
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
  r.min = lo;
  r.max = hi;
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
  boundary: 'Boundaries',
};
const enabled = new Set();
const shapes = new Set(),
  named = new Set();
const strokeInputs = ['pathWidth', 'halo', 'markerSize', 'pathAlpha'];
const sharedStroke = {
  color: $('pathColor').value,
  pattern: 'solid',
  settings: strokeInputs.map((id) => +$(id).value),
};
let strokes = { shared: sharedStroke },
  targetLayer = 'shared',
  presetPaths;
function saveStroke() {
  const style = {
    color: $('pathColor').value,
    pattern: document.querySelector('[data-dash][aria-pressed=true]').dataset.dash,
    settings: values(strokeInputs),
  };
  if (targetLayer !== 'shared' && JSON.stringify(style) === JSON.stringify(strokes.shared))
    delete strokes[targetLayer];
  else strokes[targetLayer] = style;
  $('inheritStroke').hidden = targetLayer === 'shared' || !strokes[targetLayer];
}
function chooseStroke(key) {
  targetLayer = key;
  const stroke = strokes[key] ?? strokes.shared;
  for (const b of $('targets').children) b.setAttribute('aria-pressed', b.value === key);
  $('pathColor').value = stroke.color;
  colorButton($('pathColor'), 'Shape color');
  selectDash(stroke.pattern);
  setValues(strokeInputs, stroke.settings);
  $('pathWidth').closest('label').hidden = document.querySelector('[data-dash]').parentElement.hidden =
    key === 'peak';
  $('markerSize').closest('label').hidden = ['road', 'ski', 'boundary'].includes(key);
  $('inheritStroke').hidden = key === 'shared' || !strokes[key];
  $('pathHint').hidden = key !== 'shared';
  $('pathHint').textContent = shapes.size
    ? 'Shared style applies unless a layer has its own style.'
    : 'Turn on shapes in Layers to see this style on the map.';
}
$('inheritStroke').onclick = () => {
  delete strokes[targetLayer];
  chooseStroke(targetLayer);
  update();
};
function selectDash(value) {
  for (const b of document.querySelectorAll('[data-dash]'))
    b.setAttribute('aria-pressed', b.dataset.dash === value);
}
for (const b of document.querySelectorAll('[data-dash]'))
  b.onclick = () => {
    selectDash(b.dataset.dash);
    saveStroke();
    update();
  };
function layerColors() {
  for (const button of $('categories').querySelectorAll('button')) {
    button.style.color = shapes.has(button.value) ? (strokes[button.value] ?? strokes.shared).color : '';
  }
}
for (const b of document.querySelectorAll('[data-layer-tab]'))
  b.onclick = () => {
    for (const tab of document.querySelectorAll('[data-layer-tab]')) {
      tab.setAttribute('aria-pressed', b === tab);
      $(tab.dataset.layerTab).hidden = b !== tab;
    }
    $('layerHead').hidden = $('categories').hidden;
    if (!$('categories').hidden) layerColors();
    $('labels').querySelector('.body').scrollTop = 0;
  };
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
  boundary: 'M3 5h5m4 0h5m4 0v5m0 4v5h-5m-4 0H7m-4 0v-5m0-4V5',
  water: 'M2 8q3 3 6 0t6 0t7 0M2 13q3 3 6 0t6 0t7 0M2 18q3 3 6 0t6 0t7 0',
  landmark: 'M3 9h18L12 3ZM6 12v6m6-6v6m6-6v6M3 21h18',
  road: 'M4 21 8 3m8 0 4 18M12 3v4m0 4v3m0 4v3',
  trail: 'M4 21l9-18 8 18M8 13l6 1-4 7',
});
for (const [key, name] of Object.entries(groups)) {
  const row = document.createElement('div');
  row.className = 'layerRow';
  const edit = document.createElement('button');
  edit.value = key;
  edit.innerHTML = `${icon(key)}<span>${name}</span>${icon('down')}`;
  edit.setAttribute('aria-label', `Style ${name}`);
  edit.onclick = () => {
    shapes.add(key);
    targetLayer = key;
    syncLabels();
    document.querySelector('[data-layer-tab=pathStyle]').click();
  };
  row.append(edit);
  for (const [kind, selection] of [
    ['shapes', shapes],
    ['names', named],
  ]) {
    const label = document.createElement('label');
    label.className = 'toggle';
    label.innerHTML = `<input type="checkbox" id="${kind}-${key}" role="switch" aria-label="${name} ${kind}">`;
    label.firstChild.onchange = (e) => {
      if (e.target.checked) selection.add(key);
      else selection.delete(key);
      syncLabels();
    };
    row.append(label);
  }
  $('categories').append(row);
}
$('labelsButton').onclick = () => {
  document.querySelector('[data-layer-tab=categories]').click();
  $('labels').showModal();
  $('labels').querySelector('.body').scrollTop = 0;
  syncLabels();
};
$('clearLayers').onclick = () => {
  shapes.clear();
  named.clear();
  syncLabels();
};
async function fetchLabels(r) {
  if (r.features) return unpack(r.features);
  if (r.labels) {
    presetPaths ??= unpack('__paths__');
    const paths = await presetPaths;
    return r.labels.concat(paths[atlas.indexOf(r)]);
  }
  const p = L.point(worldPoint(r.lat, r.lon)),
    d = r.span / 2,
    corner = (sign) => L.CRS.EPSG3857.pointToLatLng(p.add([sign * d, -sign * d]).multiplyBy(256), 0).wrap();
  const sw = corner(-1),
    ne = corner(1),
    box = [sw.lat, sw.lng, ne.lat, ne.lng].map((n) => n.toFixed(6)).join(',');
  const detail = r.km <= 40;
  const query =
    `[out:json][timeout:20][maxsize:67108864][bbox:${box}];(node[natural=peak][name];node[place~"${detail ? '^(city|town|village|hamlet)$' : '^(town|city)$'}"][name];);out 3000;` +
    (detail
      ? `
    (nw[natural~"^(water|glacier|bay|beach|coastline)$"];nw[waterway~"^(waterfall|river|stream|canal)$"];);out geom 2000(${box});
    (nw[tourism~"^(attraction|viewpoint|museum|alpine_hut|camp_site)$"][name];nw[historic~"^(castle|monument|ruins)$"][name];way[place~"^(town|city|village|hamlet)$"];way[landuse=residential];way[boundary=administrative];);out geom 1500(${box});
    way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)$"];out geom 3000(${box});
    (way[highway~"^(path|footway|track|bridleway|cycleway)$"];way[aerialway];);out geom 3000(${box});
    way["piste:type"=downhill][area!=yes];out geom 2500(${box});`
      : '');
  const res = await fetch(
    'https://overpass.private.coffee/api/interpreter?data=' + encodeURIComponent(query),
    { signal: AbortSignal.timeout(24000) },
  );
  if (!res.ok) throw Error();
  const data = await res.json();
  if (data.remark) throw Error();
  const features = [];
  for (const e of data.elements) {
    const t = e.tags;
    const kind =
      t['piste:type'] === 'downhill'
        ? 'ski'
        : t.boundary
          ? 'boundary'
          : t.natural === 'peak'
            ? 'peak'
            : t.place || t.landuse === 'residential'
              ? 'town'
              : t.natural || t.waterway
                ? 'water'
                : t.aerialway ||
                    ['path', 'footway', 'track', 'bridleway', 'cycleway'].includes(t.highway) ||
                    ['alpine_hut', 'camp_site'].includes(t.tourism)
                  ? 'trail'
                  : t.highway
                    ? 'road'
                    : 'landmark';
    const name = t['piste:name'] || t.name || t.ref || '';
    if (e.type === 'node') features.push([kind, name, e.lat, e.lon]);
    // Overpass leaves null nodes where a way exits the requested bounding box.
    let segment = [];
    for (const point of e.geometry || []) {
      if (point) segment.push([point.lat, point.lon]);
      else {
        if (segment.length > 1) features.push([kind, name, segment]);
        segment = [];
      }
    }
    if (segment.length > 1) features.push([kind, name, segment]);
  }
  return features;
}
function syncLabels() {
  enabled.clear();
  $('targets').replaceChildren();
  for (const key of ['shared', ...shapes]) {
    const button = document.createElement('button');
    button.textContent = groups[key] ?? 'Shared';
    button.value = key;
    button.onclick = () => chooseStroke(key);
    $('targets').append(button);
  }
  chooseStroke(shapes.has(targetLayer) ? targetLayer : 'shared');
  layerColors();
  for (const key of Object.keys(groups)) {
    $('shapes-' + key).checked = shapes.has(key);
    $('names-' + key).checked = named.has(key);
    if (shapes.has(key) || named.has(key)) enabled.add(key);
  }
  const r = atlas[region],
    on = enabled.size > 0;
  $('labelsButton').classList.toggle('active', on);
  $('layersState').textContent =
    enabled.size === 1 ? groups[[...enabled][0]] : on ? enabled.size + ' layers' : 'Off';
  if (on && !r.loaded && !r.loading && !r.failed) {
    r.loading = true;
    fetchLabels(r)
      .then((features) => {
        r.labels = features;
        r.loaded = true;
      })
      .catch(() => {
        r.failed = true;
        if (r.labels) presetPaths = null;
      })
      .finally(() => {
        r.loading = false;
        if (atlas[region] === r) {
          syncLabels();
          if (lab.open) previewLab();
        }
      });
  }
  const status = !on
    ? ''
    : r.loading
      ? 'Loading map features…'
      : r.failed
        ? 'Map features unavailable. '
        : r.km > 40
          ? 'Above 40 km, only peaks and towns are available.'
          : !r.labels.some(
                ([key, name, location]) =>
                  (named.has(key) && name) ||
                  (shapes.has(key) &&
                    (Array.isArray(location) || !['road', 'ski', 'boundary'].includes(key))),
              )
            ? 'No matching shapes or names in this area.'
            : '';
  $('labelHint').textContent =
    status ||
    (on
      ? 'Coverage varies by region. Names appear where they fit.'
      : 'Choose shapes and names independently.');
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
  $('openLab').disabled = on && !!r.loading;
  update();
}
// Cache only the last viewport. Color, stroke and font edits don't move the paths.
let projected;
function projectFeatures(r, w, h, x0, y0, step, vector) {
  const view = [w, h, x0, y0, step, ...shapes, '|', ...named].join(':');
  if (!vector && projected?.labels === r.labels && projected.view === view) return projected;
  const base = worldPoint(r.lat, r.lon),
    paths = new Map(),
    points = [];
  function project(lat, lon) {
    const { x, y } = worldPoint(lat, lon),
      dx = x - base.x;
    return [
      (319 * (0.5 + (dx - Math.round(dx)) / r.span) - x0) / step,
      (319 * (0.5 + (y - base.y) / r.span) - y0) / step,
    ];
  }
  const inside = ([x, y]) => x > 0 && y > 0 && x < w && y < h;
  for (const [key, name, location, lon] of r.labels) {
    if (!enabled.has(key)) continue;
    let anchor;
    const line = Array.isArray(location);
    if (line) {
      if (!shapes.has(key) && !name) continue;
      const path = location.map(([lat, lng]) => project(lat, lng));
      if (
        path.every(([x]) => x < 0) ||
        path.every(([x]) => x > w) ||
        path.every(([, y]) => y < 0) ||
        path.every(([, y]) => y > h)
      )
        continue;
      if (shapes.has(key)) {
        if (!paths.has(key)) paths.set(key, vector ? [] : new Path2D());
        const runs = paths.get(key);
        if (vector) runs.push(path);
        else {
          runs.moveTo(...path[0]);
          for (let i = 1; i < path.length; i++) runs.lineTo(...path[i]);
        }
      }
      if (!name || !named.has(key)) continue;
      const visible = path.filter(inside);
      anchor = visible[Math.floor(visible.length / 2)];
    } else anchor = project(location, lon);
    const marker = !line && shapes.has(key) && !['road', 'ski', 'boundary'].includes(key);
    if ((!marker && (!name || !named.has(key))) || !anchor || !inside(anchor)) continue;
    const [x, y] = anchor;
    points.push({ x, y, name, key, marker, d: Math.hypot(x - w / 2, y - h / 2) });
  }
  points.sort((a, b) => a.d - b.d);
  const result = { labels: r.labels, view, points, paths };
  if (!vector) projected = result;
  return result;
}
function drawLabels(ctx, w, h, x0, y0, step, caption, vectorText, vectorPaths) {
  const r = atlas[region];
  if (!enabled.size || !r.labels) return;
  const { points, paths } = projectFeatures(r, w, h, x0, y0, step, vectorPaths);
  const main = ctx.canvas === $('map'),
    short = Math.min(w, h),
    unit = Math.sqrt(w * h),
    em = (Math.max(main ? (10 * w) / ctx.canvas.clientWidth : 0, unit * 0.014) * $('typeSize').value) / 100,
    boxes = [],
    names = new Set(),
    color = $('textColor').value,
    limit = Math.ceil($('frequency').value * 0.42);
  if (routeVisible() && !$('reliefOn').checked) {
    const { x, y, profileY, scale } = routeStats(w, h, caption, main);
    for (let row = profileY; row <= y; row += em) boxes.push({ left: x, right: x + scale * 350, y: row });
  }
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
  const factor = unit / 1000,
    outline = '#06121c';
  for (const [key, runs] of paths) {
    const { settings, pattern, color: ink } = strokes[key] ?? strokes.shared;
    const width = settings[0] * factor,
      halo = settings[1] * factor,
      alpha = settings[3] / 100;
    const dash = pattern === 'solid' ? [] : pattern === 'dash' ? [5 * width, 3 * width] : [0.01, 3 * width];
    const passes = [[ink, width]];
    if (halo) passes.unshift([outline, width + 2 * halo]);
    if (vectorPaths) vectorPaths(key, runs, passes, dash, alpha);
    else {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.setLineDash(dash);
      ctx.lineCap = 'round';
      for (const [stroke, width] of passes) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke(runs);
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
  for (const { x, y, name, key, marker } of [...first, ...points]) {
    const { settings, color: ink } = strokes[key] ?? strokes.shared;
    const radius = (unit * 0.0038 * settings[2]) / 100,
      halo = settings[1] * factor,
      alpha = settings[3] / 100;
    const id = key + ':' + (name || `${x},${y}`);
    if (names.has(id)) continue;
    const text = named.has(key) ? name : '';
    const tw = ctx.measureText(text).width,
      gap = marker ? radius + em * 0.35 : 0,
      start = text ? (x + tw + gap + em < w ? x + gap : x - tw - gap) : x;
    const left = Math.min(x - radius, start),
      right = Math.max(x + radius, start + tw);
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
    if (
      left < em ||
      right > w - em ||
      y < em * 1.3 ||
      y > h - em * 2 ||
      (caption && y > h - short * 0.25 - shortcutInset(w, h))
    )
      continue;
    if (boxes.some((p) => Math.abs(y - p.y) < em * 2.2 && left < p.right + em && right > p.left - em))
      continue;
    names.add(id);
    boxes.push({ left, right, y });
    if (text) {
      vectorText?.(text, start, y, em);
      ctx.strokeText(text, start, y);
      ctx.fillText(text, start, y);
    }
    if (marker) {
      const d =
        key === 'peak'
          ? `M${x} ${y - radius}l${-radius} ${1.75 * radius}h${2 * radius}Z`
          : `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
      if (vectorPaths)
        vectorPaths(key, null, null, null, alpha, {
          d,
          fill: ink,
          stroke: outline,
          'stroke-width': halo * 2,
        });
      else {
        const point = new Path2D(d);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = ink;
        ctx.strokeStyle = outline;
        ctx.lineWidth = halo * 2;
        if (halo) ctx.stroke(point);
        ctx.fill(point);
        ctx.restore();
      }
    }
    if (names.size >= limit) break;
  }
  ctx.restore();
}
// Keep attribution in screen space, including when the terrain is tilted or cropped.
function drawCredit(ctx, w, h, vectorText) {
  if (!enabled.size || !atlas[region].labels?.length) return;
  const fs = Math.sqrt(w * h) * 0.009;
  ctx.save();
  ctx.font = `500 ${fs}px DM, sans-serif`;
  ctx.textAlign = 'right';
  ctx.lineWidth = fs * 0.23;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#04131fe0';
  const credit = '© OpenStreetMap contributors · openstreetmap.org/copyright';
  vectorText?.(credit, w - fs, h - fs, fs, true);
  ctx.strokeText(credit, w - fs, h - fs, w * 0.85);
  ctx.fillText(credit, w - fs, h - fs, w * 0.85);
  ctx.restore();
}

$('shuffle').onclick = () => {
  const other = (i, n) => (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
  setPalette(other(palette, palettes.length));
  selectPreset(other(region, presetCount));
};
$('about').onclick = () => $('info').showModal();
async function dismiss(d, result = '') {
  if (!d.open || d.inert) return;
  if (d === places) {
    selectionId++;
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
      if (!distance && isPhone(value) !== phones) continue;
      const b = document.createElement('button');
      b.value = value;
      b.setAttribute('aria-pressed', +field.value === value);
      if (phones) b.className = 'model';
      b.innerHTML = `${icon(symbol)}<span>${label}</span><small>${detail}</small>${icon('check')}`;
      b.onclick = async () => {
        await dismiss(optionsDialog);
        field.value = value;
        field.dispatchEvent(new Event('change', { bubbles: true }));
        if (label === 'Custom') $('cw').focus();
      };
      list.append(b);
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
    pickColor(label, button.value, (hex) => {
      show(hex);
      if (button.id === 'pathColor') saveStroke();
      if (index !== undefined) {
        if (index === 4) snow = hex;
        else colors[index] = hex;
        swatches();
      }
      update();
    });
  };
}
function pickColor(label, original, onPreview, finish = () => update()) {
  $('paintTitle').textContent = label;
  $('previous').firstElementChild.style.background = original;
  let s, v;
  function preview(hex, typing = false) {
    onPreview(hex);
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
      hue.value = (((max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 6) % 6) * 60;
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
    if (!lab.open) transitionMap();
    read(original);
  };
  $('samples').replaceChildren();
  for (const hex of [...colors, '#ffffff', '#000000']) {
    const b = document.createElement('button');
    b.title = hex;
    b.setAttribute('aria-label', 'Use ' + hex);
    b.style.setProperty('--sample', hex);
    b.onclick = () => {
      if (!lab.open) transitionMap();
      read(hex);
    };
    $('samples').append(b);
  }
  paint.returnValue = '';
  paint.onclose = () => {
    const applied = paint.returnValue === 'apply';
    if (!applied) preview(original);
    finish(applied);
  };
  $('applyColor').onclick = () => {
    if (code.reportValidity()) dismiss(paint, 'apply');
  };
  hue.value = 205;
  read(original);
  paint.showModal();
  paint.querySelector('.body').scrollTop = 0;
}
colorButton($('textColor'), 'Label color');

function isPhone(index = +$('resolution').value) {
  return !!formats[index][3];
}
let screenFormat = '0',
  customSize = [2560, 1600];
function size() {
  return $('custom').hidden ? formats[+$('resolution').value].slice(1, 3) : customSize;
}
function format() {
  const [title, , , model] = formats[+$('resolution').value];
  if (model) $('phoneModel').value = $('resolution').value;
  else screenFormat = $('resolution').value;
  $('custom').hidden = title !== 'Custom';
  if (!$('custom').hidden && valid()) customSize = [+$('cw').value, +$('ch').value];
  const [w, h] = size();
  $('format').textContent = title.replace('Desktop ', '');
  $('device').innerHTML = icon(h > w ? 'phone' : 'desktop');
  $('exportSize').textContent = $('dims').textContent = `${w} × ${h}`;
}
$('phoneModel').value = '10';
if (innerWidth < 600 || matchMedia('(pointer: coarse)').matches) {
  const short = Math.min(screen.width, screen.height) * devicePixelRatio;
  const long = Math.max(screen.width, screen.height) * devicePixelRatio;
  // Screen dimensions can identify a preset, not the exact device or its physical curve.
  const match = formats.findIndex(
    ([, w, h, frame]) => frame && Math.abs(w - short) < 2 && Math.abs(h - long) < 2,
  );
  if (match !== -1) $('resolution').value = match;
  else if (innerWidth < 600) $('resolution').value = '5';
}
format();
function valid() {
  return $('custom').hidden || ($('cw').validity.valid && $('ch').validity.valid);
}
$('view').onclick = $('preview').onclick = () => {
  if (valid()) {
    $('crop').showModal();
    $('outputSize').textContent = size().join(' × ') + ' px';
    redraw();
  }
};
$('caption').onchange = previewLab;
$('crop').onclose = () => {
  redraw();
  previewLab();
};
// Sample the same bicubic surface as the canvas. Trace beyond the crop so the
// closed edges of the contour polygons never leave a frame around the artwork.
function contourPaths(w, h, x0, y0, step, resolution, pad) {
  const n = Math.sqrt(grid.length),
    scale = Math.max(w, h) / resolution,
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
  return function path(level) {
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
  };
}
function svgArtwork(w, h, caption) {
  const n = Math.sqrt(grid.length),
    long = Math.max(w, h),
    step = (n - 5) / (long * zoom);
  const x0 = 2 + cx * (n - 5) - (w * step) / 2,
    y0 = 2 + cy * (n - 5) - (h * step) / 2;
  const path = contourPaths(w, h, x0, y0, step, 900, 4);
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
  if (style === 'altitude') {
    const fills = altitudeColors();
    normalizedLimits().forEach((level, i) => {
      if (level < 1)
        add(svg, 'path', {
          d: path(level),
          fill: fills[i + 1],
          'fill-rule': 'evenodd',
          'data-metres': limits[i],
        });
    });
  }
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
  if (enabled.size || caption || routeVisible()) {
    const fonts = [...$('theme').sheet.cssRules].filter((rule) => rule.type === CSSRule.FONT_FACE_RULE);
    add(svg, 'style', {}, fonts.map((rule) => rule.cssText).join('\n'));
  }
  const labels = add(svg, 'g', {
    id: 'labels',
    'paint-order': 'stroke',
    'stroke-linejoin': 'round',
  });
  function vectorText(name, x, y, size, credit) {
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
  }
  drawLabels(ctx, w, h, x0, y0, step, caption, vectorText, (key, runs, strokes, dash, opacity, marker) => {
    if (marker) return add(labels, 'path', { ...marker, opacity, 'data-layer': key });
    const group = add(labels, 'g', {
      id: key === 'ski' ? 'ski-runs' : key + '-paths',
      fill: 'none',
      'stroke-linecap': 'round',
      'stroke-dasharray': dash.join(' ') || 'none',
      'stroke-opacity': opacity,
    });
    const d = runs
      .map((path) => 'M' + path.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '))
      .join('');
    for (const [stroke, width] of strokes) add(group, 'path', { d, stroke, 'stroke-width': width });
  });
  svgRoute(svg, add, w, h, x0, y0, step, caption);
  drawCredit(ctx, w, h, vectorText);
  if (caption) {
    const unit = Math.min(w, h),
      m = unit * 0.065,
      baseline = h - m - shortcutInset(w, h);
    for (const [text, y, size, font] of [
      [atlas[region].name, baseline - unit * 0.043, unit * 0.1, 'Instrument,serif'],
      [$('coords').textContent, baseline, unit * 0.021, 'monospace'],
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
  for (const { id, vertical, stops, opacity, color, path, line, bounds } of fadeLayers(w, h, isPhone())) {
    if (path) {
      add(svg, 'path', { d: path, fill: '#000' });
      continue;
    }
    const [x1, y1, x2, y2] = line ?? [0, 0, vertical ? 0 : w, vertical ? h : 0];
    const gradient = add(svg, 'linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1, y1, x2, y2 });
    for (const [offset, alpha] of stops)
      add(gradient, 'stop', { offset, 'stop-color': color, 'stop-opacity': alpha });
    const [x, y, width, height] = bounds ?? [0, 0, w, h];
    add(svg, 'rect', { x, y, width, height, fill: `url(#${id})`, opacity });
  }
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
}

let busy = false;
$('download').onclick = async () => {
  if (busy || !grid || (tab !== 'print' && !valid())) return;
  const vector = $('vector').getAttribute('aria-pressed') === 'true';
  busy = $('download').disabled = true;
  $('labBody').inert = $('fileType').inert = $('view').disabled = true;
  $('exportNote').textContent = 'Rendering…';
  const [w, h] = exportSize(),
    r = atlas[region],
    c = document.createElement('canvas');
  try {
    await document.fonts.ready;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    let blob;
    if (vector) blob = svgArtwork(w, h, $('caption').checked);
    else {
      deviceArt(c, tab, w, h);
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
    $('exportNote').textContent = '';
  } catch (err) {
    console.error(err);
    $('exportNote').textContent = 'Rendering failed. Try a smaller resolution.';
  } finally {
    c.width = c.height = 1;
    $('labBody').inert = $('fileType').inert = $('view').disabled = false;
    busy = $('download').disabled = false;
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
  if (mobile.matches) toggle.after($('editBar'));
  else $('settings').prepend($('editBar'));
  (mobile.matches ? bar : $('settings').parentElement).append($('exports'));
}
mobile.onchange = layout;
layout();
// Keep the map centered in the space above the active mobile drawer.
const drawerSize = new ResizeObserver(() => {
  if (!mobile.matches) return;
  const drawer = paint.open ? paint : document.querySelector('.drawer[open]');
  if (drawer) document.body.style.setProperty('--drawer-height', drawer.offsetHeight + 'px');
});
for (const drawer of document.querySelectorAll('.drawer')) drawerSize.observe(drawer);
toggle.onclick = (e) => {
  if (e.detail === 0) setSheet(main.classList.contains('folded'));
};
bar.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('#exports,#editBar')) return;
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
  const previews = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      previews.unobserve(target);
      // Selection retries a failed thumbnail and reports the error if still offline.
      const i = +target.value;
      loadPreset(i)
        .then(() => (target.firstElementChild.src = atlas[i].thumb))
        .catch(() => {});
    }
  });
  for (const [i, r] of atlas.slice(0, presetCount).entries()) {
    const b = document.createElement('button');
    b.className = 'choice';
    b.value = i;
    b.innerHTML = `<img class="thumb" alt=""><span>${r.name}<small>${r.place}</small></span>${icon('check')}`;
    b.onclick = () => selectPreset(i);
    $('regions').append(b);
    previews.observe(b);
  }
  if (!location.hash || !(await readRecipe(location.hash))) {
    await loadPreset(0);
    choose(0);
  }
  $('shuffle').disabled = false;
}
$('shuffle').disabled = true;
