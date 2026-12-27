const lab = $('lab'),
  study = $('study'),
  stage = $('stage'),
  handset = stage.querySelector('.handset'),
  phoneArt = handset.querySelector('canvas');
const timeline = [];
let cursor = -1,
  tab = 'devices',
  device = 'phone',
  charcoal = false,
  ready = false;
const channels = ['mid', 'bands', 'opacity', 'grain'];
const controls = ['density', 'weight', 'shade', 'typeSize', 'frequency'];
const fades = ['quiet', 'edgeFade', 'edgeReach'];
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
  if (lab.open) previewLab();
}
for (const event of ['change', 'pointerup', 'lostpointercapture', 'close'])
  document.addEventListener(event, () => requestAnimationFrame(recordDesign), true);
function stepDesign(offset) {
  if (routeVisible() || !timeline[cursor + offset]) return;
  cursor += offset;
  applyDesign(timeline[cursor]);
  historyButtons();
  previewLab();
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
function readRecipe(value) {
  try {
    const token = value.split('#topo=')[1];
    if (!token || token.length > 4096) return false;
    const s = JSON.parse(atob(token));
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
        ? 'This link recreates your wallpaper in Topo Lab. Favorites stay private.'
        : 'Paste this code into Share in another copy of Topo Lab to recreate your wallpaper.';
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
$('loadDesign').onclick = () => {
  if (readRecipe($('recipe').value.trim())) dismiss($('sharing'));
  else $('shareStatus').textContent = 'Use a valid Topo Lab link or code.';
};

// Measure reach against the short edge so all four sides fade over the same distance.
function fadeLayers(width, height, phone) {
  const [clock, edge, reach] = values(fades);
  const depth = (Math.min(width, height) * reach) / 100;
  const layers = [];
  if (phone && clock)
    layers.push({
      id: 'clock',
      vertical: true,
      opacity: clock / 100,
      stops: [
        [0, 1],
        [0.46, 0],
      ],
    });
  if (edge) {
    for (const vertical of [false, true]) {
      const stop = depth / (vertical ? height : width);
      layers.push({
        id: vertical ? 'edge-y' : 'edge-x',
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
  for (const { vertical, opacity, stops } of fadeLayers(width, height, phone)) {
    const fade = ctx.createLinearGradient(0, 0, vertical ? 0 : width, vertical ? height : 0);
    for (const [offset, alpha] of stops) fade.addColorStop(offset, `rgba(5,11,20,${alpha})`);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}
function previewFades() {
  const phone = device === 'phone';
  const layer = phone ? handset.querySelector('.fadeLayer') : $('desktopFade');
  layer.getContext('2d').clearRect(0, 0, layer.width, layer.height);
  drawFades(layer, phone);
}
function deviceArt(canvas, kind, width, height) {
  if (kind === 'poster') {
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
function previewLab() {
  if (!lab.open) return;
  const r = atlas[region];
  if ($('labPlace').textContent !== r.name) $('posterName').value = r.name;
  $('labPlace').textContent = r.name;
  const phone = tab === 'devices' && device === 'phone';
  $('artboard').hidden = phone;
  $('expandPhone').hidden = !phone;
  if (tab === 'print') deviceArt(study, 'poster', 800, 1000);
  else if (phone) {
    const [name, width, height, frame] = formats[+$('phoneModel').value];
    $('modelName').textContent = name;
    $('phoneSize').textContent = `${width} × ${height}`;
    handset.style.aspectRatio = `${width} / ${height}`;
    handset.dataset.frame = frame;
    const layer = handset.querySelector('.fadeLayer');
    layer.height = Math.round((layer.width * height) / width);
    $('expandPhone').style.setProperty('--glow', colors[1]);
    draw(phoneArt, width, height, grid, false, $('caption').checked);
  } else draw(study, 1536, 864, grid, false, $('caption').checked);
  if (tab === 'devices') previewFades();
}
function showTab(key) {
  tab = stage.dataset.view = key;
  for (const b of lab.querySelectorAll('[data-lab]')) {
    const selected = b.dataset.lab === key;
    b.setAttribute('aria-pressed', selected);
    $(b.dataset.lab).hidden = !selected;
  }
  $('labBody').scrollTop = 0;
  for (const b of lab.querySelectorAll('footer [data-export]'))
    b.hidden = key !== 'devices' || b.dataset.export !== device;
  updateClock();
  $('exportNote').textContent = '';
  previewLab();
  if (motionOK.matches) stage.animate({ opacity: [0.55, 1] }, { duration: 280 });
}
for (const b of lab.querySelectorAll('[data-lab]')) b.onclick = () => showTab(b.dataset.lab);
const dimensions = {
  get phone() {
    return formats[+$('phoneModel').value].slice(1, 3);
  },
  desktop: [3840, 2160],
  poster: [2400, 3000],
};
$('phoneModel').onchange = () => {
  $('resolution').value = $('phoneModel').value;
  format();
  $('exportNote').textContent = '';
  if (routeVisible()) previewLab();
  recordDesign();
};
const deviceButtons = lab.querySelectorAll('[data-device]');
for (const button of deviceButtons)
  button.onclick = () => {
    if (device === button.dataset.device) return;
    device = button.dataset.device;
    for (const b of deviceButtons) b.setAttribute('aria-pressed', b === button);
    $('phoneSettings').hidden = $('phoneNote').hidden = device !== 'phone';
    $('desktopNote').hidden = device === 'phone';
    showTab('devices');
  };
let clockTimer;
function updateClock() {
  clearTimeout(clockTimer);
  if (!lab.open || tab !== 'devices' || device !== 'phone') return;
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
lab.onclose = () => clearTimeout(clockTimer);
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
for (const id of fades) {
  $(id).oninput = () => {
    slider($(id));
    $('edgeReach').disabled = +$('edgeFade').value === 0;
    $('exportNote').textContent = '';
    if (lab.open && tab === 'devices') previewFades();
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
for (const b of lab.querySelectorAll('[data-export]'))
  b.onclick = async () => {
    if (busy) return;
    if (enabled.size && atlas[region].loading) {
      $('exportNote').textContent = 'Labels are loading. Try again in a moment.';
      return;
    }
    const kind = b.dataset.export;
    const canvas = document.createElement('canvas'),
      a = document.createElement('a');
    busy = b.disabled = true;
    $('exportNote').textContent = 'Rendering…';
    try {
      await document.fonts.ready;
      deviceArt(canvas, kind, ...dimensions[kind]);
      a.download = `Topo-${atlas[region].name}-${kind}-${canvas.width}x${canvas.height}.png`;
      a.href = URL.createObjectURL(await new Promise((resolve) => canvas.toBlob(resolve)));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      $('exportNote').textContent = 'PNG ready.';
    } catch {
      $('exportNote').textContent = 'Could not create the PNG on this device.';
    } finally {
      canvas.width = 1;
      busy = b.disabled = false;
    }
  };
$('openLab').onclick = () => {
  recordDesign();
  historyButtons();
  lab.showModal();
  showTab(tab);
};
init().then(() => {
  initRoutes();
  ready = true;
  $('openLab').disabled = false;
  if (location.hash) readRecipe(location.hash);
  recordDesign();
});
