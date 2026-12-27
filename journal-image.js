// Whitelist aggregates only. No receipt, custom label, note or party names.
export function journalImage(
  {
    t,
    count,
    trend,
    monthly,
    previous,
    last,
    netChange,
    held,
    counts,
    review,
    pending,
    daily,
  },
  range,
  money,
  title,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 1640;
  const c = canvas.getContext("2d");
  function rect(x, y, w, h, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function write(text, x, y, size, color = "#533337", weight = 500, max = 840) {
    c.fillStyle = color;
    c.font =
      weight + " " + size + "px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText(text, x, y, max);
  }
  const gradient = c.createLinearGradient(0, 0, 640, 1200);
  gradient.addColorStop(0, "#ffdfd7");
  gradient.addColorStop(0.58, "#fff5e7");
  gradient.addColorStop(1, "#f7ede6");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1000, 1640);
  const rose = "#9b4154",
    teal = "#23786c",
    coral = "#d86867",
    muted = "#816767";
  write("小妍账本   /   " + title, 68, 100, 40, rose, 700);
  write(range.from + "   —   " + range.to, 68, 158, 30, muted);
  rect(722, 67, 206, 66, 33, "#fff9f0");
  write("共 " + count + " 笔", 749, 110, 27, rose, 600, 154);
  rect(52, 211, 896, 335, 42, "#fffdf9");
  write("本期结余", 96, 284, 31, muted, 600);
  write("¥ " + money(t.net), 90, 383, 80, rose, 750, 810);
  write("收入", 96, 456, 27, teal, 600);
  write("支出", 531, 456, 27, coral, 600);
  write(money(t.income), 94, 507, 39, teal, 700, 390);
  write(money(t.expense), 529, 507, 39, coral, 700, 370);
  rect(52, 578, 896, 395, 42, "#fffdf9");
  write(monthly ? "逐月收支" : "每日收支", 95, 651, 36, undefined, 700);
  write("● 收入", 651, 647, 27, teal);
  write("● 支出", 786, 647, 27, coral);
  for (let i = 0; i <= 3; i++) rect(96, 701 + i * 60, 808, 2, 1, "#f3e9df");
  const max = Math.max(1, ...trend.flatMap(([, v]) => v)),
    step = 805 / trend.length;
  trend.forEach(([s, values], i) => {
    values.forEach((v, j) => {
      const h = (180 * v) / max;
      if (v)
        rect(
          98 + i * step + step * (0.13 + j * 0.38),
          881 - h,
          0.33 * step,
          h,
          3,
          j ? coral : teal,
        );
    });
    if (
      i === 0 ||
      i === trend.length - 1 ||
      (i % Math.ceil(trend.length / 5) === 0 && i < trend.length - 2)
    )
      write(
        monthly ? s.slice(5) + "月" : s.slice(5).replace("-", "/"),
        Math.min(843, 95 + i * step),
        927,
        24,
        muted,
      );
  });
  rect(52, 1005, 896, 492, 42, "#fffdf9");
  write("这一期的变化", 95, 1075, 36, undefined, 700);
  write("对比 " + range.before + " 至 " + range.until, 95, 1129, 26, muted);
  const ratio = (n) =>
    n ? (((t.income - n) * 100) / n).toFixed(1) + "%" : "基期无收入";
  const lines = [
    ["结余变化", (netChange > 0 ? "+" : "") + money(netChange)],
    ["收入较对比期", ratio(previous.income)],
    ["收入同比", ratio(last.income)],
    [
      "期末未退押金",
      counts.reduce((a, b) => a + b, 0) + " 笔 · ¥" + money(held),
    ],
    [
      "有流水 " + daily.length + " 天",
      "待复核 " + review.length + " 天 · 未日结 " + pending.length + " 天",
    ],
  ];
  lines.forEach(([k, v], i) => {
    const y = 1194 + i * 63;
    write(k, 95, y, 29, muted);
    c.textAlign = "right";
    write(v, 900, y, 30, rose, 650, 515);
    c.textAlign = "left";
  });
  write("结余不含押金收退，数据以账本记录为准。", 68, 1578, 27, muted);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
