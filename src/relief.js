// The map is the material: paths, type and contours share the same depth test.
const renderRelief = (() => {
  const textures = new WeakMap();
  const n = 320,
    span = n - 5,
    radians = Math.PI / 180;
  const x = new Float32Array(n * n),
    y = new Float32Array(n * n),
    depth = new Float32Array(n * n),
    light = new Float32Array(n * n);

  // Textures are immutable; a new map canvas invalidates the pixel cache.
  // Filter the map for distant and foreshortened faces, where sampling the
  // original directly turns continuous contours into dotted lines.
  function mipmaps(texture) {
    const size = texture.width;
    const cached = textures.get(texture);
    if (cached?.size === size) return cached;
    const material = { size, levels: [], end: 0 };
    if (wasm) {
      // Keep 3D buffers separate from the 2D preview cache. They can be
      // collected with the texture when the user leaves relief mode.
      try {
        const shader = new WebAssembly.Instance(renderer).exports;
        // Three RGBA levels (full, half and quarter) plus one 13-byte strip:
        // four bytes each for color, depth and shading, one for mip level.
        const bytes = +shader.__heap_base + size * size * 5.25 + 1500000 * 13;
        shader.memory.grow(Math.ceil((bytes - shader.memory.buffer.byteLength) / 65536));
        material.shader = shader;
        material.end = +shader.__heap_base;
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
      }
    }
    let source = texture;
    for (let level = 0; level <= 2; level++) {
      const dim = size >> level;
      if (level) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = dim;
        canvas.getContext('2d', { willReadFrequently: true }).drawImage(source, 0, 0, dim, dim);
        if (source !== texture) source.width = 1;
        source = canvas;
      }
      const pixels = source.getContext('2d').getImageData(0, 0, dim, dim).data;
      if (material.shader) {
        new Uint8Array(material.shader.memory.buffer, material.end, pixels.length).set(pixels);
        material.end += pixels.length;
      } else material.levels.push({ size: dim, pixels });
    }
    source.width = 1;
    textures.set(texture, material);
    return material;
  }

  return function renderRelief(ctx, texture, field, options) {
    const { tilt, rotation, exaggeration, perspective, zoom, cx, cy, colors } = options;
    const { width: w, height: h } = ctx.canvas;
    const material = mipmaps(texture);
    const { levels, shader, end } = material;

    const s = Math.sin(tilt * radians),
      c = Math.cos(tilt * radians),
      sr = Math.sin(rotation * radians),
      cr = Math.cos(rotation * radians);
    const focal = h / (2 * Math.tan((perspective * radians) / 2));
    // One world unit is the full width of the DEM. Overscan the tilted view
    // so the near edge falls below the frame rather than floating in space.
    const long = Math.max(w, h),
      aspect = Math.min(w, h) / long;
    const diagonal = Math.max(Math.abs(sr), Math.abs(cr)) + aspect * Math.min(Math.abs(sr), Math.abs(cr));
    const margin = Math.min(0.65, (0.16 * exaggeration * long) / focal);
    const crop = Math.min(0.8, Math.max(0.28 * s, diagonal - 1 + margin * c));
    const scale = long * (zoom * (1 + 0.2 * s) + crop / zoom);
    const distance = focal / scale;
    const gain = 0.25 * exaggeration;
    const relief = gain / Math.sqrt(1 + (gain / (distance * (0.4 + c))) ** 2);
    // Focus on a neighbourhood, not on an individual peak. Bring the camera
    // above the highest possible foreground when pitching close to horizontal.
    let sum = 0,
      count = 0;
    const radius = (span * 0.28) / zoom;
    for (let j = 2; j <= 317; j += 3) {
      for (let i = 2; i <= 317; i += 3) {
        const weight = Math.max(
          0,
          1 - ((i - 2 - cx * span) ** 2 + (j - 2 - cy * span) ** 2) / (radius * radius),
        );
        sum += weight * field[j * n + i];
        count += weight;
      }
    }
    const focus = Math.max((relief * sum) / count, relief - 0.8 * distance * c);
    const step = scale < 1700 ? 3 : 1;
    for (let j = 2; j <= 317; j += step) {
      for (let i = 2; i <= 317; i += step) {
        const k = j * n + i;
        const u = (i - 2) / span - cx,
          v = (j - 2) / span - cy;
        const right = cr * u - sr * v,
          near = sr * u + cr * v;
        const z = field[k] * relief - focus;
        const d = distance - near * s - z * c;
        const q = 1 / Math.max(d, distance * 0.002);
        x[k] = w * 0.5 - 0.5 + focal * right * q;
        y[k] = h * 0.5 - 0.5 + focal * (near * c - z * s) * q;
        depth[k] = q;
        const dx = ((field[k + 1] - field[k - 1]) * relief * span) / 2,
          dy = ((field[k + n] - field[k - n]) * relief * span) / 2;
        // A sunlit map already has directional shadows baked into its texture.
        light[k] = options.sunlight
          ? 1
          : 0.69 + (0.31 + 0.24 * dx + 0.18 * dy) / Math.sqrt(1 + dx * dx + dy * dy);
      }
    }

    // Rasterize reciprocal depth (linear in screen space) and soft vertex
    // lighting. Horizontal strips bound scratch memory for large exports.
    const rows = Math.min(h, Math.floor(1500000 / w));
    if (material.scratch?.frame.width !== w || material.scratch.frame.height !== rows) {
      const count = w * rows;
      const buffer = shader ? shader.memory.buffer : new ArrayBuffer(count * 13);
      material.scratch = {
        frame: new ImageData(new Uint8ClampedArray(buffer, end, count * 4), w, rows),
        zbuf: new Float32Array(buffer, end + count * 4, count),
        shading: new Float32Array(buffer, end + count * 8, count),
        mip: new Uint8Array(buffer, end + count * 12, count),
      };
    }
    const { frame, zbuf, shading, mip } = material.scratch;
    const out = frame.data,
      texelArea = ((texture.width * step) / span) ** 2;
    let top, bottom;
    function triangle(a, b, d, skirt = false) {
      const ax = x[a],
        bx = x[b],
        dx = x[d],
        ay = y[a],
        by = y[b],
        dy = y[d];
      if (
        Math.max(ay, by, dy) < top ||
        Math.min(ay, by, dy) >= bottom ||
        Math.max(ax, bx, dx) < 0 ||
        Math.min(ax, bx, dx) >= w
      )
        return;
      const area = (bx - ax) * (dy - ay) - (dx - ax) * (by - ay);
      if (area <= 0) return;
      const level = skirt ? 3 : area * 14 < texelArea ? 2 : area * 3.5 < texelArea ? 1 : 0;
      const q = depth[a],
        qb = depth[b] - q,
        qd = depth[d] - q;
      const qx = (qb * (dy - ay) - qd * (by - ay)) / area,
        qy = (qd * (bx - ax) - qb * (dx - ax)) / area;
      const l = light[a],
        lb = light[b] - l,
        ld = light[d] - l;
      const lx = (lb * (dy - ay) - ld * (by - ay)) / area,
        ly = (ld * (bx - ax) - lb * (dx - ax)) / area;
      if (y[a] > y[b]) {
        const t = a;
        a = b;
        b = t;
      }
      if (y[b] > y[d]) {
        const t = b;
        b = d;
        d = t;
      }
      if (y[a] > y[b]) {
        const t = a;
        a = b;
        b = t;
      }
      const end = Math.min(bottom, Math.ceil(y[d]));
      for (let j = Math.max(top, Math.ceil(y[a])); j < end; j++) {
        const from = j < y[b] ? a : b,
          to = j < y[b] ? b : d;
        const e1 = x[a] + ((j - y[a]) * (x[d] - x[a])) / (y[d] - y[a]),
          e2 = x[from] + ((j - y[from]) * (x[to] - x[from])) / (y[to] - y[from]);
        const left = Math.max(0, Math.ceil(Math.min(e1, e2))),
          right = Math.min(w, Math.ceil(Math.max(e1, e2)));
        let z = q + (left - ax) * qx + (j - ay) * qy;
        let shade = l + (left - ax) * lx + (j - ay) * ly;
        for (let i = left, k = (j - top) * w + i; i < right; i++, k++, z += qx, shade += lx) {
          if (z > zbuf[k]) {
            zbuf[k] = z;
            shading[k] = shade;
            mip[k] = level;
          }
        }
      }
    }

    // Extrude the four borders straight down into shadow. Use the unused
    // ring of grid vertices for the feet; never smear map pixels over a cut.
    function skirt(start, along, outward) {
      for (let i = 0; i <= span; i += step) {
        const k = start + i * along,
          foot = k + outward;
        const d = 1 / depth[k],
          q = 1 / (d + c);
        x[foot] = (x[k] - w / 2 + 0.5) * d * q + w / 2 - 0.5;
        y[foot] = ((y[k] - h / 2 + 0.5) * d + focal * s) * q + h / 2 - 0.5;
        depth[foot] = q;
        light[foot] = 0;
        if (i) {
          triangle(k, k - step * along, foot, true);
          triangle(foot, k - step * along, foot - step * along, true);
        }
      }
    }

    const [low, mid, peak] = colors.map((hex) =>
      hex
        .slice(1)
        .match(/../g)
        .map((v) => parseInt(v, 16)),
    );
    const mist = mid.map((v, i) => v * 0.65 + peak[i] * 0.35);
    if (shader) new Float32Array(shader.memory.buffer, +shader.palette, 9).set([...low, ...mid, ...peak]);
    const [mr, mg, mb] = mist;
    const invFocal = 1 / focal,
      fog = -zoom * 0.9 * s;
    for (top = 0; top < h; top += rows) {
      bottom = Math.min(h, top + rows);
      zbuf.fill(0);
      for (let j = 2; j < 317; j += step) {
        for (let i = 2; i < 317; i += step) {
          const k = j * n + i,
            next = k + n * step;
          triangle(k, k + step, next);
          triangle(next, k + step, next + step);
        }
      }
      skirt(2 * n + 2, 1, -n);
      skirt(2 * n + 317, n, 1);
      skirt(317 * n + 317, -1, n);
      skirt(317 * n + 2, -n, -1);
      // Unproject just the visible point. This gives perspective-correct map
      // coordinates without interpolating two more buffers for every triangle.
      for (let j = top; j < bottom; j++) {
        const vertical = (j + 0.5 - h / 2) * invFocal * c - s;
        const glow = 0.06 + 0.76 * Math.exp(-((j / h - 0.33) ** 2) * 16);
        if (shader) {
          const row = (j - top) * w;
          shader.shadeRow(
            w,
            out.byteOffset + row * 4,
            zbuf.byteOffset + row * 4,
            shading.byteOffset + row * 4,
            mip.byteOffset + row,
            +shader.__heap_base,
            texture.width,
            invFocal,
            vertical,
            distance * s,
            cx,
            cy,
            cr,
            sr,
            fog,
            glow,
          );
          continue;
        }
        const sky = low.map((v, i) => v + (mist[i] - v) * glow);
        for (let i = 0, k = (j - top) * w; i < w; i++, k++) {
          const p = k * 4;
          out[p + 3] = 255;
          if (!zbuf[k]) {
            out[p] = sky[0];
            out[p + 1] = sky[1];
            out[p + 2] = sky[2];
            continue;
          }
          if (mip[k] === 3) {
            const glow = 0.22 * shading[k] ** 3;
            for (let m = 0; m < 3; m++) out[p + m] = low[m] * 0.75 + mid[m] * glow;
            continue;
          }
          const { pixels: texels, size } = levels[mip[k]];
          const d = 1 / zbuf[k];
          const right = (i + 0.5 - w / 2) * invFocal * d,
            near = vertical * d + distance * s;
          const u = Math.min(size - 1.001, Math.max(0, size * (cx + cr * right + sr * near) - 0.5));
          const v = Math.min(size - 1.001, Math.max(0, size * (cy - sr * right + cr * near) - 0.5));
          const a = u | 0,
            b = v | 0,
            tx = u - a,
            ty = v - b;
          const t = (a + b * size) * 4,
            t2 = t + size * 4;
          const haze = Math.min(0.65, Math.max(0, near * fog));
          const shade = shading[k] * (1 - haze);
          const tl = (1 - tx) * (1 - ty) * shade,
            tr = tx * (1 - ty) * shade;
          const bl = (1 - tx) * ty * shade,
            br = tx * ty * shade;
          out[p] = texels[t] * tl + texels[t + 4] * tr + texels[t2] * bl + texels[t2 + 4] * br + haze * mr;
          out[p + 1] =
            texels[t + 1] * tl + texels[t + 5] * tr + texels[t2 + 1] * bl + texels[t2 + 5] * br + haze * mg;
          out[p + 2] =
            texels[t + 2] * tl + texels[t + 6] * tr + texels[t2 + 2] * bl + texels[t2 + 6] * br + haze * mb;
        }
      }
      ctx.putImageData(frame, 0, top);
    }
  };
})();
