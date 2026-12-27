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
  // Draw an invisible, position-matched Unicode layer over the offline raster.
  const textPages = [],
    glyphs = new Map();
  const hex = (n) => n.toString(16).padStart(4, "0");
  const utf16 = (s) =>
    s
      .split("")
      .map((ch) => hex(ch.charCodeAt(0)))
      .join("");

  function label(text, x, y, size = 23, color = "#413132", max = 1100) {
    ctx.fillStyle = color;
    ctx.font = size + "px sans-serif";
    ctx.fillText(text, x, y, max);
    const chars = Array.from(String(text));
    if (!chars.length) return;
    const encoded = chars
      .map((ch) => {
        if (!glyphs.has(ch)) glyphs.set(ch, glyphs.size + 1);
        check(glyphs.size < 65535, "报表字符过多，请缩短日期范围");
        return hex(glyphs.get(ch));
      })
      .join("");
    const scale =
      (Math.min(max, ctx.measureText(text).width) * 100) /
      (size * chars.length);
    textPages
      .at(-1)
      .push(
        "BT /Search " +
          ((size * 842) / 1754).toFixed(3) +
          " Tf 3 Tr " +
          scale.toFixed(3) +
          " Tz " +
          ((x * 595) / 1240).toFixed(2) +
          " " +
          (842 - (y * 842) / 1754).toFixed(2) +
          " Td <" +
          encoded +
          "> Tj ET",
      );
  }
  function start() {
    textPages.push([]);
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
  const font = 3 + pages.length * 3;
  const map = [
    "/CIDInit /ProcSet findresource begin",
    "12 dict begin",
    "begincmap",
    "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
    "/CMapName /XYUnicode def",
    "/CMapType 2 def",
    "1 begincodespacerange",
    "<0000> <ffff>",
    "endcodespacerange",
  ];
  const mappings = Array.from(
    glyphs,
    ([c, id]) => "<" + hex(id) + "> <" + utf16(c) + ">",
  );
  for (let i = 0; i < mappings.length; i += 100) {
    const group = mappings.slice(i, i + 100);
    map.push(group.length + " beginbfchar", ...group, "endbfchar");
  }
  map.push(
    "endcmap",
    "CMapName currentdict /CMap defineresource pop",
    "end",
    "end",
  );
  const cmap = map.join("\n");
  obj(
    font,
    "<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /Identity-H /DescendantFonts [" +
      (font + 1) +
      " 0 R] /ToUnicode " +
      (font + 2) +
      " 0 R >>",
  );
  obj(
    font + 1,
    "<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /DW 1000 /FontDescriptor " +
      (font + 3) +
      " 0 R >>",
  );
  obj(font + 2, "<< /Length " + cmap.length + " >>", cmap);
  obj(
    font + 3,
    "<< /Type /FontDescriptor /FontName /STSong-Light /Flags 4 /FontBBox [0 -200 1000 880] /Ascent 880 /Descent -200 /CapHeight 710 /StemV 80 /ItalicAngle 0 >>",
  );
  pages.forEach((img, i) => {
    const id = 3 + 3 * i,
      op = "q 595 0 0 842 0 0 cm /Pic Do Q\n" + textPages[i].join("\n");
    obj(
      id,
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /Search " +
        font +
        " 0 R >> /XObject << /Pic " +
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
