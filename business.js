// Currency is always stored in integer cents. Pending obligations have no cash effect.
import { check, validDate, cents, validate } from "./ledger.js";
import { checkedHandover } from "./handover18.js";
import { billProgressLimit } from "./version.js";
export function verifyOps(ops) {
  if (ops === undefined) return [];
  check(Array.isArray(ops) && ops.length <= 20000, "业务档案数量异常");
  const seen = new Set();
  for (const o of ops) {
    check(
      o &&
        typeof o.id === "string" &&
        /^[a-f0-9-]{36}$/.test(o.id) &&
        !seen.has(o.id) &&
        [
          "快捷",
          "应收",
          "应付",
          "垫付",
          "班次",
          "交班",
          "预算",
          "对账",
          "报表",
          "设置",
          "周期",
        ].includes(o.kind) &&
        validDate(o.date) &&
        typeof o.name === "string" &&
        o.name.length <= 150 &&
        Number.isSafeInteger(o.fen) &&
        o.fen >= 0 &&
        o.fen < 1e14 &&
        Object.values(o).every(
          (v) =>
            (typeof v === "string" &&
              v.length <=
                (o.kind === "对账" && v === o.snapshot ? 120000 : 4096)) ||
            Number.isSafeInteger(v),
        ),
      "业务档案格式有误",
    );
    if (o.kind === "对账")
      check(
        ["matches", "missing", "skipped", "ambiguous"].every(
          (k) => Number.isSafeInteger(o[k]) && o[k] >= 0,
        ),
      );
    if (o.handoff !== undefined) {
      check(o.kind === "交班" && typeof o.handoff === "string");
      checkedHandover(o.handoff);
    }
    if (o.snapshot !== undefined) {
      check(o.kind === "对账" && typeof o.snapshot === "string");
      const data = JSON.parse(o.snapshot);
      check(
        Array.isArray(data) &&
          data.length <= billProgressLimit &&
          data.every(
            (x) =>
              x &&
              typeof x.item === "string" &&
              typeof x.amount === "string" &&
              typeof x.method === "string" &&
              validDate(x.date) &&
              ["expense", "income"].includes(x.type) &&
              Array.isArray(x.candidates) &&
              x.candidates.every((id) => typeof id === "string"),
          ),
        "对账快照损坏",
      );
    }
    if (["快捷", "周期"].includes(o.kind))
      check(
        o.fen > 0 &&
          typeof o.method === "string" &&
          o.method.trim() &&
          o.method.length <= 100,
      );
    if (o.kind === "周期")
      check(["每周", "每月", "每季度", "每年"].includes(o.freq));
    if (["班次", "交班"].includes(o.kind)) {
      const valid = (t) =>
        typeof t === "string" &&
        validDate(t.slice(0, 10)) &&
        /^T([01]\d|2[0-3]):[0-5]\d$/.test(t.slice(10));
      check(
        valid(o.start) &&
          (o.kind === "班次" ||
            (valid(o.end) &&
              o.end > o.start &&
              Number.isSafeInteger(o.expected))),
        "班次时间无效",
      );
    }
    seen.add(o.id);
  }
  return ops;
}
export function checkLinks(rows, ops) {
  const byId = new Map(ops.map((x) => [x.id, x]));
  const cycles = new Set();
  for (const r of rows)
    if (!r.deleted && r.cycle) {
      check(!cycles.has(r.cycle), "本期已收，请先核对原账");
      cycles.add(r.cycle);
    }
  const paid = new Map(),
    limits = new Map(ops.map((o) => [o.id, o.fen]));
  for (const r of rows)
    if (!r.deleted && r.obligation) {
      const related = byId.get(r.obligation);
      check(
        related &&
          ["应收", "应付", "垫付"].includes(related.kind) &&
          r.type === (related.kind === "应付" ? "expense" : "income"),
        "关联收付方向不正确",
      );
      const n = (paid.get(r.obligation) || 0) + r.fen;
      check(n <= limits.get(r.obligation), "关联款项已超额或来源不存在");
      paid.set(r.obligation, n);
    }
}
export function available(o, rows) {
  return (
    o.fen - rows.reduce((n, r) => n + (r.obligation === o.id ? r.fen : 0), 0)
  );
}
export function makeRow(date, type, item, fen, method, extra = {}) {
  return {
    id: crypto.randomUUID(),
    date,
    time: new Date().toTimeString().slice(0, 5),
    stamp: Date.now(),
    type,
    item: item.trim(),
    fen,
    method: method.trim(),
    split: [],
    parent: "",
    note: "",
    deleted: false,
    ...extra,
  };
}
export function combination(text, date, method) {
  const group = crypto.randomUUID();
  const rows = text
    .trim()
    .split(/\n/)
    .map((line) => {
      const [kind, item, n, ...other] = line.trim().split(/\s+/);
      const type = new Map([
        ["收入", "income"],
        ["支出", "expense"],
        ["押金", "deposit"],
      ]).get(kind);
      check(
        type && item && n && !other.length && cents(n) > 0,
        "每行填写 类型 事项 金额",
      );
      return makeRow(date, type, item, cents(n), method, { group });
    });
  check(rows.length <= 50, "一次最多 50 笔");
  return validate(rows);
}
export function within(rows, from, to) {
  return rows.filter((r) => {
    const t = r.date + "T" + (r.time || "00:00");
    return t >= from && t < to;
  });
}
export function changeReason(before, after, closes) {
  if (!Object.keys(closes).length) return false;
  const old = new Map(before.map((r) => [r.id, r]));
  return after.some((r) => {
    const prev = old.get(r.id);
    return (
      prev &&
      prev !== r &&
      (closes[prev.date] || closes[r.date]) &&
      ["date", "type", "fen", "method", "deleted"].some((k) => prev[k] !== r[k])
    );
  });
}
export function period(o, date) {
  if (date < o.date) return "";
  const months =
    (+date.slice(0, 4) - +o.date.slice(0, 4)) * 12 +
    Number(date.slice(5, 7)) -
    Number(o.date.slice(5, 7));
  if (o.freq === "每周")
    return String(
      Math.floor((Date.parse(date) - Date.parse(o.date)) / 604800000),
    );
  const step = o.freq === "每季度" ? 3 : o.freq === "每年" ? 12 : 1;
  const d = new Date(o.date + "T00:00:00Z");
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + Math.floor(months / step) * step + 1);
  d.setUTCDate(0);
  d.setUTCDate(Math.min(d.getUTCDate(), Number(o.date.slice(8))));
  return d.toISOString().slice(0, 10) <= date
    ? d.toISOString().slice(0, 10)
    : "";
}
