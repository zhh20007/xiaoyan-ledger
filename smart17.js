import { check, totals } from "./ledger.js";
import { spoken } from "./assistant.js";

// Only learn repeatable, single-channel entries. Never copy customer metadata.
export function favorites(rows, date, type, time) {
  const at = Date.parse(date);
  const byKey = new Map();
  for (const r of rows) {
    if (
      r.deleted ||
      r.date > date ||
      r.type !== type ||
      r.fen <= 0 ||
      r.split.length ||
      r.parent ||
      r.obligation ||
      r.refundOf ||
      r.plan ||
      r.group ||
      r.method === "未标注"
    )
      continue;
    const key = JSON.stringify([r.item, r.method, r.fen]);
    let x = byKey.get(key);
    if (!x) {
      x = { item: r.item, method: r.method, fen: r.fen, count: 0, score: 0 };
      byKey.set(key, x);
    }
    x.count++;
    const age = (at - Date.parse(r.date)) / 86400000;
    const close =
      r.time && time && Math.abs(+r.time.slice(0, 2) - +time.slice(0, 2)) <= 1;
    x.score += (close ? 2 : 1) / (1 + age / 14);
  }
  return [...byKey.values()].sort((a, b) => b.score - a.score);
}

export function missingDays(rows, date) {
  const at = Date.parse(date);
  const days = new Map();
  for (const r of rows) {
    const age = (at - Date.parse(r.date)) / 86400000;
    if (
      age < 0 ||
      age > 34 ||
      r.deleted ||
      r.fen <= 0 ||
      r.type === "deposit" ||
      r.split.length ||
      r.obligation ||
      r.refundOf ||
      r.plan ||
      r.group
    )
      continue;
    const key = JSON.stringify([r.type, r.item, r.method, r.fen]);
    if (!days.has(key)) days.set(key, { r, ages: new Set() });
    days.get(key).ages.add(age);
  }
  const result = [];
  for (const { r, ages } of days.values()) {
    for (let a = 0; a <= 6; a++) {
      if (ages.has(a)) continue;
      const daily = [1, 2, 3, 4, 5, 6, 7].filter((i) => ages.has(a + i)).length;
      const weekly = [7, 14, 21, 28].filter((i) => ages.has(a + i)).length;
      if (daily < 6 && weekly < 3) continue;
      result.push({
        r,
        age: a,
        reason:
          daily >= 6
            ? "此前 7 天有 " + daily + " 天同款"
            : "此前 4 周同一天出现 " + weekly + " 次",
      });
    }
  }
  return result.sort((a, b) => b.age - a.age);
}

export function queryLedger(rows, text, date) {
  let prefix = "",
    type = "",
    method = "";
  const lastMonth = new Date(date.slice(0, 7) + "-01T00:00Z");
  lastMonth.setUTCDate(0);
  const words = text
    .trim()
    .replace(
      /上周[一二三四五六日天]|今天|昨天|前天|本月|上月|今年|\d{4}-\d\d-\d\d/g,
      (w) => {
        check(!prefix, "一次请查询一个日期或月份");
        prefix =
          {
            本月: date.slice(0, 7),
            上月: lastMonth.toISOString().slice(0, 7),
            今年: date.slice(0, 4),
          }[w] || (/^\d/.test(w) ? w : spoken(w, date).date);
        return " ";
      },
    )
    .replace(/微信|支付宝|现金|银行转账|银行卡/g, (w) => {
      check(!method, "一次请查询一个渠道");
      method = w;
      return " ";
    })
    .replace(
      /收入|支出|押金|暂收|收款|收了|收到|花了|付了|付款|收(?=多少)|花(?=多少)/g,
      (w) => {
        check(!type, "一次请查询一个方向");
        type = /收入|收款|收了|收到|^收$/.test(w)
          ? "income"
          : /支出|花|付/.test(w)
            ? "expense"
            : "deposit";
        return " ";
      },
    )
    .replace(
      /帮我查一下|查一下|查账|一共|总共|有多少[钱元笔]?|多少[钱元笔]?|几笔|[？?，,。]/g,
      " ",
    )
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  check(prefix || method || type || words.length, "请输入查询条件");
  const matches = [];
  for (const r of rows) {
    if (r.deleted || !r.date.startsWith(prefix) || (type && type !== r.type))
      continue;
    if (
      !words.every((w) =>
        [r.date, r.item, r.method, r.note, r.party, r.reference].some((x) =>
          x?.includes(w),
        ),
      )
    )
      continue;
    if (!method) matches.push(r);
    else {
      const parts = (r.split.length ? r.split : [r]).filter((p) =>
        p.method.includes(method),
      );
      if (parts.length)
        matches.push({
          ...r,
          method,
          fen: parts.reduce((s, p) => s + p.fen, 0),
          split: [],
        });
    }
  }
  return { matches, prefix, method };
}

export function operating(rows, date) {
  const month = date.slice(0, 7);
  const previousEnd = new Date(month + "-01T00:00Z");
  previousEnd.setUTCDate(0);
  const previous = previousEnd.toISOString().slice(0, 7);
  const limit = Math.min(previousEnd.getUTCDate(), +date.slice(-2));
  const selected = rows.filter(
    (r) => !r.deleted && r.date <= date && r.type !== "deposit",
  );
  const current = selected.filter((r) => r.date.startsWith(month));
  const before = selected.filter(
    (r) => r.date.startsWith(previous) && +r.date.slice(-2) <= limit,
  );
  const ranking = (type, key) => {
    const map = new Map();
    for (const r of current) {
      if (r.type !== type) continue;
      for (const p of key === "method" && r.split.length ? r.split : [r]) {
        map.set(p[key], (map.get(p[key]) || 0) + p.fen);
      }
    }
    return [...map].sort((a, b) => b[1] - a[1]).slice(0, 5);
  };
  return {
    now: totals(current),
    prior: before.length ? totals(before) : null,
    limit,
    income: ranking("income", "item"),
    expense: ranking("expense", "item"),
    channels: ranking("income", "method"),
  };
}
