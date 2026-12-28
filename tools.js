import { spoken, spokenSplit } from "./assistant.js";
import { check, cents, kinds, validDate } from "./ledger.js";
export function calculate(raw) {
  const expr = raw
    .trim()
    .replaceAll("−", "-")
    .replaceAll("＋", "+")
    .replace(/\s+/g, "");
  check(
    /^[+-]?\d+(?:\.\d{1,2})?(?:[+-]\d+(?:\.\d{1,2})?)*$/.test(expr),
    "请检查算式和小数位",
  );
  const n = expr.match(/[+-]?\d+(?:\.\d{1,2})?/g).reduce((s, v) => {
    const t = s + cents(v);
    check(Number.isSafeInteger(t), "金额过大");
    return t;
  }, 0);
  check(Math.abs(n) < 1e14, "金额过大");
  return n;
}
export function parseLines(text, date, yesterday) {
  if (text.includes("其中")) {
    const blocks = text.split(/(?:，|,)?另外/);
    const split = spokenSplit(blocks[0], date);
    if (split)
      return [
        split,
        ...blocks.slice(1).flatMap((x) => parseLines(x, date, yesterday)),
      ];
  }
  const lines = text
    .replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1")
    .split(/[，,。；;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return lines.map((line) => {
    const voice = spoken(line, date);
    const ds = line.match(/\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?/)?.[0];
    const d = ds
      ? ds
          .match(/\d+/g)
          .map((n) => n.padStart(2, "0"))
          .join("-")
      : voice.date;
    const clean = voice.clean
      .replace(ds || "", "")
      .replace(/\d{1,2}:\d{2}(:\d{2})?/g, "");
    const nums = [...clean.matchAll(/\d+(?:\.\d+)?/g)];
    const method =
      clean.match(/微信|支付宝|现金|银行转账|银行卡|其他/)?.[0] || "未标注";
    const uncertain =
      /退|负|[-−－]|冲正|[?]|角|毛|[零一二两三四五六七八九]分|转账(?!收)/.test(
        clean.replace("银行转账", ""),
      );
    const type = /暂收|押金|保证金/.test(clean)
      ? "deposit"
      : /花了?|支出|付款|采购|转出|买|支付(?!宝)|消费|扣款/.test(clean)
        ? "expense"
        : /收|入账|到账/.test(clean)
          ? "income"
          : "";
    const refund = type === "deposit" && /退/.test(clean);
    const item = clean
      .replace(method, "")
      .replace(/[\d.¥￥元块钱\s:：]/g, "")
      .replace(
        /今天|昨天|刚刚|收到|收了|收取|收入|支出|花了|付款|支付|买了?|一共|合计|金额|收/g,
        "",
      )
      .trim();
    return {
      line,
      type: uncertain ? "" : type,
      item: item || "其他",
      date: validDate(d) ? d : "",
      method,
      amount: nums.length === 1 && !uncertain ? nums[0][0] : "",
      refund,
      unclear:
        uncertain ||
        !type ||
        method === "未标注" ||
        nums.length !== 1 ||
        !item ||
        !validDate(d) ||
        /退/.test(line) ||
        !/收|支出|花|买|付款|消费|暂收|采购/.test(clean),
    };
  });
}
export function duplicate(rows, entry) {
  return rows.some(
    (r) =>
      r.id !== entry.id &&
      r.date === entry.date &&
      entry.fen === r.fen &&
      r.type === entry.type &&
      r.method === entry.method &&
      r.item === entry.item &&
      !r.deleted,
  );
}
export function due(plans, rows, date) {
  const max = new Date(+date.slice(0, 4), +date.slice(5, 7), 0).getDate();
  return plans.filter(
    (p) =>
      p.day &&
      Math.min(p.day, max) <= +date.slice(8) &&
      !rows.some((r) => r.plan === p.id && r.date.startsWith(date.slice(0, 7))),
  );
}
export function reconcile(rs) {
  const sums = new Map();
  for (const r of rs)
    for (const p of r.split.length ? r.split : [r])
      sums.set(
        p.method,
        (sums.get(p.method) || 0) + (r.type === "expense" ? -1 : 1) * p.fen,
      );
  return [...sums];
}
export function indexRows(rs) {
  const months = new Map(),
    days = new Map(),
    popular = new Map();
  for (const r of rs) {
    for (const [map, k] of [
      [months, r.date.slice(0, 7)],
      [days, r.date],
    ]) {
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(r);
    }
    if (r.fen < 0) continue;
    const k = r.type + r.item;
    if (!popular.has(k))
      popular.set(k, {
        item: r.item,
        type: r.type,
        n: 0,
        sample: r,
        method: r.split.length ? "" : r.method,
      });
    popular.get(k).n++;
  }
  return {
    months,
    days,
    popular: [...popular.values()].sort((a, b) => b.n - a.n),
  };
}
async function legacyScan(file, progress, signal) {
  check(file && file.size < 24000000, "请选择 24 MB 以内的票据图片");
  const img = new Image(),
    url = URL.createObjectURL(file);
  let worker;
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas"),
      scale = Math.min(2, 2000 / Math.max(img.width, img.height));
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const T = (await import("./lib/tesseract.esm.min.js")).default,
      lib = new URL("./lib/", import.meta.url).href;
    worker = await T.createWorker("chi_sim", 1, {
      workerPath: lib + "worker.min.js",
      corePath: lib + "core.js",
      langPath: lib.slice(0, -1),
      cacheMethod: "none",
      workerBlobURL: false,
      logger: (m) => {
        if (m.status === "recognizing text")
          progress(Math.round(m.progress * 100));
      },
    });
    signal?.throwIfAborted();
    const { data } = await worker.recognize(canvas);
    return data.text.trim().replace(/([\u4e00-\u9fff]) +/g, "$1");
  } finally {
    URL.revokeObjectURL(url);
    await worker?.terminate();
  }
}
export async function excel(rows, table) {
  const { zipSync, strToU8 } = await import("./lib/zip.js");
  const xml = (s) =>
    String(s)
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const data = table || [
    [
      "日期",
      "时间",
      "类型",
      "事项",
      "金额（元）",
      "收付方式",
      "拆分",
      "备注",
      "记录号",
      "关联押金",
    ],
    ...rows.map((r) => [
      r.date,
      r.time,
      kinds[r.type],
      r.item,
      r.fen / 100,
      r.method,
      r.split.map((p) => p.method + " " + (p.fen / 100).toFixed(2)).join(" / "),
      r.note,
      r.id,
      r.parent,
    ]),
  ];
  const base = "http://schemas.openxmlformats.org/",
    rel = base + "officeDocument/2006/relationships",
    sheet = base + "spreadsheetml/2006/main";
  const files = {};
  function put(k, v) {
    files[k] = strToU8('<?xml version="1.0" encoding="UTF-8"?>' + v);
  }
  function link(k, t, path) {
    put(
      k,
      '<Relationships xmlns="' +
        base +
        'package/2006/relationships"><Relationship Id="rId1" Type="' +
        rel +
        "/" +
        t +
        '" Target="' +
        path +
        '"/></Relationships>',
    );
  }
  link("_rels/.rels", "officeDocument", "xl/workbook.xml");
  link("xl/_rels/workbook.xml.rels", "worksheet", "worksheets/sheet1.xml");
  put(
    "[Content_Types].xml",
    '<Types xmlns="' +
      base +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  );
  put(
    "xl/workbook.xml",
    '<workbook xmlns="' +
      sheet +
      '" xmlns:r="' +
      rel +
      '"><sheets><sheet name="小妍账本" sheetId="1" r:id="rId1"/></sheets></workbook>',
  );
  put(
    "xl/worksheets/sheet1.xml",
    '<worksheet xmlns="' +
      sheet +
      '"><cols><col min="1" max="10" width="22" customWidth="1"/></cols><sheetData>' +
      data
        .map(
          (row) =>
            "<row>" +
            row
              .map((v) =>
                typeof v === "number"
                  ? "<c><v>" + v + "</v></c>"
                  : '<c t="inlineStr"><is><t xml:space="preserve">' +
                    xml(v) +
                    "</t></is></c>",
              )
              .join("") +
            "</row>",
        )
        .join("") +
      "</sheetData></worksheet>",
  );
  return new Blob([zipSync(files)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export async function recognize(
  file,
  progress = () => {},
  rotate = null,
  signal,
  original = false,
) {
  check(file && file.size < 24000000, "请选择 24 MB 以内的票据图片");
  const img = new Image(),
    url = URL.createObjectURL(file);
  let worker, timer, bitmap, abort;
  try {
    img.src = url;
    await img.decode();
    signal?.throwIfAborted();
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 3000 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    bitmap = await createImageBitmap(canvas);
    canvas.width = canvas.height = 1;
    signal?.throwIfAborted();
    worker = new Worker(new URL("./ocr-worker.js", import.meta.url));
    return await new Promise((resolve, reject) => {
      abort = () => reject(signal.reason);
      signal?.addEventListener("abort", abort, { once: true });
      timer = setTimeout(() => reject(Error("timeout")), 60000);
      worker.onerror = () => reject(Error("worker"));
      worker.onmessage = ({ data }) => {
        if (data.error) return reject(Error(data.error));
        if (data.progress != null) return progress(data.progress);
        resolve({
          text: data.lines
            .map((row) => row.map((box) => box.text).join(" "))
            .join("\n"),
          lines: data.lines,
          width: data.width,
          height: data.height,
          adjusted: data.adjusted,
          rotation: data.rotation,
          engine: "PP-OCRv4",
          quality: data.quality,
        });
      };
      worker.postMessage({ image: bitmap, rotate, original }, [bitmap]);
    });
  } catch (e) {
    signal?.throwIfAborted();
    if (rotate || e.message === "dense" || e.message === "timeout") throw e;
  } finally {
    clearTimeout(timer);
    worker?.terminate();
    bitmap?.close();
    if (abort) signal?.removeEventListener("abort", abort);
    URL.revokeObjectURL(url);
  }
  return {
    text: await legacyScan(file, progress, signal),
    rotation: 0,
    engine: "Tesseract",
  };
}
export async function scan(file, progress) {
  return (await recognize(file, progress)).text;
}
