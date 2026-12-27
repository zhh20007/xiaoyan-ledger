import { totals, check } from "./ledger.js";
import { balanced, deposits } from "./work.js";
const iso = (d) => d.toISOString().slice(0, 10);
export function lastYear(s) {
  const d = new Date(s),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  const end = new Date(d);
  end.setUTCMonth(end.getUTCMonth() + 1);
  end.setUTCDate(0);
  d.setUTCDate(Math.min(day, end.getUTCDate()));
  return iso(d);
}
const dayMs = 86400000;
function plus(a, b) {
  const n = a + b;
  check(Number.isSafeInteger(n), "金额超出范围");
  return n;
}
function median(values) {
  const sorted = values.slice().sort((a, b) => a - b),
    i = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[i] : (sorted[i - 1] + sorted[i]) / 2;
}
export function analyze({ rows, closes, from, to, before, until }) {
  const active = rows.filter((r) => !r.deleted);
  const slice = (a, b) => active.filter((r) => r.date >= a && r.date <= b);
  const period = slice(from, to),
    prior = slice(before, until);
  const t = totals(period),
    previous = totals(prior),
    last = totals(slice(lastYear(from), lastYear(to)));
  const daily = new Map(),
    channels = new Map(),
    changes = new Map(),
    week = Array.from({ length: 7 }, () => [0, 0]);
  for (const [list, field] of [
    [period, "now"],
    [prior, "then"],
  ])
    for (const r of list) {
      if (field === "now" && !daily.has(r.date))
        daily.set(r.date, [0, 0, 0, 0]);
      if (field === "now") daily.get(r.date)[3]++;
      if (r.type === "deposit") {
        if (field === "now") daily.get(r.date)[2] += r.fen;
        continue;
      }
      const id = JSON.stringify([r.type, r.item]);
      if (!changes.has(id))
        changes.set(id, { type: r.type, item: r.item, now: 0, then: 0 });
      changes.get(id)[field] += r.fen;
      if (field === "then") continue;
      daily.get(r.date)[r.type === "income" ? 0 : 1] += r.fen;
      if (r.type === "income")
        for (const p of r.split.length ? r.split : [r])
          channels.set(p.method, (channels.get(p.method) || 0) + p.fen);
    }
  const drivers = [...changes.values()]
    .map((x) => ({
      ...x,
      effect: (x.now - x.then) * (x.type === "income" ? 1 : -1),
    }))
    .filter((x) => x.effect)
    .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
    .slice(0, 5);
  const column = new Map(),
    anomalies = [];
  const monthly = (Date.parse(to) - Date.parse(from)) / dayMs >= 45;
  for (let ts = Date.parse(from); ts <= Date.parse(to); ts += dayMs) {
    const d = iso(new Date(ts)),
      key = monthly ? d.slice(0, 7) : d;
    if (!column.has(key)) column.set(key, [0, 0]);
    if (!daily.has(d)) continue;
    const [inc, exp] = daily.get(d),
      a = week[new Date(d).getUTCDay()];
    a[0] += inc;
    a[1]++;
    column.get(key)[0] += inc;
    column.get(key)[1] += exp;
  }
  for (const i of [0, 1]) {
    const samples = [...daily.values()].map((x) => x[i]).filter((n) => n > 0);
    if (samples.length < 5) continue;
    const med = median(samples),
      mad = median(samples.map((n) => Math.abs(n - med)));
    for (const [d, day] of daily)
      if (day[i] >= 3 * med && day[i] > med + 3 * mad)
        anomalies.push({
          date: d,
          kind: i ? "支出" : "收入",
          amount: day[i],
          med,
          ratio: day[i] / med,
        });
  }
  anomalies.sort((a, b) => b.ratio - a.ratio);
  const best = week
    .map(([n, c], i) => [i, n / (c || 1), c])
    .sort((a, b) => b[1] - a[1])[0];
  const aging = [0, 0, 0],
    counts = [0, 0, 0];
  const { list, unmatched } = deposits(
    active.filter((r) => r.date <= to),
    to,
  );
  for (const x of list)
    if (x.left > 0) {
      const k = x.days < 7 ? 0 : x.days < 30 ? 1 : 2;
      aging[k] = plus(aging[k], x.left);
      counts[k]++;
    }
  const peak = [...daily].sort((a, b) => b[1][0] - a[1][0])[0];
  const review = Object.entries(closes)
    .filter(([d, c]) => d >= from && d <= to && !balanced(c))
    .map(([d]) => d)
    .sort();
  const pending = [...daily.keys()].filter((d) => !closes[d]).sort();
  const netChange = plus(t.net, -previous.net);
  const held = aging.reduce(plus, 0);
  return {
    t,
    previous,
    last,
    netChange,
    held,
    daily: [...daily],
    best,
    aging,
    counts,
    channels: [...channels].sort((a, b) => b[1] - a[1]),
    review,
    pending,
    peak,
    count: period.length,
    unmatched: unmatched.length,
    drivers,
    anomalies,
    trend: [...column],
    monthly,
  };
}
