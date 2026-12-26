import { totals } from "./ledger.js";
import { reconcile } from "./tools.js";
export function trends(rs, period, date, shift, money) {
  const d = new Date(date + "T12:00:00"),
    start = shift(date, -((d.getDay() + 6) % 7)),
    m = date.slice(0, 7);
  const n =
    period === "年"
      ? 12
      : period === "月"
        ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
        : period === "周"
          ? 7
          : 6;
  const groups = Array.from({ length: n }, () => ({ income: 0, expense: 0 }));
  for (const r of rs) {
    const i =
      period === "年"
        ? +r.date.slice(5, 7) - 1
        : period === "月"
          ? +r.date.slice(-2) - 1
          : period === "周"
            ? Math.round((Date.parse(r.date) - Date.parse(start)) / 86400000)
            : Math.min(5, Math.floor((parseInt(r.time) || 0) / 4));
    if (groups[i] && r.type !== "deposit") groups[i][r.type] += r.fen;
  }
  const max = Math.max(1, ...groups.flatMap((g) => [g.income, g.expense])),
    t = totals(rs),
    total = t.income + t.expense;
  const ratio = total ? Math.round((t.income / total) * 100) : 0;
  let running = 0;
  const sums = groups.map((x) => (running += x.income - x.expense));
  const lo = Math.min(0, ...sums),
    range = Math.max(1, Math.max(0, ...sums) - lo);
  const w = 312 / n,
    X = (i) => 5 + (i + 0.5) * w,
    y = (v) => 105 - (v / max) * 85;
  const chart = groups
    .map((g, i) => {
      const label =
        period === "周"
          ? "一二三四五六日"[i]
          : period === "日"
            ? i * 4 + "时"
            : i + 1;
      return (
        '<rect rx="2" x="' +
        (X(i) - w * 0.32) +
        '" y="' +
        y(g.income) +
        '" width="' +
        w * 0.3 +
        '" height="' +
        (105 - y(g.income)) +
        '" fill="var(--in)"/><rect rx="2" x="' +
        (X(i) + w * 0.02) +
        '" y="' +
        y(g.expense) +
        '" width="' +
        w * 0.3 +
        '" height="' +
        (105 - y(g.expense)) +
        '" fill="var(--out)"/>' +
        (n < 14 || i % 5 === 0
          ? '<text text-anchor="middle" font-size="10" x="' +
            X(i) +
            '" y="122" fill="currentColor">' +
            label +
            "</text>"
          : "")
      );
    })
    .join("");
  return (
    '<section class="chart"><div class="spread"><div><h2>收支趋势</h2><small>收入占收支总额 ' +
    ratio +
    '%</small></div><div class="ring" style="--ratio:' +
    ratio +
    "%;" +
    (!total ? "background:var(--line)" : "") +
    '"><strong>' +
    ratio +
    '%</strong></div></div><svg viewBox="0 0 322 130" role="img" aria-label="收入支出及累计结余趋势">' +
    [25, 65, 105]
      .map(
        (y) =>
          '<path d="M5 ' +
          y +
          'h312" stroke="var(--line)" stroke-dasharray="4 3"/>',
      )
      .join("") +
    chart +
    '<polyline points="' +
    sums.map((s, i) => X(i) + "," + (102 - (86 * (s - lo)) / range)).join(" ") +
    '" stroke="var(--curve)" stroke-width="2.3" stroke-linejoin="round" fill="none"/></svg><div class="legend"><span>收入</span><span>支出</span><span>累计结余（独立刻度）</span></div></section>'
  );
}
export async function card(rs, title, money, actual = [], memory = false) {
  const t = totals(rs),
    lines = [
      ["收入", t.income],
      ["支出", t.expense],
      ["暂收净额", t.deposit],
      ["结余", t.net],
      ["实际净流入", t.net + t.deposit],
      ...reconcile(rs),
      ...actual,
    ];
  const c = document.createElement("canvas");
  c.width = 1000;
  c.height = 540 + lines.length * 80;
  const ctx = c.getContext("2d"),
    g = ctx.createLinearGradient(0, 0, 840, c.height);
  g.addColorStop(0, "#ffdad4");
  g.addColorStop(1, "#fff3db");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#fffdf9";
  ctx.beginPath();
  ctx.roundRect(44, 244, 912, c.height - 330, 44);
  ctx.fill();
  const cat = new Image();
  cat.src = "./cats.webp";
  await cat.decode();
  let size = cat.width / 3;
  ctx.drawImage(
    cat,
    memory ? size * 2 : size,
    size * 2,
    size,
    size,
    700,
    12,
    240,
    230,
  );
  function write(s, x, y, font, color, w = 630) {
    ctx.font = font + "px -apple-system, sans-serif";
    ctx.fillStyle = color;
    ctx.fillText(s, x, y, w);
  }
  write(
    memory ? "和小妍一起的 " + title : "小妍账本  /  " + title,
    78,
    117,
    47,
    "#5e3940",
  );
  write(
    "共 " +
      rs.length +
      " 笔  ·  认真记下的 " +
      new Set(rs.map((r) => r.date)).size +
      " 天",
    80,
    188,
    32,
    "#98606b",
  );
  lines.forEach(([k, n], i) => {
    write(k, 97, 330 + i * 80, 34, "#89505b", 390);
    ctx.textAlign = "right";
    write("¥ " + money(n), 893, 330 + i * 80, 35, "#513940", 400);
    ctx.textAlign = "left";
  });
  write(
    memory
      ? "每一页小日子，都值得好好收藏。"
      : "暂收不计入收入，退款不计入支出。",
    100,
    c.height - 145,
    29,
    "#905461",
  );
  return new Promise((resolve) => c.toBlob(resolve));
}
