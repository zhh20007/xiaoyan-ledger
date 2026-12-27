// Estimate the paper outline on a small luminance map. A full-frame screen
// capture or a noisy background should stay untouched.
function paperCrop(source) {
  const scale = Math.min(1, 320 / Math.max(source.width, source.height));
  const w = Math.round(source.width * scale),
    h = Math.round(source.height * scale);
  if (Math.min(w, h) < 64) return null;
  const probe = new OffscreenCanvas(w, h),
    ctx = probe.getContext("2d");
  ctx.drawImage(source, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const lum = new Uint8Array(w * h),
    edge = [];
  for (let j = 0; j < lum.length; j++) {
    const k = j * 4,
      x = j % w,
      y = Math.floor(j / w);
    lum[j] = (pixels[k] + 2 * pixels[k + 1] + pixels[k + 2]) / 4;
    if (x < 3 || x >= w - 3 || y < 3 || y >= h - 3) edge.push(lum[j]);
  }
  edge.sort((a, b) => a - b);
  const background = edge[Math.floor(edge.length * 0.9)];
  if (background > 181) return null;
  const threshold = Math.max(165, background + 38);
  const points = [];
  let count = 0;
  for (let y = 1; y < h - 1; y++) {
    let left = w,
      right = 0;
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (
        lum[i] < threshold ||
        lum[i - w] < threshold ||
        lum[i + w] < threshold
      )
        continue;
      left = Math.min(left, x);
      right = x;
      count++;
    }
    if (right - left > 6) points.push([left, y], [right, y]);
  }
  if (count < w * h * 0.19 || points.length < 60) return null;
  let best;
  for (let d = -24; d <= 24; d += 0.5) {
    const angle = (d * Math.PI) / 180,
      c = Math.cos(angle),
      s = Math.sin(angle);
    let l = Infinity,
      r = -Infinity,
      t = Infinity,
      b = -Infinity;
    for (const [x, y] of points) {
      const u = x * c + y * s,
        v = y * c - x * s;
      l = Math.min(l, u);
      r = Math.max(r, u);
      t = Math.min(t, v);
      b = Math.max(b, v);
    }
    const area = (r - l) * (b - t);
    if (!best || area < best.area) best = { area, l, r, t, b, angle, d };
  }
  const { area, l, r, t, b, angle, d } = best;
  if (
    count / area < 0.72 ||
    area > w * h * 0.9 ||
    Math.abs(d) >= 24 ||
    Math.min(r - l, b - t) < 44
  )
    return null;
  const pad = 5;
  const canvas = new OffscreenCanvas(
    Math.ceil((r - l + 2 * pad) / scale),
    Math.ceil((b - t + 2 * pad) / scale),
  );
  const target = canvas.getContext("2d");
  target.fillStyle = "#fff";
  target.fillRect(0, 0, canvas.width, canvas.height);
  target.translate((pad - l) / scale, (pad - t) / scale);
  target.rotate(-angle);
  target.drawImage(source, 0, 0);
  return { canvas, angle: d };
}
