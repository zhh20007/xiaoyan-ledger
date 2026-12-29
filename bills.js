import { check, cents, validDate } from "./ledger.js";
import { billProgressLimit } from "./version.js";
function csv(text) {
  const rows = [];
  let quoted = false,
    row = [],
    s = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!quoted && (ch === "," || ch === "\n"))
      check(rows.length < 10100 && row.length < 256, "账单过大，请分批导入");
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') {
        s += ch;
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (ch === "," || ch === "\n")) {
      row.push(s.trim());
      s = "";
      if (ch === "\n") {
        rows.push(row);
        row = [];
      }
    } else s += ch;
  }
  check(!quoted, "CSV 引号不完整");
  if (row.length || s.trim()) rows.push([...row, s.trim()]);
  return rows;
}
async function workbook(bytes) {
  const { unzipSync } = await import("./lib/zip.js");
  let total = 0;
  const xml = unzipSync(bytes, {
    filter(f) {
      if (!/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(f.name))
        return false;
      total += Math.max(f.size, f.originalSize);
      check(total < 16 * 1024 * 1024, "表格展开后过大，请缩短账单日期范围");
      return true;
    },
  });
  function parse(data) {
    check(data, "没有找到第一个工作表");
    const s = new TextDecoder().decode(data);
    check(!/<!DOCTYPE/i.test(s));
    const doc = new DOMParser().parseFromString(s, "application/xml");
    check(!doc.querySelector("parsererror"), "表格内容无法解析");
    return doc;
  }
  const dict = xml["xl/sharedStrings.xml"];
  const strings = dict
    ? [...parse(dict).querySelectorAll("si")].map((x) => x.textContent)
    : [];
  const sheet = parse(xml["xl/worksheets/sheet1.xml"]);
  return [...sheet.querySelectorAll("row")].map((row) => {
    let values = [];
    for (const cell of row.querySelectorAll("c")) {
      const ref = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
      const i = ref
        ? [...ref].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1
        : values.length;
      check(i < 256, "列数超出账单范围");
      const v = cell.querySelector("v,is")?.textContent || "";
      values[i] = (
        cell.getAttribute("t") === "s" ? strings[+v] || "" : v
      ).trim();
    }
    return values;
  });
}
export async function billFile(file, method, rows) {
  check(file && file.size <= 8 * 1024 * 1024, "请选择 8 MB 以内的 CSV 或 XLSX");
  const data = new Uint8Array(await file.arrayBuffer());
  if (data[0] === 80 && data[1] === 75)
    return matchBills(await workbook(data), method, rows);
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    text = new TextDecoder("gb18030").decode(data);
  }
  return matchBills(csv(text), method, rows);
}
export function recheckBills(entries, rows) {
  const groups = new Map();
  for (const [index, entry] of entries.entries()) {
    if (!groups.has(entry.method)) groups.set(entry.method, []);
    groups.get(entry.method).push({ entry, index });
  }
  const refreshed = [];
  const unmatched = [];
  for (const [method, group] of groups) {
    const table = [["交易时间", "收/支", "金额", "商品", "交易单号"]];
    for (const { entry } of group)
      table.push([
        entry.date + (entry.time ? " " + entry.time : ""),
        entry.type === "income" ? "收入" : "支出",
        entry.amount,
        entry.item,
        entry.reference || "",
      ]);
    const result = matchBills(
      table,
      method,
      rows.filter((row) => !row.deleted),
    );
    check(
      result.entries.length === group.length,
      "旧进度格式不完整，请重新导入原账单",
    );
    result.entries.forEach((entry, index) => {
      refreshed[group[index].index] = {
        ...entry,
        picked: !!group[index].entry.picked,
      };
    });
    unmatched.push(...result.unmatched);
  }
  return { entries: refreshed, skipped: [], unmatched };
}
export function billSnapshot(entries) {
  if (entries.length > billProgressLimit) return "";
  const snapshot = JSON.stringify(
    entries.map((entry) => ({
      date: entry.date,
      type: entry.type,
      method: entry.method,
      amount: entry.amount,
      item: entry.item,
      time: entry.time || "",
      reference: entry.reference || "",
      picked: !!entry.picked,
      candidates: [],
    })),
  );
  return snapshot.length <= 120000 ? snapshot : "";
}
// Allocate individual channel payments after parsing the entire file. A
// weak early line must not consume a later line's reference or time match.
function assignPayments(payments, entries) {
  const slots = payments.map((row) => ({ row }));
  const byRef = new Map(),
    byTime = new Map(),
    byItem = new Map();
  function index(map, key, slot) {
    if (!key) return;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(slot);
  }
  for (const slot of slots) {
    index(byRef, slot.row.reference, slot);
    index(byTime, slot.row.time?.slice(0, 5), slot);
    index(byItem, slot.row.item, slot);
  }
  const itemGroups = new Map();
  function narrow(pool, item) {
    if (pool.length === 1) return pool;
    if (!itemGroups.has(pool)) {
      const map = new Map();
      for (const slot of pool) index(map, slot.row.item, slot);
      itemGroups.set(pool, map);
    }
    return itemGroups.get(pool).get(item) || pool;
  }
  const pending = entries.map((entry) => {
    const exact = byRef.get(entry.reference);
    const minute = byTime.get(entry.time);
    const same = byItem.get(entry.item);
    const base = exact || minute;
    const pool = base ? narrow(base, entry.item) : same || slots;
    const rank = exact ? 3 : minute ? 2 : same ? 1 : 0;
    return {
      entry,
      rank,
      pool,
      priority: rank * 2 + Number(pool !== base && !!base),
    };
  });
  pending.sort((a, b) => b.priority - a.priority);
  // Each bucket advances past consumed payments. Keep all matching slots
  // internally even when the UI displays only the first five candidates.
  const cursors = new Map();
  let left = slots.length;
  for (const { entry, rank, pool } of pending) {
    let start = cursors.get(pool) || 0;
    while (start < pool.length && pool[start].owner) start++;
    cursors.set(pool, start);
    const available = [];
    for (let i = start; i < pool.length && available.length < 5; i++) {
      const slot = pool[i];
      if (!slot.owner) available.push(slot);
    }
    if (!available.length) {
      entry.ambiguous = true;
      entry.evidence = "候选已被其他明细占用，请核对重复或漏记";
      if (pool.length === 1 && pool[0].rank === rank)
        pool[0].owner.ambiguous = true;
      continue;
    }
    const chosen = available[0];
    chosen.owner = entry;
    chosen.rank = rank;
    left--;
    entry.matched = true;
    entry.candidates = available.map((s) => s.row.id);
    entry.ambiguous = available.length > 1;
    entry.evidence =
      (rank === 3 ? "编号相同" : rank === 2 ? "同一分钟" : "日期和金额相同") +
      (chosen.row.item === entry.item ? " · 事项相同" : "");
  }
  return left;
}
export function matchBills(table, method, rows) {
  const start = table.findIndex(
    (row) =>
      row.some((c) => /^(交易时间|交易日期|创建时间)$/.test(c)) &&
      row.some((c) => /^金额/.test(c)) &&
      row.some((c) => /^(收\/支|收支|收支类型)$/.test(c)),
  );
  check(
    start >= 0,
    "未找到交易时间、收/支和金额列，请选择解压后的微信或支付宝明细",
  );
  const h = table[start];
  const days = new Map(),
    candidates = new Map(),
    groups = new Map(),
    key = (date, type, fen) => [date, type, fen].join("|");
  for (const r of rows) {
    if (r.deleted) continue;
    for (const p of r.split.length ? r.split : [r])
      if (p.method === method) {
        const k = key(
          r.date,
          r.type === "expense" || p.fen < 0 ? "expense" : "income",
          Math.abs(p.fen),
        );
        const dayKey = k.slice(0, k.lastIndexOf("|"));
        if (!days.has(dayKey)) days.set(dayKey, []);
        days.get(dayKey).push([Math.abs(p.fen), r.id]);
        if (!candidates.has(k)) candidates.set(k, []);
        candidates.get(k).push(r);
      }
  }
  const entries = [],
    skipped = [];
  for (const [i, row] of table.slice(start + 1).entries()) {
    if (!row.some(Boolean)) continue;
    const get = (re) => row[h.findIndex((x) => re.test(x))] || "";
    const raw = get(/^(交易时间|交易日期|创建时间)$/);
    const status = get(/^(交易状态|当前状态|状态)$/);
    const direction = get(/^(收\/支|收支|收支类型)$/);
    const item =
      get(/^(商品|商品说明|商品名称)$/) || get(/^交易(类型|分类)$/) || "其他";
    const reason = (msg) =>
      skipped.push("第 " + (i + start + 2) + " 行 · " + msg);
    if (
      !["收入", "支出"].includes(direction) ||
      /退|关闭|失败|撤销|待|处理中|未付款|取消|未支付|未完成/.test(status) ||
      /退款|退还|退回|退费/.test(item) ||
      /退/.test(get(/^交易(类型|分类)$/))
    ) {
      reason("退款、非收支或未完成，请另核对");
      continue;
    }
    let value = raw;
    if (/^\d{5}(\.\d+)?$/.test(raw))
      value = new Date(Math.round((+raw - 25569) * 86400) * 1000).toISOString();
    const parts = value.match(
      /^(\d{4})[/-](\d\d?)[/-](\d\d?)(?:[T ](\d\d?:\d\d)(?::[0-5]\d(?:\.\d+)?)?Z?)?$/,
    );
    const date = parts
      ?.slice(1, 4)
      .map((n) => n.padStart(2, "0"))
      .join("-");
    let fen;
    try {
      const rawMoney = get(/^金额/)
        .replace(/^[¥￥]\s*/, "")
        .replace(/\s*元$/, "");
      if (/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(rawMoney))
        fen = cents(rawMoney.replaceAll(",", ""));
    } catch {}
    if (
      !validDate(date) ||
      !(fen > 0) ||
      fen >= 1e14 ||
      (parts[4] && !/^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(parts[4]))
    ) {
      reason("日期或金额无效");
      continue;
    }
    const type = direction === "收入" ? "income" : "expense",
      k = key(date, type, fen),
      reference = get(/^(交易单号|交易订单号|商户单号|交易号)$/)
        .trim()
        .slice(0, 100);
    entries.push({
      reference,
      evidence: "",
      candidates: [],
      ambiguous: false,
      date,
      type,
      method,
      amount: (fen / 100).toFixed(2),
      time: parts[4]?.padStart(5, "0") || "",
      item,
      matched: false,
      line:
        method +
        " · " +
        date +
        " " +
        direction +
        " " +
        (fen / 100).toFixed(2) +
        " 元",
    });
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(entries.at(-1));
  }
  const unmatched = [];
  for (const [k, list] of candidates) {
    const group = groups.get(k);
    const left = group ? assignPayments(list, group) : list.length;
    if (left) unmatched.push([...k.split("|"), left]);
  }
  // A pair is only a lead. Never consume a pair as a confirmed match.
  let remainingChecks = 200000;
  for (const e of entries) {
    if (e.matched || e.ambiguous || remainingChecks <= 0) continue;
    const wanted = cents(e.amount),
      seen = new Map();
    for (const [n, id] of days.get(e.date + "|" + e.type) || []) {
      if (--remainingChecks < 0) break;
      const prior = seen.get(wanted - n);
      if (prior && prior !== id) {
        e.candidates = [prior, id];
        e.ambiguous = true;
        e.evidence = "两笔合计相符，待确认";
        break;
      }
      seen.set(n, id);
    }
  }
  check(entries.length + skipped.length <= 10000, "账单过长，请按月分批导入");
  return {
    entries,
    skipped,
    unmatched,
  };
}
