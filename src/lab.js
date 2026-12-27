const lab = $('lab'),
  study = $('study'),
  stage = $('stage'),
  handset = stage.querySelector('.handset'),
  phoneArt = handset.querySelector('canvas');
const timeline = [];
let cursor = -1,
  tab,
  charcoal = false,
  ready = false;
const channels = ['mid', 'bands', 'opacity', 'grain'];
const controls = ['density', 'weight', 'shade', 'typeSize', 'frequency'];
const fades = ['quiet', 'edgeFade', 'edgeReach'];
const blackEdges = ['marginWidth', 'fadeTop', 'fadeBottom', 'fadeLeft', 'fadeRight', 'cornerRadius'];
const fadeColors = { clock: 'neutral', edge: 'neutral' };
const values = (ids) => ids.map((id) => +$(id).value);
const mix = () => ({ palette, colors: [...colors], snow, limits: [...limits] });
const snapshot = () => ({
  ...mix(),
  style,
  tones: values(channels),
  scene: {
    settings: values(terrainInputs),
    texture,
    azimuth,
    byTime,
    date: $('sunDate').value,
    time: $('sunTime').value,
    sun: $('sunOn').checked,
    relief: $('reliefOn').checked,
  },
  region,
  cx,
  cy,
  zoom,
  terrain: values(controls),
  fades: values(fades),
  fadeColors: { ...fadeColors },
  amoled: $('amoled').checked,
  matchCorners: $('matchCorners').checked,
  blackEdges: values(blackEdges),
  layers: [...named],
  shapes: [...shapes],
  strokes: { ...strokes },
  font: labelFont,
  ink: $('textColor').value,
  format: +$('resolution').value,
  size: size(),
  title: $('caption').checked,
});
function validValues(list, ids) {
  return (
    Array.isArray(list) &&
    list.length === ids.length &&
    list.every((v, i) => {
      const input = $(ids[i]);
      return Number.isFinite(v) && v >= +input.min && v <= +input.max;
    })
  );
}
const isHex = (s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
function validMix(m) {
  return (
    m &&
    Number.isInteger(m.palette) &&
    palettes[m.palette] &&
    Array.isArray(m.colors) &&
    m.colors.length === 4 &&
    m.colors.every(isHex) &&
    (m.snow === undefined || isHex(m.snow)) &&
    (m.limits === undefined ||
      (Array.isArray(m.limits) &&
        m.limits.length === 3 &&
        m.limits.every((h, i) => Number.isInteger(h) && h >= 0 && h <= 9000 && (!i || h > m.limits[i - 1]))))
  );
}
function validScene(s) {
  return (
    s &&
    validValues(s.settings, terrainInputs) &&
    ['pulp', 'linen', 'smooth'].includes(s.texture) &&
    Number.isInteger(s.azimuth) &&
    s.azimuth >= 0 &&
    s.azimuth < 360 &&
    [s.byTime, s.sun, s.relief].every((v) => typeof v === 'boolean') &&
    typeof s.date === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(s.date) &&
    +s.date.slice(0, 4) > 0 &&
    new Date(s.date).toISOString().startsWith(s.date) &&
    typeof s.time === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)
  );
}
const validLayers = (list) =>
  Array.isArray(list) && list.every((k) => typeof k === 'string' && Object.hasOwn(groups, k));
function setValues(ids, list) {
  ids.forEach((id, i) => {
    $(id).value = list[i];
    slider($(id));
  });
}
function applyMix(m) {
  transitionMap();
  palette = m.palette;
  colors = [...m.colors];
  snow = m.snow ?? defaultSnow;
  if (m.limits) limits = [...m.limits];
  editColors();
  swatches();
  update();
}
function applyDesign(s) {
  style = s.style;
  const scene = s.scene;
  limits = [...defaultLimits];
  azimuth = scene?.azimuth ?? 305;
  byTime = scene?.byTime ?? false;
  texture = scene?.texture ?? 'pulp';
  $('sunDate').value = scene?.date ?? today;
  $('sunTime').value = scene?.time ?? '07:00';
  $('sunOn').checked = !!scene?.sun;
  $('reliefOn').checked = !!scene?.relief;
  setValues(terrainInputs, scene?.settings ?? terrainInputs.map((id) => $(id).defaultValue));
  setValues(channels, s.tones);
  applyMix(s);
  setValues(controls, s.terrain);
  setValues(fades, s.fades ?? fades.map((id) => $(id).defaultValue));
  setValues(blackEdges, s.blackEdges ?? blackEdges.map((id) => $(id).defaultValue));
  $('amoled').checked = !!s.amoled;
  $('matchCorners').checked = s.matchCorners ?? !s.amoled;
  for (const key of Object.keys(fadeColors)) fadeColors[key] = s.fadeColors?.[key] ?? 'neutral';
  $('edgeReach').disabled = +$('edgeFade').value === 0;
  shapes.clear();
  named.clear();
  for (const key of s.layers) named.add(key);
  for (const key of s.shapes ?? s.layers) shapes.add(key);
  strokes = s.strokes ? { ...s.strokes } : { shared: { ...sharedStroke, color: s.ink } };
  selectFont(s.font ?? 'sans');
  $('textColor').value = s.ink;
  colorButton($('textColor'), 'Label color');
  $('resolution').value = s.format;
  if (formats[s.format][0] === 'Custom') [$('cw').value, $('ch').value] = s.size;
  $('caption').checked = s.title;
  format();
  choose(s.region);
  framing(s.zoom, s.cx, s.cy);
  update();
}
function historyButtons() {
  $('backStep').disabled = routeVisible() || cursor < 1;
  $('nextStep').disabled = routeVisible() || cursor >= timeline.length - 1;
}
// A drag is one edit. A custom area replaces the previous custom terrain in the atlas.
let lastArea;
function recordDesign() {
  if (!ready || routeVisible() || paint.open || document.querySelector('.dragging,input[type=range]:active'))
    return;
  if (lastArea !== atlas[presetCount]) {
    lastArea = atlas[presetCount];
    timeline.length = 0;
    cursor = -1;
  }
  const s = snapshot();
  if (!s.size.every((n) => Number.isInteger(n) && n >= 320 && n <= 5120)) return;
  if (JSON.stringify(timeline[cursor]) === JSON.stringify(s)) return;
  timeline.splice(cursor + 1, Infinity, s);
  if (timeline.length > 50) timeline.shift();
  cursor = timeline.length - 1;
  historyButtons();
}
for (const event of ['change', 'pointerup', 'lostpointercapture', 'close'])
  document.addEventListener(event, () => requestAnimationFrame(recordDesign), true);
function stepDesign(offset) {
  if (routeVisible() || !timeline[cursor + offset]) return;
  cursor += offset;
  applyDesign(timeline[cursor]);
  historyButtons();
  if (lab.open) showTab(isPhone() ? 'phone' : 'desktop');
}
$('backStep').onclick = () => stepDesign(-1);
$('nextStep').onclick = () => stepDesign(1);
document.addEventListener('keydown', (e) => {
  if (
    !(e.metaKey || e.ctrlKey) ||
    e.key.toLowerCase() !== 'z' ||
    e.target.matches('input') ||
    document.querySelector('dialog[open]:not(#lab)')
  )
    return;
  e.preventDefault();
  stepDesign(e.shiftKey ? 1 : -1);
});

let favorites = [];
try {
  favorites = JSON.parse(localStorage.getItem('topo-mixes') || '[]').filter(
    (m) => validMix(m) && typeof m.name === 'string',
  );
} catch {
  /* Storage can be disabled in embedded pages. */
}
function listMixes(note = '') {
  $('favorites').replaceChildren();
  for (const favorite of favorites) {
    const row = document.createElement('div'),
      use = document.createElement('button'),
      remove = document.createElement('button');
    row.className = 'row';
    use.innerHTML = '<i class="mini"><i></i><i></i><i></i><i></i></i><span></span>';
    use.lastElementChild.textContent = favorite.name;
    favorite.colors.forEach((hex, i) => (use.firstElementChild.children[i].style.background = hex));
    use.onclick = () => {
      applyMix(favorite);
      $('mixNote').textContent = 'Applied ' + favorite.name + '.';
      $('colors').querySelector('.body').scrollTop = 0;
    };
    remove.className = 'square';
    remove.innerHTML = icon('x');
    remove.setAttribute('aria-label', 'Remove ' + favorite.name);
    remove.onclick = () => {
      favorites.splice(favorites.indexOf(favorite), 1);
      listMixes('Removed ' + favorite.name + '.');
    };
    row.append(use, remove);
    $('favorites').append(row);
  }
  if (note) {
    try {
      localStorage.setItem('topo-mixes', JSON.stringify(favorites));
    } catch {
      note += ' Storage unavailable. Changes last only in this tab.';
    }
  }
  $('mixNote').textContent =
    note || (favorites.length ? 'Saved in this browser.' : 'Save a palette to reuse it in another region.');
}
$('favoriteForm').onsubmit = (e) => {
  e.preventDefault();
  const name = $('mixName').value.trim();
  if (!name || favorites.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
    $('mixNote').textContent = name ? 'That name is taken. Try another.' : 'Enter a name first.';
    return;
  }
  favorites.unshift({ name, ...mix() });
  $('mixName').value = '';
  listMixes('Saved ' + name + '.');
  $('favorites').firstElementChild.scrollIntoView({
    block: 'nearest',
    behavior: motionOK.matches ? 'smooth' : 'instant',
  });
};
$('generate').onclick = () => {
  const hue = Math.random() * 360,
    spread = 25 + Math.random() * 110;
  const ctx = document.createElement('canvas').getContext('2d');
  const stops = [
    [0, 55, 11],
    [0.4, 54, 38],
    [1, 74, 76],
    [1.1, 90, 94],
  ].map(([offset, s, l]) => {
    ctx.fillStyle = `hsl(${hue + spread * offset},${s}%,${l}%)`;
    return ctx.fillStyle;
  });
  applyMix({ ...mix(), colors: stops });
  $('mixNote').textContent = 'New palette applied.';
};
listMixes();

// Only built-in areas can be reconstructed offline. Never share a GPS location implicitly.
async function readRecipe(value) {
  try {
    const token = value.split('#topo=')[1];
    if (!token || token.length > 4096) return false;
    const s = JSON.parse(atob(token));
    // Shared AMOLED designs predating the radius control had square corners.
    if (Array.isArray(s.blackEdges) && s.blackEdges.length === 5) s.blackEdges.push(0);
    if (
      !validMix(s) ||
      !['flat', 'bands', 'gradient', 'paper', 'altitude'].includes(s.style) ||
      !validValues(s.tones, channels) ||
      (s.scene !== undefined && !validScene(s.scene)) ||
      !Number.isInteger(s.region) ||
      s.region < 0 ||
      s.region >= presetCount ||
      !validValues(s.terrain, controls) ||
      (s.fades !== undefined && !validValues(s.fades, fades)) ||
      (s.amoled !== undefined && typeof s.amoled !== 'boolean') ||
      (s.matchCorners !== undefined && typeof s.matchCorners !== 'boolean') ||
      (s.blackEdges !== undefined && !validValues(s.blackEdges, blackEdges)) ||
      (s.fadeColors !== undefined &&
        !Object.keys(fadeColors).every((key) => {
          const color = s.fadeColors?.[key];
          return color === 'neutral' || color === 'palette' || isHex(color);
        })) ||
      (s.font !== undefined && (typeof s.font !== 'string' || !Object.hasOwn(labelFonts, s.font))) ||
      !isHex(s.ink) ||
      !validLayers(s.layers) ||
      (s.shapes !== undefined && !validLayers(s.shapes)) ||
      (s.strokes !== undefined &&
        (!s.strokes?.shared ||
          !Object.entries(s.strokes).every(
            ([key, stroke]) =>
              (key === 'shared' || Object.hasOwn(groups, key)) &&
              isHex(stroke.color) &&
              ['solid', 'dot', 'dash'].includes(stroke.pattern) &&
              validValues(stroke.settings, strokeInputs),
          ))) ||
      ![s.zoom, s.cx, s.cy].every(Number.isFinite) ||
      s.zoom < 1 ||
      s.zoom > 5 ||
      !Number.isInteger(s.format) ||
      !formats[s.format] ||
      !validValues(s.size, ['cw', 'ch']) ||
      !s.size.every(Number.isInteger) ||
      typeof s.title !== 'boolean'
    )
      return false;
    await loadPreset(s.region);
    applyDesign(s);
    return true;
  } catch {
    return false;
  }
}
$('shareDesign').onclick = () => {
  const direct = window === window.top && /^https?:$/.test(location.protocol);
  $('shareNote').textContent = routeVisible()
    ? 'Hide or remove the GPX route before sharing. Your track stays private.'
    : region === presetCount
      ? 'Sharing is limited to preset regions. Your custom location stays private.'
      : direct
        ? 'This link recreates your wallpaper in Topo. Favorites stay private.'
        : 'Paste this code into Share design in another copy of Topo to recreate your wallpaper.';
  $('recipe').value =
    routeVisible() || region === presetCount
      ? ''
      : (direct ? location.origin + location.pathname : '') + '#topo=' + btoa(JSON.stringify(snapshot()));
  $('copyDesign').disabled = !$('recipe').value;
  $('shareStatus').textContent = '';
  $('sharing').showModal();
};
$('copyDesign').onclick = async () => {
  $('recipe').select();
  try {
    await navigator.clipboard.writeText($('recipe').value);
    $('shareStatus').textContent = 'Copied.';
  } catch {
    $('shareStatus').textContent = 'Select Copy in your browser to copy the highlighted text.';
  }
};
$('loadDesign').onclick = async () => {
  if (await readRecipe($('recipe').value.trim())) dismiss($('sharing'));
  else $('shareStatus').textContent = 'Use a valid Topo link or code.';
};

// Save the palette choice, not a resolved color: changing the palette should
// also change its fade, even when a custom mix has its darkest stop last.
function fadeColor(choice) {
  if (choice === 'neutral') return '#000000';
  if (choice !== 'palette') return choice;
  const stops = style === 'altitude' ? [...colors, snow] : colors;
  const luminance = (hex) => {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((pair) => {
        const v = parseInt(pair, 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  return stops.reduce((a, b) => (luminance(a) <= luminance(b) ? a : b));
}
const fadeGroups = document.querySelectorAll('[data-fade]');
for (const group of fadeGroups) {
  const key = group.dataset.fade;
  for (const label of ['Neutral', 'Palette', 'Custom']) {
    const button = document.createElement('button');
    const mode = label.toLowerCase();
    button.value = mode;
    button.textContent = label;
    group.append(button);
    if (mode !== 'custom') {
      button.onclick = () => {
        fadeColors[key] = mode;
        previewFades();
        recordDesign();
      };
      continue;
    }
    button.setAttribute('aria-haspopup', 'dialog');
    button.insertAdjacentHTML('beforeend', icon('pen'));
    button.onclick = () => {
      const previous = fadeColors[key];
      pickColor(
        group.getAttribute('aria-label'),
        button.dataset.hex ?? colors[1],
        (hex) => {
          fadeColors[key] = hex;
          previewFades();
        },
        (applied) => {
          if (!applied) fadeColors[key] = previous;
          previewFades();
        },
      );
    };
  }
}

// Measure reach against the short edge so all four sides fade over the same distance.
function fadeLayers(width, height, phone) {
  const [clock, edge, reach] = values(fades);
  const depth = (Math.min(width, height) * reach) / 100;
  const layers = [];
  if (phone && clock)
    layers.push({
      id: 'clock',
      color: fadeColor(fadeColors.clock),
      vertical: true,
      opacity: clock / 100,
      stops: [
        [0, 1],
        [0.46, 0],
      ],
    });
  if ($('amoled').checked) {
    const [margin, top, bottom, left, right, manual] = values(blackEdges);
    const [, nativeWidth, , , screenRadius] = formats[+$('resolution').value];
    // Concentric corners keep the same black margin along the arc and straight edges.
    const radius =
      phone && $('matchCorners').checked ? Math.max(0, (100 * screenRadius) / nativeWidth - margin) : manual;
    // Keep a solid black rim, then sample smoothstep for the same curve in Canvas and SVG.
    for (const vertical of [false, true]) {
      const unit = Math.min(width, height) / (100 * (vertical ? height : width));
      const side = (reach) => {
        const stops = [[0, 1]];
        const steps = reach ? 24 : 1;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          stops.push([(margin + reach * t) * unit, 1 - t * t * (3 - 2 * t)]);
        }
        return stops;
      };
      const start = side(vertical ? top : left);
      const end = side(vertical ? bottom : right)
        .reverse()
        .map(([x, alpha]) => [1 - x, alpha]);
      layers.push({
        id: vertical ? 'edge-y' : 'edge-x',
        color: '#000000',
        vertical,
        opacity: 1,
        stops: start.concat(end),
      });
    }
    if (radius) {
      const unit = Math.min(width, height) / 100;
      const m = margin * unit,
        r = radius * unit;
      for (const [x, dx, horizontal] of [
        [m, 1, left],
        [width - m, -1, right],
      ]) {
        for (const [y, dy, vertical] of [
          [m, 1, top],
          [height - m, -1, bottom],
        ]) {
          // Extend the fill to the canvas edges so fractional margins never leave a seam.
          layers.push({
            path: `M${x - dx * m} ${y - dy * m}h${dx * (r + m)}v${dy * m}a${r} ${r} 0 0 ${dx === dy ? 0 : 1} ${-dx * r} ${dy * r}h${-dx * m}Z`,
          });
          // Feather along the arc's inward normals, tapering into the straight fades.
          const reach = Math.min(radius, (horizontal + vertical) / 4) * unit;
          if (!reach) continue;
          const extent = Math.ceil(r + 2 * reach + m);
          for (let i = 1; i < 8; i++) {
            const angle = (i * Math.PI) / 16;
            const nx = dx * Math.cos(angle),
              ny = dy * Math.sin(angle);
            const x1 = x + dx * r - nx * r,
              y1 = y + dy * r - ny * r;
            const distance = reach * Math.sin(2 * angle);
            layers.push({
              id: `corner-${layers.length}`,
              bounds: [dx > 0 ? 0 : width - extent, dy > 0 ? 0 : height - extent, extent, extent],
              line: [x1, y1, x1 + nx * distance, y1 + ny * distance],
              color: '#000000',
              opacity: 1,
              stops: [
                [0, 1],
                [0.25, 0.84],
                [0.5, 0.5],
                [0.75, 0.16],
                [1, 0],
              ],
            });
          }
        }
      }
    }
  } else if (edge) {
    const color = fadeColor(fadeColors.edge);
    for (const vertical of [false, true]) {
      const stop = depth / (vertical ? height : width);
      layers.push({
        id: vertical ? 'edge-y' : 'edge-x',
        color,
        vertical,
        opacity: edge / 100,
        stops: [
          [0, 1],
          [stop / 2, 0.35],
          [stop, 0],
          [1 - stop, 0],
          [1 - stop / 2, 0.35],
          [1, 1],
        ],
      });
    }
  }
  return layers;
}
function drawFades(canvas, phone) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.save();
  for (const { vertical, opacity, stops, color, path, line, bounds } of fadeLayers(width, height, phone)) {
    if (path) {
      ctx.fillStyle = '#000';
      ctx.fill(new Path2D(path));
      continue;
    }
    const fade = ctx.createLinearGradient(...(line ?? [0, 0, vertical ? 0 : width, vertical ? height : 0]));
    const rgb = color
      .slice(1)
      .match(/../g)
      .map((pair) => parseInt(pair, 16));
    for (const [offset, alpha] of stops) fade.addColorStop(offset, `rgba(${rgb},${alpha})`);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = fade;
    ctx.fillRect(...(bounds ?? [0, 0, width, height]));
  }
  ctx.restore();
}
function previewFades() {
  $('blackEdges').hidden = !$('amoled').checked;
  $('standardEdges').hidden = $('amoled').checked;
  for (const group of fadeGroups) {
    const choice = fadeColors[group.dataset.fade];
    for (const button of group.children) {
      const mode = button.value;
      const active = mode === 'custom' ? isHex(choice) : choice === mode;
      if (mode === 'custom' && active) button.dataset.hex = choice;
      const color = mode === 'custom' ? (button.dataset.hex ?? colors[1]) : fadeColor(mode);
      button.style.setProperty('--swatch', color);
      button.title = `${button.textContent} · ${color.toUpperCase()}`;
      button.setAttribute('aria-pressed', active);
    }
  }
  const phone = tab === 'phone';
  $('matchCornersRow').hidden = !phone;
  $('edgeHint').hidden = phone;
  $('manualCorners').hidden = phone && $('matchCorners').checked;
  $('phoneRadius').hidden = !$('matchCorners').checked;
  const layer = phone ? handset.querySelector('.fadeLayer') : $('desktopFade');
  layer.getContext('2d').clearRect(0, 0, layer.width, layer.height);
  drawFades(layer, phone);
}
function deviceArt(canvas, kind, width, height) {
  if (kind === 'print') {
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d'),
      mat = Math.round(width * 0.065);
    ctx.fillStyle = charcoal ? '#17202a' : '#f2eee2';
    ctx.fillRect(0, 0, width, height);
    const image = document.createElement('canvas');
    draw(image, width - mat * 2, Math.round(height * 0.756));
    ctx.drawImage(image, mat, mat);
    ctx.fillStyle = charcoal ? '#f2eee2' : '#17202a';
    ctx.textAlign = 'center';
    ctx.font = `${width * 0.082}px Instrument,serif`;
    ctx.fillText($('posterName').value.trim() || atlas[region].name, width / 2, height * 0.89, width * 0.86);
    ctx.font = `${width * 0.021}px monospace`;
    ctx.fillText($('coords').textContent, width / 2, height * 0.943);
    return;
  }
  draw(canvas, width, height, grid, false, $('caption').checked);
  drawFades(canvas, kind === 'phone');
}
function exportSize() {
  return tab === 'print' ? [2400, 3000] : size();
}
function setFileType(vector) {
  $('fileType').hidden = tab === 'print' || $('vector').hidden;
  vector = vector && !$('fileType').hidden;
  $('vector').setAttribute('aria-pressed', vector);
  $('raster').setAttribute('aria-pressed', !vector);
  $('download').querySelector('span').textContent = vector ? 'Download SVG' : 'Download PNG';
}
$('vector').onclick = () => setFileType(true);
$('raster').onclick = () => setFileType(false);
function previewLab() {
  if (!lab.open || $('crop').open || busy) return;
  const invalid = tab !== 'print' && !valid();
  const loading = enabled.size && atlas[region].loading;
  $('download').disabled = invalid || !!loading;
  $('view').disabled = invalid;
  $('exportNote').textContent = invalid
    ? 'Enter whole numbers from 320 to 5120 px.'
    : loading
      ? 'Loading map features…'
      : '';
  if (invalid) return;
  const r = atlas[region];
  if ($('labPlace').textContent !== r.name) $('posterName').value = r.name;
  $('labPlace').textContent = r.name;
  const phone = tab === 'phone';
  const [width, height] = exportSize();
  $('download').querySelector('small').textContent = `${width} × ${height}`;
  $('artboard').hidden = phone;
  $('expandPhone').hidden = !phone;
  $('artboard').style.setProperty('--aspect', width / height);
  if (tab === 'print') deviceArt(study, 'print', 800, 1000);
  else if (phone) {
    const [name, , , frame, radius] = formats[+$('phoneModel').value];
    $('modelName').textContent = name;
    $('phoneRadius').textContent = `${radius} px`;
    handset.style.setProperty('--radius', `${(100 * radius) / width}cqw`);
    handset.style.aspectRatio = `${width} / ${height}`;
    handset.dataset.frame = frame;
    const layer = handset.querySelector('.fadeLayer');
    layer.height = Math.round((layer.width * height) / width);
    $('expandPhone').style.setProperty('--glow', colors[1]);
    draw(phoneArt, width, height, grid, false, $('caption').checked);
  } else {
    const scale = Math.min(1, 1536 / Math.max(width, height));
    draw(study, Math.round(width * scale), Math.round(height * scale), grid, false, $('caption').checked);
    $('desktopFade').width = study.width;
    $('desktopFade').height = study.height;
  }
  if (tab !== 'print') previewFades();
}
function showTab(key) {
  if (!valid()) [$('cw').value, $('ch').value] = customSize;
  tab = stage.dataset.view = key;
  for (const b of lab.querySelectorAll('[data-lab]')) b.setAttribute('aria-pressed', b.dataset.lab === key);
  $('view').hidden = $('devices').hidden = key === 'print';
  $('print').hidden = key !== 'print';
  $('phoneSettings').hidden = $('phoneNote').hidden = $('phoneModel').hidden = key !== 'phone';
  $('screenSettings').hidden = key !== 'desktop';
  if (key !== 'print') {
    $('resolution').value = key === 'phone' ? $('phoneModel').value : screenFormat;
    format();
  }
  $('labBody').scrollTop = 0;
  setFileType($('vector').getAttribute('aria-pressed') === 'true');
  updateClock();
  previewLab();
  if (motionOK.matches) stage.animate({ opacity: [0.55, 1] }, { duration: 280 });
}
for (const b of lab.querySelectorAll('[data-lab]')) b.onclick = () => showTab(b.dataset.lab);
$('phoneModel').onchange =
  $('resolution').onchange =
  $('cw').oninput =
  $('ch').oninput =
    () => {
      if (tab === 'phone') $('resolution').value = $('phoneModel').value;
      format();
      previewLab();
    };
let clockTimer;
function updateClock() {
  clearTimeout(clockTimer);
  if (!lab.open || tab !== 'phone') return;
  const now = new Date();
  const time = now.toTimeString().slice(0, 5);
  const date = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  for (const ui of document.querySelectorAll('.lockUI')) {
    ui.querySelector('time').textContent =
      ui.dataset.styleClock === 'stacked' ? time.replace(':', '\n') : time;
    ui.querySelector('small').textContent = date;
  }
  clockTimer = setTimeout(updateClock, 60000 - (now.getTime() % 60000));
}
lab.onclose = () => {
  clearTimeout(clockTimer);
  [$('cw').value, $('ch').value] = customSize;
};
const clocks = lab.querySelectorAll('[data-clock]');
for (const button of clocks)
  button.onclick = () => {
    for (const b of clocks) b.setAttribute('aria-pressed', b === button);
    handset.querySelector('.lockUI').dataset.styleClock = button.dataset.clock;
    updateClock();
    if (motionOK.matches) handset.querySelector('.clock').animate({ opacity: [0.3, 1] }, { duration: 220 });
  };
$('expandPhone').onclick = () => {
  // Leave the small phone visible through both backdrop transitions.
  const enlarged = handset.cloneNode(true);
  enlarged.querySelector('canvas').getContext('2d').drawImage(phoneArt, 0, 0);
  drawFades(enlarged.querySelector('.fadeLayer'), true);
  $('fullPhone').prepend(enlarged);
  $('fullPhone').onclose = () => enlarged.remove();
  $('fullPhone').showModal();
};
$('matchCorners').onchange = previewFades;
$('amoled').onchange = () => {
  previewFades();
  if (mobile.matches && tab === 'phone' && $('amoled').checked) {
    // Scroll only the controls. WebKit also moves the dialog header with scrollIntoView.
    const body = $('labBody');
    const top = $('amoledToggle').getBoundingClientRect().top - body.getBoundingClientRect().top;
    body.scrollBy({
      top: top - parseFloat(getComputedStyle(body).scrollPaddingTop),
      behavior: motionOK.matches ? 'smooth' : 'instant',
    });
  }
};
for (const id of [...fades, ...blackEdges]) {
  $(id).oninput = () => {
    slider($(id));
    $('edgeReach').disabled = +$('edgeFade').value === 0;
    if (lab.open && tab !== 'print') previewFades();
  };
  $(id).oninput();
}
$('posterName').oninput = () => previewLab();
$('black').onclick = $('paper').onclick = (e) => {
  charcoal = e.currentTarget === $('black');
  $('black').setAttribute('aria-pressed', charcoal);
  $('paper').setAttribute('aria-pressed', !charcoal);
  previewLab();
};
$('paper').setAttribute('aria-pressed', true);
$('openLab').onclick = () => {
  recordDesign();
  historyButtons();
  lab.showModal();
  showTab(isPhone() ? 'phone' : 'desktop');
};
init().then(() => {
  initRoutes();
  ready = true;
  recordDesign();
});
