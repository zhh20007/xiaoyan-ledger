// A4 pages use the device's own Chinese fonts, including when offline.
import { check } from "./ledger.js";
export const display = (v) =>
  typeof v === "number" ? v.toFixed(2) : String(v);
export async function pdf(title, subtitle, table) {
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext("2d"),
    pages = [],
    width = 1100 / table[0].length;
  let y;
  function label(text, x, y, size = 23, color = "#413132", max = 1100) {
    ctx.fillStyle = color;
    ctx.font = size + "px sans-serif";
    ctx.fillText(text, x, y, max);
  }
  function start() {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 1240, 1754);
    label("小妍账本     /     工作报表", 70, 98, 23, "#a55157");
    label(title, 70, 178, 46);
    label(subtitle, 70, 236, 24);
    ctx.fillStyle = "#fae9e6";
    ctx.fillRect(70, 280, 1100, 62);
    table[0].forEach((s, i) =>
      label(s, 80 + i * width, 320, 21, "#413132", width - 14),
    );
    y = 346;
  }
  async function end() {
    check(pages.length < 150, "报表超过 150 页，请缩短日期范围");
    label(
      "金额单位为元    ·    第 " + (pages.length + 1) + " 页",
      70,
      1684,
      20,
      "#825858",
    );
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.91),
    );
    check(blob, "设备空间不足，未生成 PDF");
    pages.push(blob);
  }
  start();
  if (table.length === 1) label("本期暂无记录", 80, 410);
  for (const row of table.slice(1)) {
    ctx.font = "22px sans-serif";
    const cells = row.map((v) => {
      const lines = [""];
      for (const c of display(v)) {
        if (ctx.measureText(lines.at(-1) + c).width > width - 20 || c === "\n")
          lines.push("");
        if (c !== "\n") lines[lines.length - 1] += c;
        check(lines.length <= 40, "单项文字过长，请隐藏事项后导出");
      }
      return lines;
    });
    const height = Math.max(...cells.map((c) => c.length)) * 31 + 24;
    if (y + height > 1610) {
      await end();
      start();
    }
    cells.forEach((lines, i) =>
      lines.forEach((s, j) => label(s, 80 + i * width, y + 35 + j * 31, 22)),
    );
    y += height;
    ctx.fillStyle = "#eadeda";
    ctx.fillRect(70, y, 1100, 1);
  }
  await end();
  canvas.width = 1;
  const parts = [],
    offsets = [0];
  let pos = 0;
  function add(v) {
    parts.push(v);
    pos += typeof v === "string" ? v.length : v.size;
  }
  function obj(id, body, stream) {
    offsets[id] = pos;
    add(id + " 0 obj\n" + body + "\n");
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
  }
  add("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(
    2,
    "<< /Type /Pages /Count " +
      pages.length +
      " /Kids [" +
      pages.map((_, i) => 3 + i * 3 + " 0 R").join(" ") +
      "] >>",
  );
  pages.forEach((img, i) => {
    const id = 3 + 3 * i,
      op = "q 595 0 0 842 0 0 cm /Pic Do Q";
    obj(
      id,
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Pic " +
        (id + 1) +
        " 0 R >> >> /Contents " +
        (id + 2) +
        " 0 R >>",
    );
    obj(
      id + 1,
      "<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
        img.size +
        " >>",
      img,
    );
    obj(id + 2, "<< /Length " + op.length + " >>", op);
  });
  const xref = pos;
  add("xref\n0 " + offsets.length + "\n0000000000 65535 f \n");
  offsets
    .slice(1)
    .forEach((n) => add(String(n).padStart(10, "0") + " 00000 n \n"));
  add(
    "trailer\n<< /Size " +
      offsets.length +
      " /Root 1 0 R >>\nstartxref\n" +
      xref +
      "\n%%EOF",
  );
  return new Blob(parts, { type: "application/pdf" });
}
