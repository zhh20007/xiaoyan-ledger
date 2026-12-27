import { totals } from "./ledger.js";
import { balanced, deposits } from "./work.js";
const iso = (d) => d.toISOString().slice(0, 10);
function move(s, m) {
  const d = new Date(s),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + m);
  const end = new Date(d);
  end.setUTCMonth(end.getUTCMonth() + 1);
  end.setUTCDate(0);
  d.setUTCDate(Math.min(day, end.getUTCDate()));
  return iso(d);
}
self.onmessage = ({ data: { rows, closes, from, to, before, until } }) => {
  try {
    const slice = (a, b) => rows.filter((r) => r.date >= a && r.date <= b);
    const period = slice(from, to),
      t = totals(period);
    const previous = totals(slice(before, until)),
      last = totals(slice(move(from, -12), move(to, -12)));
    const daily = new Map(),
      channels = new Map(),
      week = Array.from({ length: 7 }, () => [0, 0]);
    for (const r of period) {
      if (!daily.has(r.date)) daily.set(r.date, [0, 0]);
      if (r.type === "deposit") continue;
      daily.get(r.date)[r.type === "income" ? 0 : 1] += r.fen;
      if (r.type === "income")
        for (const p of r.split.length ? r.split : [r])
          channels.set(p.method, (channels.get(p.method) || 0) + p.fen);
    }
    for (const [d, [n]] of daily) {
      const a = week[new Date(d).getUTCDay()];
      a[0] += n;
      a[1]++;
    }
    const best = week
      .map(([n, c], i) => [i, n / (c || 1)])
      .sort((a, b) => b[1] - a[1])[0];
    const aging = [0, 0, 0];
    const { list, unmatched } = deposits(
      rows.filter((r) => r.date <= to),
      to,
    );
    for (const x of list) aging[x.days < 7 ? 0 : x.days < 30 ? 1 : 2] += x.left;
    const peak = [...daily].sort((a, b) => b[1][0] - a[1][0])[0];
    const review = Object.entries(closes).filter(
      ([d, c]) => d >= from && d <= to && !balanced(c),
    ).length;
    self.postMessage({
      t,
      previous,
      last,
      daily: [...daily],
      best,
      aging,
      channels: [...channels].sort((a, b) => b[1] - a[1]),
      review,
      peak,
      count: period.length,
      unmatched: unmatched.length,
    });
  } catch {
    self.postMessage({ error: true });
  }
};
