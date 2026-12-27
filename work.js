import { kinds, totals } from "./ledger.js";
import { reconcile } from "./tools.js";

export function deposits(rows, day) {
  const refunds = new Map(),
    unmatched = [];
  for (const r of rows)
    if (r.type === "deposit" && r.fen < 0) {
      if (!r.parent) unmatched.push(r);
      else refunds.set(r.parent, (refunds.get(r.parent) || 0) - r.fen);
    }
  const list = rows
    .filter((r) => r.type === "deposit" && r.fen > 0)
    .map((r) => {
      const returned = refunds.get(r.id) || 0;
      return {
        r,
        returned,
        left: r.fen - returned,
        days: Math.round((Date.parse(day) - Date.parse(r.date)) / 86400000),
      };
    })
    .sort((a, b) => b.days - a.days);
  return { list, unmatched };
}
export const balanced = (c) =>
  !!c && !c.stale && c.lines.every((l) => l.actual === l.expected);
export const state = (c) =>
  !c ? "未核对" : c.stale ? "待复核" : balanced(c) ? "已对平" : "有差额";
export function carry(closes, date, rows) {
  const prev = Object.keys(closes)
    .filter((d) => d < date)
    .sort()
    .at(-1);
  if (!prev || !balanced(closes[prev])) return null;
  const cash = closes[prev].lines.find((l) => l.method === "现金");
  if (
    !cash ||
    rows.some(
      (r) =>
        r.date > prev &&
        r.date < date &&
        (r.split.length ? r.split : [r]).some((p) => p.method === "现金"),
    )
  )
    return null;
  return { prev, fen: cash.actual };
}
export function invalidate(closes, old, records) {
  if (!Object.keys(closes).length) return closes;
  const map = new Map(old.map((r) => [r.id, r]));
  let first = "";
  function touch(r) {
    if (r && !r.deleted && (!first || r.date < first)) first = r.date;
  }
  for (const r of records) {
    const p = map.get(r.id);
    if (p !== r) {
      touch(p);
      touch(r);
    }
    map.delete(r.id);
  }
  map.forEach(touch);
  return first ? staleFrom(closes, first) : closes;
}
export function staleFrom(closes, first) {
  return Object.fromEntries(
    Object.entries(closes).map(([d, c]) => [
      d,
      d >= first ? { ...c, stale: true } : c,
    ]),
  );
}
export function warnings(rows) {
  const groups = new Map(),
    seen = new Set(),
    out = [];
  for (const r of rows) {
    const group = JSON.stringify([r.item, r.type, Math.sign(r.fen)]);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(r);
    const key = JSON.stringify([group, r.date, r.method, r.fen]);
    if (seen.has(key)) out.push([r, "疑似重复 · 同日同项同方式同额"]);
    seen.add(key);
  }
  for (const list of groups.values()) {
    if (list.length < 5) continue;
    const mid = list.map((r) => Math.abs(r.fen)).sort((a, b) => a - b)[
      Math.floor(list.length / 2)
    ];
    for (const r of list)
      if (Math.abs(r.fen) >= 5 * mid || Math.abs(r.fen) * 5 <= mid)
        out.push([r, "金额偏离同类中位数 " + (mid / 100).toFixed(2) + " 元"]);
  }
  return out;
}
export function compare(before, after) {
  const map = new Map(before.map((r) => [r.id, r])),
    diff = [];
  for (const r of after) {
    const old = map.get(r.id);
    if (!old) diff.push(["新增", null, r]);
    else if (JSON.stringify(old) !== JSON.stringify(r))
      diff.push([
        old.deleted !== r.deleted
          ? r.deleted
            ? "移入回收站"
            : "恢复"
          : "变更",
        old,
        r,
      ]);
    map.delete(r.id);
  }
  map.forEach((r) => diff.push(["移除", r, null]));
  return diff;
}
export function reportData(kind, rs, closes, day, privateMode = true) {
  const t = totals(rs),
    label = (r) => (privateMode ? kinds[r.type] : r.item);
  const custom = new Map();
  function channel(m) {
    if (
      !privateMode ||
      [
        "现金",
        "微信",
        "支付宝",
        "银行转账",
        "银行卡",
        "其他",
        "未标注",
      ].includes(m)
    )
      return m;
    if (!custom.has(m)) custom.set(m, "自定义渠道 " + (custom.size + 1));
    return custom.get(m);
  }
  const rows = [],
    cash = reconcile(rs);
  let header;
  if (kind === "月度收支汇总") {
    header = ["类别", "笔数", "金额（元）"];
    for (const [k, name] of Object.entries(kinds))
      rows.push([name, rs.filter((r) => r.type === k).length, t[k] / 100]);
    rows.push(
      ["收支结余", "", t.net / 100],
      ["含暂收净流入", "", (t.net + t.deposit) / 100],
    );
  } else if (kind === "每日收支交接") {
    header = ["日期", "收入", "支出", "暂收净额", "结余", "核对"];
    const days = new Map();
    for (const r of rs) {
      if (!days.has(r.date)) days.set(r.date, []);
      days.get(r.date).push(r);
    }
    for (const d of [
      ...new Set([...days.keys(), ...Object.keys(closes)]),
    ].sort()) {
      const s = totals(days.get(d) || []);
      rows.push([
        d,
        s.income / 100,
        s.expense / 100,
        s.deposit / 100,
        s.net / 100,
        state(closes[d]),
      ]);
      if (closes[d])
        rows.push(["渠道", "期初现金", "应有", "实际", "差额", "状态"]);
      for (const l of closes[d]?.lines || [])
        rows.push([
          channel(l.method),
          l.method === "现金" ? closes[d].opening / 100 : "",
          l.expected / 100,
          l.actual / 100,
          (l.actual - l.expected) / 100,
          state(closes[d]),
        ]);
    }
  } else if (kind === "收费项目明细" || kind === "押金收退明细") {
    header = ["日期", "事项", "方向", "方式", "金额（元）"];
    for (const r of rs.filter((r) =>
      kind === "押金收退明细" ? r.type === "deposit" : r.type !== "deposit",
    ))
      rows.push([
        r.date,
        label(r),
        r.fen < 0 ? "退还" : kinds[r.type],
        r.split.length ? "拆分" : channel(r.method),
        r.fen / 100,
      ]);
  } else if (kind === "收款渠道汇总") {
    header = ["渠道", "收入", "支出", "暂收净额", "净流入"];
    const byKind = Object.keys(kinds).map(
      (k) => new Map(reconcile(rs.filter((r) => r.type === k))),
    );
    for (const [m, n] of cash)
      rows.push([
        channel(m),
        ...byKind.map(
          (map, i) => ((map.get(m) || 0) * (i === 1 ? -1 : 1)) / 100,
        ),
        n / 100,
      ]);
  } else if (kind === "未退押金清单") {
    header = ["日期", "事项", "收取", "已退", "未退", "天数"];
    for (const { r, returned, left, days } of deposits(rs, day).list)
      if (left)
        rows.push([
          r.date,
          label(r),
          r.fen / 100,
          returned / 100,
          left / 100,
          String(days),
        ]);
  } else {
    header = ["日期", "项目", "状态", "差额或涉账金额"];
    for (const [d, c] of Object.entries(closes))
      for (const l of c.lines)
        if (c.stale || l.expected !== l.actual)
          rows.push([
            d,
            channel(l.method),
            state(c),
            (l.actual - l.expected) / 100,
          ]);
    for (const [r, msg] of warnings(rs))
      rows.push([r.date, label(r), msg.split(" · ")[0], r.fen / 100]);
  }
  return [header, ...rows];
}
