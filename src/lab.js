const lab = $('lab'),
  study = $('study'),
  stage = $('stage'),
  handset = stage.querySelector('.handset'),
  phoneArt = handset.querySelector('canvas');
const timeline = [];
let cursor = -1,
  tab = 'devices',
  device = 'phone',
  compareIndex = 2,
  charcoal = false,
  ready = false;
const channels = ['mid', 'bands', 'opacity', 'grain'];
const controls = ['density', 'weight', 'shade', 'typeSize', 'frequency'];
const values = (ids) => ids.map((id) => +$(id).value);
const mix = () => ({ palette, colors: [...colors], style, tones: values(channels) });
const snapshot = () => ({
  ...mix(),
  region,
  cx,
  cy,
  zoom,
  terrain: values(controls),
  layers: [...enabled],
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
    ['flat', 'gradient', 'bands'].includes(m.style) &&
    validValues(m.tones, channels)
  );
}
function setValues(ids, list) {
  ids.forEach((id, i) => {
    $(id).value = list[i];
    $(id).oninput();
  });
}
function applyMix(m) {
  transitionMap();
  palette = m.palette;
  colors = [...m.colors];
  style = m.style;
  setValues(channels, m.tones);
  editColors();
  swatches();
  update();
}
function applyDesign(s) {
  applyMix(s);
  setValues(controls, s.terrain);
  enabled.clear();
  for (const key of s.layers) enabled.add(key);
  for (const key of Object.keys(groups)) $('show-' + key).checked = enabled.has(key);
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
  $('backStep').disabled = cursor < 1;
  $('nextStep').disabled = cursor >= timeline.length - 1;
}
// A drag is one edit. A custom area replaces the previous custom terrain in the atlas.
let lastArea;
function recordDesign() {
  if (!ready || paint.open || document.querySelector('canvas.dragging,input[type=range]:active')) return;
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
  if (lab.open) previewLab(true);
}
for (const event of ['change', 'pointerup', 'lostpointercapture', 'close'])
  document.addEventListener(event, () => requestAnimationFrame(recordDesign), true);
function stepDesign(offset) {
  if (!timeline[cursor + offset]) return;
  cursor += offset;
  applyDesign(timeline[cursor]);
  historyButtons();
  previewLab(true);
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
      $('labBody').scrollTop = 0;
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
  $('mixNote').textContent = 'New palette applied. Undo to go back.';
};
listMixes();

// Only built-in areas can be reconstructed offline. Never share a GPS location implicitly.
function readRecipe(value) {
  try {
    const token = value.split('#topo=')[1];
    if (!token || token.length > 2000) return false;
    const s = JSON.parse(atob(token));
    if (
      !validMix(s) ||
      !Number.isInteger(s.region) ||
      s.region < 0 ||
      s.region >= presetCount ||
      !validValues(s.terrain, controls) ||
      !isHex(s.ink) ||
      !Array.isArray(s.layers) ||
      !s.layers.every((k) => typeof k === 'string' && Object.hasOwn(groups, k)) ||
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
  $('shareNote').textContent =
    region === presetCount
      ? 'Sharing is limited to preset regions. Your custom location stays private.'
      : direct
        ? 'This link recreates your wallpaper in Topo Lab. Favorites stay private.'
        : 'Paste this code into Share in another copy of Topo Lab to recreate your wallpaper.';
  $('recipe').value =
    region === presetCount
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
  if (kind === 'phone') {
    const ctx = canvas.getContext('2d'),
      fade = ctx.createLinearGradient(0, 0, 0, height * 0.46);
    fade.addColorStop(0, '#050b14');
    fade.addColorStop(1, '#050b1400');
    ctx.save();
    ctx.globalAlpha = $('quiet').value / 100;
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
function previewLab(animate = false) {
  if (!lab.open) return;
  const r = atlas[region];
  if ($('labPlace').textContent !== r.name) $('posterName').value = r.name;
  $('labPlace').textContent = r.name;
  $('stageCaption').textContent = r.name + ' · ' + style;
  $('stageCaption').hidden = tab !== 'mixes';
  if (animate && motionOK.matches && tab === 'mixes') {
    const old = document.createElement('canvas');
    old.width = study.width;
    old.height = study.height;
    old.getContext('2d').drawImage(study, 0, 0);
    old.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    study.after(old);
    old.animate({ opacity: [1, 0] }, { duration: 360, easing: 'ease' }).onfinish = () => old.remove();
  }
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
    $('expandPhone').style.setProperty('--glow', colors[1]);
    draw(phoneArt, width, height, grid, false, $('caption').checked);
  } else if (tab === 'devices') deviceArt(study, 'desktop', 1536, 864);
  else {
    const scale = Math.min(2, devicePixelRatio);
    draw(study, Math.round(study.clientWidth * scale), Math.round(study.clientHeight * scale));
  }
  if (tab === 'compare') {
    draw($('reference'), study.width, study.height, grid, false, false, palettes[compareIndex].slice(1));
    $('compareName').textContent = 'Reference: ' + palettes[compareIndex][0];
    [...$('references').children].forEach((b, i) => b.setAttribute('aria-pressed', i === compareIndex));
  }
  colors.forEach((hex, i) => {
    const chip = $('chips').children[i] || $('chips').appendChild(document.createElement('span'));
    chip.textContent = hex.toUpperCase();
    chip.style.backgroundColor = hex;
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16));
    chip.style.color = r * 0.299 + g * 0.587 + b * 0.114 > 145 ? '#07121d' : 'white';
  });
}
function showTab(key) {
  $('artboard')
    .querySelectorAll('canvas:not([id])')
    .forEach((c) => c.remove());
  tab = stage.dataset.view = key;
  for (const b of lab.querySelectorAll('[data-lab]')) {
    const selected = b.dataset.lab === key;
    b.setAttribute('aria-pressed', selected);
    $(b.dataset.lab).hidden = !selected;
  }
  $('labBody').scrollTop = 0;
  $('wipe').hidden = key !== 'compare';
  for (const b of lab.querySelectorAll('footer [data-export]'))
    b.hidden = key !== 'devices' || b.dataset.export !== device;
  updateClock();
  $('exportNote').textContent = '';
  previewLab();
  if (motionOK.matches) stage.animate({ opacity: [0.55, 1] }, { duration: 280 });
}
for (const b of lab.querySelectorAll('[data-lab]')) b.onclick = () => showTab(b.dataset.lab);
for (const [i, button] of [...$('palettes').children].entries()) {
  const b = button.cloneNode(true);
  b.onclick = () => {
    compareIndex = i;
    previewLab();
  };
  $('references').append(b);
}
$('split').oninput = () => $('wipe').style.setProperty('--split', $('split').value + '%');
$('split').oninput();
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
  recordDesign();
};
const deviceButtons = lab.querySelectorAll('[data-device]');
for (const button of deviceButtons)
  button.onclick = () => {
    if (device === button.dataset.device) return;
    device = button.dataset.device;
    for (const b of deviceButtons) b.setAttribute('aria-pressed', b === button);
    $('phoneSettings').hidden = device !== 'phone';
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
    ui.querySelector('time').textContent = ui.dataset.styleClock === 'stacked' ? time.replace(':', '\n') : time;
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
  $('fullPhone').prepend(enlarged);
  $('fullPhone').onclose = () => enlarged.remove();
  $('fullPhone').showModal();
};
$('quiet').oninput = () => {
  slider($('quiet'));
  $('quietVal').value += '%';
  handset.style.setProperty('--fade', $('quiet').value / 100);
};
$('quiet').oninput();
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
  lab.showModal();
  showTab(tab);
};
new ResizeObserver(() => {
  if (tab === 'mixes' || tab === 'compare') previewLab();
}).observe(stage);
init().then(() => {
  ready = true;
  $('openLab').disabled = false;
  if (location.hash) readRecipe(location.hash);
  $('openLab').click();
});
