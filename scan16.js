// Coordinates come from the exact (possibly rotated) canvas seen by the recognizer.
export function inspectLines(result, container, source, split) {
  container.replaceChildren();
  if (!result.lines?.length) return;
  const section = document.createElement("details"),
    summary = document.createElement("summary");
  summary.textContent = "定位原文 · 按行拆分长票";
  section.append(summary);
  const view = document.createElement("canvas");
  view.width = 600;
  view.height = 168;
  view.setAttribute("aria-label", "选中文字的图像区域");
  const img = new Image();
  img.src = source;
  const mark = async (boxes) => {
    await img.decode();
    const sx = img.width / result.width,
      sy = img.height / result.height;
    const x = Math.max(0, Math.min(...boxes.map((b) => b.x)) * sx - 8),
      y = Math.max(0, Math.min(...boxes.map((b) => b.y)) * sy - 6);
    const w = Math.max(...boxes.map((b) => b.x + b.w)) * sx - x + 8,
      h = Math.max(...boxes.map((b) => b.y + b.h)) * sy - y + 6;
    const scale = Math.min(600 / w, 168 / h);
    const c = view.getContext("2d");
    c.clearRect(0, 0, 600, 168);
    c.drawImage(img, x, y, w, h, 0, 0, w * scale, h * scale);
  };
  const tip = document.createElement("p");
  tip.textContent =
    "点文字查看放大图。勾选第二笔及以后每笔的首行，再拆分核对。";
  section.append(tip, view);
  const picks = [];
  result.lines.forEach((boxes, i) => {
    const div = document.createElement("div"),
      start = document.createElement("input"),
      b = document.createElement("button");
    div.className = "line16";
    start.type = "checkbox";
    start.setAttribute("aria-label", "第 " + (i + 1) + " 行开始新一笔");
    start.checked = start.disabled = !i;
    picks.push(start);
    b.type = "button";
    b.textContent = boxes.map((x) => x.text).join(" ");
    b.onclick = () =>
      mark(boxes).catch(() => (tip.textContent = "图片无法定位，请核对原图"));
    div.append(start, b);
    section.append(div);
  });
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "按勾选行拆分原始识别结果";
  button.className = "secondary";
  button.onclick = () => {
    const groups = [];
    for (const [i, text] of result.text.split("\n").entries()) {
      if (picks[i].checked) groups.push([]);
      groups.at(-1).push(text);
    }
    if (groups.length < 2 || groups.length > 12) {
      tip.textContent = "请标出 2 至 12 笔的开始行";
      return;
    }
    split(groups.map((lines) => lines.join("\n")));
  };
  section.append(button);
  container.append(section);
}
export async function fingerprint(photo) {
  const img = new Image();
  img.src = photo;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 17;
  c.height = 16;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, 17, 16);
  const pixels = ctx.getImageData(0, 0, 17, 16).data;
  let code = "";
  for (let i = 0; i < 272; i++)
    if (i % 17 !== 16)
      code += pixels[i * 4 + 1] > pixels[i * 4 + 5] ? "1" : "0";
  return code;
}
export function similar(a, b) {
  if (!a || !b || a.length !== 256 || b.length !== 256) return false;
  let diff = 0;
  for (let i = 0; i < 256; i++) if (a[i] !== b[i] && ++diff > 12) return false;
  return true;
}

// Only propose boundaries. A running balance or a receipt subtotal is not a transaction.
export function screenshotGroups(text) {
  const lines = text
    .normalize("NFKC")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const signed =
    /(?:^|[^\d])(?:¥\s*)?[+−-]\s*¥?\s*(?:\d{1,3}(?:,\d{3})+|\d{1,8})\.\d{2}\s*元?$/;
  const starts = [];
  for (const [i, line] of lines.entries()) {
    if (/余额|累计|合计|优惠|折扣|原价|找零|小计|手续费/.test(line)) continue;
    if (
      signed.test(line) ||
      /(?:收款成功|支付成功|付款成功|已到账|微信收款|实付金额|实收金额)\s*:?\s*¥?\s*\d/.test(
        line,
      )
    )
      starts.push(i);
  }
  if (starts.length < 2 || starts.length > 12) return [];
  // Amounts on separate lines belong to the preceding description.
  const alone = starts.every((i) => /^(?:¥\s*)?[+−-]/.test(lines[i]));
  const bounds = alone
    ? [0, ...starts.slice(0, -1).map((i) => i + 1)]
    : [0, ...starts.slice(1)];
  return bounds.map((i, j) => lines.slice(i, bounds[j + 1]).join("\n"));
}
