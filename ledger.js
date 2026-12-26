export const kinds = { income: "收入", expense: "支出", deposit: "暂收" };
export function check(ok, msg = "备份内容不完整，请检查原文件") {
  if (!ok) throw Error(msg);
}
export function cents(s) {
  check(/^[+-]?\d{1,12}(\.\d{1,2})?$/.test(s), "请输入金额，最多两位小数");
  let [whole, f = ""] = String(s).replace(/^[+-]/, "").split(".");
  return (
    (String(s).startsWith("-") ? -1 : 1) *
    (Number(whole) * 100 + Number(f.padEnd(2, "0")))
  );
}
export function validDate(s) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().startsWith(s)
  );
}
export function totals(rows) {
  let t = { income: 0, expense: 0, deposit: 0 };
  for (const r of rows) {
    t[r.type] += r.fen;
    check(Number.isSafeInteger(t[r.type]), "合计超出范围");
  }
  t.net = t.income - t.expense;
  return t;
}
function string(s) {
  check(typeof s === "string" && s.trim().length > 0);
  return s;
}
export function validate(rows) {
  check(Array.isArray(rows));
  const ids = new Map(),
    used = new Map();
  let volume = 0;
  for (const r of rows) {
    check(!ids.has(string(r.id)), "存在重复记录编号");
    ids.set(r.id, r);
    check(
      Object.hasOwn(kinds, r.type) &&
        validDate(r.date) &&
        typeof r.time === "string" &&
        typeof r.note === "string" &&
        typeof r.parent === "string" &&
        typeof r.deleted === "boolean",
    );
    string(r.item);
    string(r.method);
    check(
      Number.isSafeInteger(r.fen) &&
        r.fen !== 0 &&
        Math.abs(r.fen) < 1e14 &&
        (r.fen > 0 || r.type === "deposit"),
      "请核对金额和收支方向",
    );
    volume += Math.abs(r.fen);
    check(Number.isSafeInteger(volume), "累计金额超出安全范围");
    check(Array.isArray(r.split));
    if (r.split.length)
      check(
        r.split.every(
          (p) =>
            string(p.method) &&
            Number.isSafeInteger(p.fen) &&
            Math.sign(p.fen) === Math.sign(r.fen),
        ) && r.split.reduce((n, p) => n + p.fen, 0) === r.fen,
        "拆分金额与总额不一致",
      );
    if (r.parent) {
      check(r.fen < 0);
      if (!r.deleted) used.set(r.parent, (used.get(r.parent) || 0) - r.fen);
    }
  }
  for (const r of rows)
    if (r.parent && !r.deleted)
      check(ids.get(r.parent)?.date <= r.date, "退款日期不能早于收押金的日期");
  for (const [id, n] of used) {
    const p = ids.get(id);
    check(
      p && !p.deleted && p.type === "deposit" && p.fen >= n,
      "请核对押金和已退款金额，先处理关联退款",
    );
  }
  totals(rows.filter((r) => !r.deleted));
  return rows;
}
function old(r, deleted) {
  check(typeof r.id === "number" || typeof r.id === "string");
  return {
    id: "old-" + (deleted ? "trash" : "records") + "-" + r.id,
    date: r.date,
    time: r.time ?? "",
    item: r.item,
    type: r.type,
    method: r.method || "未标注",
    fen: cents(r.amount),
    note: r.note ?? "",
    parent: "",
    deleted,
    stamp: r.createdAt || 0,
    split: (r.splits ?? []).map((p) => ({
      method: p.method,
      fen: cents(p.amount),
    })),
  };
}
const utf = new TextEncoder();
const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function encode(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
async function derive(pass, salt, iterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    utf.encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function backup(records, pass) {
  check(pass.length >= 8, "密码至少 8 位，请妥善保管");
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await derive(pass, salt, 600000),
    utf.encode(JSON.stringify({ version: 11, records: validate(records) })),
  );
  return JSON.stringify({
    format: "XY11",
    salt: encode(salt),
    iv: encode(iv),
    data: encode(new Uint8Array(data)),
  });
}
export async function read(text, pass) {
  let o = JSON.parse(text.replace(/^\uFEFF/, ""));
  const legacy = o.__encrypted === true;
  if (legacy || ["XY10", "XY11"].includes(o.format)) {
    try {
      let key = await derive(
        pass,
        legacy ? utf.encode("xiaoyan-backup-salt-v1") : decode(o.salt),
        legacy ? 120000 : 600000,
      );
      let bytes = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: legacy ? new Uint8Array(o.iv) : decode(o.iv) },
        key,
        legacy ? new Uint8Array(o.data) : decode(o.data),
      );
      o = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      throw Error("密码不正确或备份损坏，原账未改动");
    }
  }
  check(
    [3, 10, 11].includes(o.version) && Array.isArray(o.records),
    "请选择小妍账本 9、10 或 11 的备份文件",
  );
  return validate(
    o.version === 3
      ? [
          ...o.records.map((r) => old(r, false)),
          ...(o.trash ?? []).map((r) => old(r, true)),
        ]
      : o.records,
  );
}
let db;
export async function openLedger() {
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("xiaoyan-ledger", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("book");
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () =>
      reject(Error("无法打开账本，请关闭其他页面再试"));
  });
  return load();
}
export function load(key = "current") {
  return new Promise((resolve, reject) => {
    const req = db.transaction("book").objectStore("book").get(key);
    req.onsuccess = () => resolve(req.result ?? { records: [], revision: 0 });
    req.onerror = () => reject(req.error);
  });
}
export function commit(next, snapshot = false) {
  validate(next.records);
  return new Promise((resolve, reject) => {
    const tx = db.transaction("book", "readwrite"),
      s = tx.objectStore("book"),
      req = s.get("current");
    tx.onabort = () => reject(Error("保存失败，请检查设备空间并重试"));
    req.onsuccess = () => {
      if ((req.result?.revision ?? 0) !== next.revision) {
        reject(Error("另一页面已更新账本，请重新打开后再试"));
        tx.abort();
        return;
      }
      if (snapshot && req.result) s.put(req.result, "previous");
      s.put({ ...next, revision: next.revision + 1 }, "current");
    };
    tx.oncomplete = () => resolve({ ...next, revision: next.revision + 1 });
  });
}
