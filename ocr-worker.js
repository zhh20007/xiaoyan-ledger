// PP-OCRv4 runs in an isolated, short-lived worker. No images leave this device.
importScripts("./lib/ocr/ort.wasm.min.js", "./document-scan.js");
const root = new URL("./lib/ocr/", self.location.href).href;
ort.env.wasm.wasmPaths = root;
ort.env.wasm.numThreads = 1;
ort.env.wasm.simd = true;
const session = (bytes) =>
  ort.InferenceSession.create(bytes, {
    executionProviders: ["wasm"],
    enableCpuMemArena: false,
  });
async function run(model, image, detect) {
  const { width: w, height: h } = image,
    area = w * h,
    data = new Float32Array(3 * area);
  const pixels = image.getContext("2d").getImageData(0, 0, w, h).data;
  for (let c = 0; c < 3; c++) {
    const bias = detect ? [0.485, 0.456, 0.406][c] : 0.5,
      scale = detect ? [0.229, 0.224, 0.225][c] : 0.5;
    for (let i = 0; i < area; i++)
      data[area * c + i] = (pixels[4 * i + 2 - c] / 255 - bias) / scale;
  }
  const input = new ort.Tensor("float32", data, [1, 3, h, w]);
  const result = await model.run({ [model.inputNames[0]]: input });
  return result[model.outputNames[0]];
}
// Group adjacent text pixels. Estimate the baseline from the long axis
// and expand the shrunken detection mask to include punctuation.
function boxes(map, w, h) {
  const queue = new Int32Array(map.length),
    out = [];
  for (let i = 0; i < map.length; i++) {
    if (map[i] < 0.3) continue;
    let count = 1,
      sum = map[i],
      sx = 0,
      sy = 0,
      xx = 0,
      xy = 0,
      yy = 0;
    queue[0] = i;
    map[i] = 0;
    for (let j = 0; j < count; j++) {
      const k = queue[j],
        x = k % w,
        y = (k / w) | 0;
      sx += x;
      sy += y;
      xx += x * x;
      xy += x * y;
      yy += y * y;
      for (let b = Math.max(0, y - 1); b <= Math.min(h - 1, y + 1); b++)
        for (let a = Math.max(0, x - 1); a <= Math.min(w - 1, x + 1); a++) {
          const n = b * w + a;
          if (map[n] >= 0.3) {
            queue[count++] = n;
            sum += map[n];
            map[n] = 0;
          }
        }
    }
    if (count < 12 || sum / count < 0.47) continue;
    sx /= count;
    sy /= count;
    const angle =
      0.5 *
      Math.atan2(
        2 * (xy / count - sx * sy),
        xx / count - sx * sx - yy / count + sy * sy,
      );
    const vertical = Math.abs(angle) > Math.PI / 4;
    const theta = vertical ? angle - (Math.sign(angle) * Math.PI) / 2 : angle;
    const cos = Math.cos(theta),
      sin = Math.sin(theta);
    let l = Infinity,
      r = -Infinity,
      t = Infinity,
      b = -Infinity;
    for (let j = 0; j < count; j++) {
      const x = (queue[j] % w) - sx,
        y = Math.floor(queue[j] / w) - sy;
      const a = x * cos + y * sin,
        z = y * cos - x * sin;
      l = Math.min(l, a);
      r = Math.max(r, a);
      t = Math.min(t, z);
      b = Math.max(b, z);
    }
    const dx = r - l + 1,
      dy = b - t + 1;
    if (Math.min(dx, dy) < 3) continue;
    const margin = (0.73 * dx * dy) / (dx + dy);
    out.push({
      x: sx + ((l + r) * cos) / 2 - ((t + b) * sin) / 2,
      y: sy + ((l + r) * sin) / 2 + ((t + b) * cos) / 2,
      w: dx + 2 * margin,
      h: dy + 2 * margin,
      theta,
    });
  }
  return out;
}
async function detect(img, model) {
  const ratio = Math.min(1.6, 960 / Math.max(img.width, img.height));
  const round = (n) => Math.max(32, 32 * Math.round((n * ratio) / 32));
  const canvas = new OffscreenCanvas(round(img.width), round(img.height));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = await run(model, canvas, true);
  const result = boxes(data, canvas.width, canvas.height);
  const sx = img.width / canvas.width,
    sy = img.height / canvas.height;
  return result.map((b) => ({
    ...b,
    x: b.x * sx,
    y: b.y * sy,
    w: b.w * sx,
    h: b.h * sy,
  }));
}
function decode(output, chars) {
  const [, steps, size] = output.dims;
  if (size !== chars.length) throw Error("dictionary");
  let text = "",
    score = 0,
    n = 0,
    last = 0;
  for (let i = 0; i < steps; i++) {
    const start = i * size;
    let best = 0;
    for (let j = 1; j < size; j++)
      if (output.data[start + j] > output.data[start + best]) best = j;
    if (best && best !== last) {
      text += chars[best];
      score += output.data[start + best];
      n++;
    }
    last = best;
  }
  return { text: text.trim(), score: score / (n || 1) };
}
async function readModel(type) {
  const response = await fetch(root + "ch_PP-OCRv4_" + type + "_infer.onnx");
  if (!response.ok) throw Error("model");
  return new Uint8Array(await response.arrayBuffer());
}
function dictionary(bytes) {
  // RapidOCR embeds the newline-delimited alphabet as final metadata.
  const tail = bytes.subarray(-32000);
  // Skip the protobuf length prefix before the first dictionary entry.
  const marker = new TextEncoder().encode("character\x12");
  const at = tail.findIndex(
    (v, i) => v === marker[0] && marker.every((b, j) => tail[i + j] === b),
  );
  if (at < 0) throw Error("metadata");
  let pos = at + marker.length;
  while (tail[pos++] & 128) {}
  return ["", ...new TextDecoder().decode(tail.subarray(pos)).split("\n"), " "];
}
function group(found) {
  const lines = [];
  for (const item of found.sort((a, b) => a.y - b.y)) {
    const line = lines.find(
      (l) => Math.abs(item.y - l[0].y) < Math.min(l[0].h, item.h) * 0.48,
    );
    if (line) line.push(item);
    else lines.push([item]);
  }
  return lines.map((l) => l.sort((a, b) => a.x - b.x));
}
self.onmessage = async ({ data: { image, rotate, original } }) => {
  let crop,
    source = image,
    img = image;
  function turn(degrees) {
    const side = degrees % 180 !== 0;
    const canvas = new OffscreenCanvas(
      side ? source.height : source.width,
      side ? source.width : source.height,
    );
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((degrees * Math.PI) / 180);
    ctx.drawImage(source, -source.width / 2, -source.height / 2);
    return canvas;
  }
  try {
    self.postMessage({ progress: 4 });
    if (!original) crop = paperCrop(image);
    if (crop) source = img = crop.canvas;
    const detector = await session(await readModel("det"));
    let rotation = rotate || 0;
    if (rotation) img = turn(rotation);
    let regions = await detect(img, detector);
    const vertical = regions.filter((r) => r.h > r.w * 2).length;
    if (
      rotate == null &&
      vertical >= 4 &&
      vertical > regions.filter((r) => r.w > r.h * 2).length
    ) {
      rotation = 90;
      img = turn(rotation);
      regions = await detect(img, detector);
    }
    if (crop && regions.length < 2) {
      crop = null;
      source = image;
      img = rotation ? turn(rotation) : image;
      regions = await detect(img, detector);
    }
    await detector.release();
    if (regions.length > 180) throw Error("dense");
    self.postMessage({ progress: 30 });
    const bytes = await readModel("rec"),
      chars = dictionary(bytes),
      model = await session(bytes);
    const canvas = new OffscreenCanvas(48, 48),
      ctx = canvas.getContext("2d"),
      found = [];
    let soft = 0,
      corrected = 0;
    // Correct uneven paper illumination only in low-contrast text crops.
    function normalize() {
      const frame = ctx.getImageData(0, 0, canvas.width, 48),
        p = frame.data;
      let edges = 0,
        total = 0;
      for (let i = 4; i < p.length; i += 4) {
        edges += Math.abs(p[i] - p[i - 4]);
        total += p[i];
      }
      if ((edges * 4) / p.length < 4) soft++;
      if ((total * 4) / p.length > 185 || (total * 4) / p.length < 75) return;
      const cols = [];
      for (let x = 0; x < canvas.width; x++) {
        let high = 0;
        for (let y = 0; y < 48; y++)
          high = Math.max(high, p[(y * canvas.width + x) * 4]);
        cols.push(high);
      }
      if (Math.max(...cols) - Math.min(...cols) < 45) return;
      for (let x = 0; x < canvas.width; x++) {
        const scale =
          246 / Math.max(135, ...cols.slice(Math.max(0, x - 12), x + 13));
        for (let y = 0; y < 48; y++)
          for (let c = 0; c < 3; c++)
            p[(y * canvas.width + x) * 4 + c] *= scale;
      }
      ctx.putImageData(frame, 0, 0);
      corrected++;
    }
    async function readRegion({ x, y, w, h, theta }, padding = 1) {
      w *= padding;
      h *= padding;
      canvas.width = Math.max(32, Math.min(1024, Math.round((w / h) * 48)));
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, 48);
      ctx.translate(canvas.width / 2, 24);
      ctx.scale(canvas.width / w, 48 / h);
      ctx.rotate(-theta);
      ctx.drawImage(img, -x, -y);
      normalize();
      return decode(await run(model, canvas, false), chars);
    }
    for (const [i, region] of regions.entries()) {
      let result = await readRegion(region);
      // A faint date may lose a stroke at one scale. Read the pixels again
      // with different margins rather than substituting guessed digits.
      const date = /\d{2}([/.-])(\d{2})\1(\d{2})/;
      const plausible = (m) =>
        m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31;
      const match = result.text.match(date);
      if (match && !plausible(match)) {
        const alternatives = [];
        for (const scale of [0.92, 1.1, 0.86]) {
          const candidate = await readRegion(region, scale);
          if (plausible(candidate.text.match(date)) && candidate.score > 0.8)
            alternatives.push(candidate);
        }
        const agreed = alternatives.find((c, i) =>
          alternatives.slice(i + 1).some((other) => other.text === c.text),
        );
        if (agreed) result = agreed;
      }
      if (result.text && result.score > 0.48)
        found.push({ ...region, ...result });
      if (i % 3 === 0)
        self.postMessage({
          progress: 30 + Math.round((i / regions.length) * 69),
        });
    }
    await model.release();
    self.postMessage({
      lines: group(found),
      width: img.width,
      height: img.height,
      adjusted:
        crop || rotation
          ? await img.convertToBlob({ type: "image/jpeg", quality: 0.78 })
          : null,
      rotation,
      quality:
        (crop
          ? "已自动裁边" +
            (crop.angle ? "并纠偏 " + Math.abs(crop.angle) + "°" : "") +
            "。"
          : "") +
        (soft > regions.length * 0.55 ? "图像可能模糊，请对照原图。" : "") +
        (corrected ? "已校正局部阴影。" : "") +
        (found.some((r) => r.score < 0.7) ? "部分文字置信度较低。" : ""),
    });
  } catch (e) {
    self.postMessage({ error: e.message });
  } finally {
    image.close();
  }
};
