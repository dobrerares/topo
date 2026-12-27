// Keep the file, coordinates and paths out of the atlas and design snapshots.
let localRoute = null;

function parseGPX(source) {
  if (/<!DOCTYPE|<\?xml-stylesheet/i.test(source))
    throw Error('Choose a GPX file without external references.');
  const xml = new DOMParser().parseFromString(source, 'application/xml'),
    root = xml.documentElement;
  if (root.localName !== 'gpx' || xml.getElementsByTagName('parsererror').length)
    throw Error('Could not read this file. Choose a valid GPX track or route.');
  const children = (parent, tag) =>
    [...parent.children].filter((e) => e.namespaceURI === root.namespaceURI && e.localName === tag);
  // A planned route and the recorded track can coexist in the same file. Prefer the recording.
  let runs = children(root, 'trk')
    .flatMap((track) => children(track, 'trkseg'))
    .map((segment) => children(segment, 'trkpt'))
    .filter((points) => points.length > 1);
  if (!runs.length)
    runs = children(root, 'rte')
      .map((route) => children(route, 'rtept'))
      .filter((points) => points.length > 1);
  if (runs.reduce((sum, run) => sum + run.length, 0) > 100000)
    throw Error('Choose a GPX with up to 100,000 points.');

  const decimal = (v) => (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v?.trim()) ? Number(v) : NaN),
    rad = Math.PI / 180;
  let distance = 0,
    ascent = 0,
    low = Infinity,
    high = -Infinity;
  const segments = runs.map((run) => {
    let prev;
    return run.map((point) => {
      const lat = decimal(point.getAttribute('lat')),
        lon = decimal(point.getAttribute('lon')),
        ele = decimal(children(point, 'ele')[0]?.textContent);
      if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) throw Error('The GPX has invalid coordinates.');
      if (Math.abs(lat) > 85.05112878) throw Error('This route extends beyond the polar map limit.');
      if (prev) {
        const a =
          Math.sin(((lat - prev.lat) * rad) / 2) ** 2 +
          Math.cos(lat * rad) * Math.cos(prev.lat * rad) * Math.sin(((lon - prev.lon) * rad) / 2) ** 2;
        distance += 2 * 6371008.8 * Math.asin(Math.sqrt(clamp(a)));
        ascent += Math.max(0, ele - prev.ele);
      }
      prev = { lat, lon, ele };
      low = Math.min(low, ele);
      high = Math.max(high, ele);
      const { x, y } = worldPoint(lat, lon);
      return { x, y, ele, distance };
    });
  });
  if (!distance) throw Error('Include at least two distinct points in a track segment or route.');
  // Never infer elevation from the normalized terrain or bridge missing samples.
  const profile =
    Number.isFinite(high - low) && Number.isFinite(ascent)
      ? routePath(segments, (p) => [(p.distance / distance) * 350, ((high - p.ele) / (high - low || 1)) * 65])
      : null;
  return {
    segments,
    profile,
    distance: distance < 1000 ? `${Math.round(distance)} m` : `${(distance / 1000).toFixed(1)} km`,
    ascent: profile ? `+${Math.round(ascent)} m` : '',
  };
}

// Share the same disjoint subpaths between editable SVGs and the cached canvas strokes.
function routePath(segments, project) {
  const d = segments
    .map(
      (run) =>
        'M' +
        run
          .map((point) => {
            const [x, y] = project(point);
            return `${x.toFixed(4)},${y.toFixed(4)}`;
          })
          .join(' '),
    )
    .join('');
  return { d, path: new Path2D(d) };
}

function projectRoute(route, area) {
  const base = worldPoint(area.lat, area.lon);
  // Same 320-sample Web Mercator grid and dateline wrapping as drawLabels.
  const x = (p) => 319 * (0.5 + (p.x - base.x - Math.round(p.x - base.x)) / area.span),
    y = (p) => 319 * (0.5 + (p.y - base.y) / area.span);
  let left = 319,
    right = 0,
    top = 319,
    bottom = 0;
  for (const run of route.segments)
    for (const p of run) {
      const u = x(p),
        v = y(p);
      if (u < 0 || u > 319 || v < 0 || v > 319) return null;
      left = Math.min(left, u);
      right = Math.max(right, u);
      top = Math.min(top, v);
      bottom = Math.max(bottom, v);
    }
  return { ...routePath(route.segments, (p) => [x(p), y(p)]), left, right, top, bottom };
}

function routeVisible() {
  return !!(localRoute?.line && localRoute.area === atlas[region] && $('routeShow').checked);
}

function fitRoute() {
  if (!routeVisible()) return;
  const [w, h] = size();
  if (!(w > 0 && h > 0)) {
    $('routeHint').textContent = 'Set a valid wallpaper size before fitting the route.';
    return;
  }
  const { left, right, top, bottom } = localRoute.line,
    long = Math.max(w, h),
    scale = 315 / long,
    maxZoom = scale * Math.min(w / (right - left), h / (bottom - top));
  // framing() clamps the whole square to the terrain, even for a rectangular crop.
  // Near a short edge we may need to trade some of the 12% margin for extra pan range.
  const edge = w < h ? Math.min(left - 2, 317 - right) : Math.min(top - 2, 317 - bottom),
    minZoom = edge > 0 ? (315 - Math.min(w, h) * scale) / (2 * edge) : 0,
    z = clamp(minZoom, maxZoom * 0.76, maxZoom);
  localRoute.beforeFit ??= [zoom, cx, cy];
  framing(z, ((left + right) / 2 - 2) / 315, ((top + bottom) / 2 - 2) / 315);
  const dx = (w * scale) / (2 * zoom),
    dy = (h * scale) / (2 * zoom),
    x = 2 + cx * 315,
    y = 2 + cy * 315;
  $('routeHint').textContent =
    left < x - dx || right > x + dx || top < y - dy || bottom > y + dy
      ? 'The crop cuts off part of this route. Try a square size or select a wider area.'
      : `Fitted to ${atlas[region].name}. Check the crop in Preview.`;
}

function restoreRouteView() {
  if (localRoute?.beforeFit && localRoute.area === atlas[region]) {
    framing(...localRoute.beforeFit);
    localRoute.beforeFit = null;
  }
}

function syncRoute() {
  const area = atlas[region],
    changed = localRoute && localRoute.area !== area;
  if (changed) {
    localRoute.area = area;
    localRoute.beforeFit = null;
    localRoute.line = projectRoute(localRoute, area);
  }
  $('routeDetails').hidden = !localRoute;
  $('routeButton').classList.toggle('active', routeVisible());
  $('routeOpen').querySelector('span').textContent = localRoute ? 'Replace GPX file' : 'Choose GPX file';
  $('routeState').textContent = !localRoute
    ? 'Import'
    : !localRoute.line
      ? 'Outside area'
      : routeVisible()
        ? localRoute.distance
        : 'Hidden';
  const suggested = !localRoute?.line && localRoute?.match >= 0 && $('routeShow').checked;
  $('routeFit').disabled = !routeVisible() && !suggested;
  $('routeFit').querySelector('span').textContent = suggested
    ? `Load ${atlas[localRoute.match].name}`
    : 'Fit route to crop';
  if (!localRoute) $('routeHint').textContent = '';
  else if (suggested)
    $('routeHint').textContent = 'This track fits another preset. Load its map from Topo to fit your route.';
  else if (!localRoute.line)
    $('routeHint').textContent =
      'Route outside this region. Choose an area covering the whole route in Region → Map. Custom terrain needs internet. Topo won’t send your GPX or its bounds.';
  else if (!routeVisible()) $('routeHint').textContent = 'Hidden in previews and downloads.';
  else if (changed) fitRoute();
}

function initRoutes() {
  const dialog = $('routes'),
    input = $('routeFile'),
    open = $('routeOpen');
  colorButton($('routeColor'), 'Route color');
  $('routeButton').disabled = false;
  $('routeButton').onclick = () => {
    dialog.showModal();
    dialog.querySelector('.body').scrollTop = 0;
  };
  open.onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    $('routeError').textContent = '';
    open.disabled = $('routeRemove').disabled = true;
    try {
      if (file.size > 10000000) throw Error('Choose a GPX file up to 10 MB.');
      const route = parseGPX(await file.text());
      restoreRouteView();
      localRoute = route;
      $('routeName').textContent = file.name;
      $('routeSummary').textContent = `${route.distance} · ${route.ascent || 'No complete elevation data'}`;
      $('routeShow').checked = $('routeDistance').checked = true;
      for (const id of ['routeAscent', 'routeProfile']) {
        $(id).disabled = !route.profile;
        $(id).checked = !!route.profile;
      }
      syncRoute();
      if (!route.line) {
        route.match = atlas.slice(0, presetCount).findIndex((r) => projectRoute(route, r));
        if (route.match >= 0) {
          // A request for one preset could reveal the approximate location of a private track.
          const preset = atlas[route.match];
          if (preset.features && (!preset.field || (enabled.size && !preset.loaded))) syncRoute();
          else {
            await loadPreset(route.match);
            if (localRoute === route && dialog.open) choose(route.match);
          }
        }
      }
      update();
    } catch (error) {
      $('routeError').textContent = error.name === 'Error' ? error.message : 'Unable to open this GPX file.';
    } finally {
      open.disabled = $('routeRemove').disabled = false;
      open.focus();
    }
  };
  $('routeRemove').onclick = () => {
    restoreRouteView();
    localRoute = null;
    $('routeName').textContent = $('routeSummary').textContent = $('routeError').textContent = '';
    syncRoute();
    open.focus();
    update();
  };
  $('routeFit').onclick = () => {
    if (routeVisible()) fitRoute();
    else selectPreset(localRoute.match);
  };
  $('routeShow').onchange = () => {
    syncRoute();
    if (routeVisible()) fitRoute();
    else restoreRouteView();
    update();
  };
  for (const id of ['routeProfile', 'routeDistance', 'routeAscent']) $(id).onchange = () => update();
  syncRoute();
}

function routeStrokes(width) {
  const ink = $('routeColor').value,
    [r, g, b] = ink
      .slice(1)
      .match(/../g)
      .map((c) => parseInt(c, 16)),
    halo = 0.299 * r + 0.587 * g + 0.114 * b < 110 ? '#ffffffcd' : '#071422cc';
  return [
    [halo, width * 1.8],
    [ink, width],
  ];
}

function routeStats(w, h, caption, editor) {
  const text = [
    $('routeDistance').checked && localRoute.distance,
    $('routeAscent').checked && localRoute.ascent,
  ]
    .filter(Boolean)
    .join(' · ');
  let unit = Math.min(w, h),
    x = unit * 0.065,
    y = h - unit * (caption ? 0.24 : 0.065) - shortcutInset(w, h);
  if (editor) {
    const map = $('map').getBoundingClientRect(),
      title = document.querySelector('.location').getBoundingClientRect(),
      ratio = w / map.width;
    x = (title.left - map.left) * ratio;
    y = (title.top - map.top - 10) * ratio;
    unit = clamp(unit, 420 * ratio, 840 * ratio);
  }
  const scale = unit / 1000;
  return { text, x, y, scale, profileY: y - scale * (text ? 115 : 65) };
}

function strokeRoute(ctx, line, x, y, scale, width) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [ink, weight] of routeStrokes(width)) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = weight;
    ctx.stroke(line.path);
  }
  ctx.restore();
}

function drawRoute(ctx, w, h, x0, y0, step, caption, surface = false) {
  if (!routeVisible()) return;
  strokeRoute(
    ctx,
    localRoute.line,
    -x0 / step,
    -y0 / step,
    1 / step,
    (Math.sqrt(w * h) * $('routeWidth').value * step) / 1000,
  );
  if (!surface) drawRouteStats(ctx, w, h, caption);
}

function drawRouteStats(ctx, w, h, caption) {
  if (!routeVisible()) return;
  const { text, x, y, scale, profileY } = routeStats(w, h, caption, ctx.canvas === $('map'));
  if ($('routeProfile').checked && localRoute.profile)
    strokeRoute(ctx, localRoute.profile, x, profileY, scale, 4);
  if (!text) return;
  ctx.save();
  ctx.font = `600 ${30 * scale}px DM, sans-serif`;
  ctx.fillStyle = 'white';
  ctx.strokeStyle = '#071422cc';
  ctx.lineWidth = 5 * scale;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
  ctx.restore();
}

function svgRoute(svg, add, w, h, x0, y0, step, caption) {
  if (!routeVisible()) return;
  const group = add(svg, 'g', {
    id: 'route',
    fill: 'none',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  function stroke(line, x, y, scale, width) {
    const transform = `translate(${x} ${y}) scale(${scale})`;
    for (const [ink, weight] of routeStrokes(width))
      add(group, 'path', { d: line.d, transform, stroke: ink, 'stroke-width': weight });
  }
  stroke(
    localRoute.line,
    -x0 / step,
    -y0 / step,
    1 / step,
    (Math.sqrt(w * h) * $('routeWidth').value * step) / 1000,
  );
  const { text, x, y, scale, profileY } = routeStats(w, h, caption, false);
  if ($('routeProfile').checked && localRoute.profile) stroke(localRoute.profile, x, profileY, scale, 4);
  if (text)
    add(
      group,
      'text',
      {
        x,
        y,
        fill: 'white',
        stroke: '#071422cc',
        'stroke-width': 5 * scale,
        'paint-order': 'stroke',
        'font-family': 'DM, sans-serif',
        'font-size': 30 * scale,
        'font-weight': 600,
      },
      text,
    );
}
