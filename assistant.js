const digits = "零一二三四五六七八九";
function chinese(s) {
  if (s.split("点").length > 2) return "?";
  const [raw, fraction] = s.replaceAll("两", "二").split("点");
  if (
    !raw ||
    fraction?.length > 2 ||
    fraction === "" ||
    /[十百千万]/.test(fraction || "")
  )
    return "?";
  let n = 0,
    digit = null,
    last = 100000;
  for (const c of raw) {
    const unit = { 十: 10, 百: 100, 千: 1000, 万: 10000 }[c];
    if (unit) {
      if (unit >= last || (digit == null && !(unit === 10 && !n))) return "?";
      n += (digit ?? 1) * unit;
      last = unit;
      digit = null;
    } else {
      if (digit) return "?";
      digit = digits.indexOf(c);
    }
  }
  if (last > 10 && last < 100000 && digit && !raw.includes("零")) return "?";
  return (
    String(n + (digit || 0)) +
    (fraction ? "." + [...fraction].map((x) => digits.indexOf(x)).join("") : "")
  );
}
export function spoken(line, date) {
  const relative = line.match(/今天|昨天|前天|上周[一二三四五六日天]/)?.[0];
  const day = new Date(date + "T00:00Z");
  if (relative) {
    const offset = relative.startsWith("上周")
      ? -7 -
        ((day.getUTCDay() + 6) % 7) +
        "一二三四五六日".indexOf(relative[2].replace("天", "日"))
      : { 今天: 0, 昨天: -1, 前天: -2 }[relative];
    day.setUTCDate(day.getUTCDate() + offset);
  }
  const clean = line
    .replace(relative || "", "")
    .replace(
      /([零一二两三四五六七八九十百千万]+)(?:元|块)([一二两三四五六七八九])(?:角|毛)(?:([一二两三四五六七八九])分)?/g,
      (_, whole, j, f) =>
        chinese(whole) + "." + chinese(j) + (f ? chinese(f) : ""),
    )
    .replace(/[零一二两三四五六七八九十百千万点]+(?=元|块|钱|$)/g, chinese);
  return { clean, date: day.toISOString().slice(0, 10) };
}
export function suggest(d, history) {
  if (d.refund || !d.amount || /退|转账/.test(d.line) || d.item === "其他")
    return d;
  const samples = history.filter(
    (r) => !r.deleted && !r.split.length && r.item === d.item && r.fen > 0,
  );
  if (samples.length < 2) return d;
  const common = (k) =>
    samples.every((r) => r[k] === samples[0][k]) ? samples[0][k] : "";
  if (!d.type && common("type")) {
    d.type = common("type");
    d.learned = true;
  }
  if (d.method === "未标注" && common("method") && common("type") === d.type) {
    d.method = common("method");
    d.learned = true;
  }
  return d;
}
// A positive gap means the observed value exceeds the recorded net.
export function trace(day, lines) {
  const gaps = new Map(
    lines.map((l) => [l.method, l.actual - l.expected]).filter(([, v]) => v),
  );
  const out = [],
    seen = new Map(),
    pairs = new Map();
  for (const r of day) {
    if (r.deleted || r.split.length) continue;
    const gap = gaps.get(r.method),
      n = r.type === "expense" ? -r.fen : r.fen;
    if (!gap) continue;
    const key = JSON.stringify([r.method, r.item, r.type, n]);
    if (-n === gap) {
      const matches = [...gaps].filter(([, v]) => v === n);
      if (matches.length === 1)
        out.push({ r, to: matches[0][0], label: "可能记错渠道", gap });
      out.push({
        r,
        label: seen.has(key) ? "可能重复记账" : "核对是否多记",
        gap,
      });
    }
    if (n === gap) out.push({ r, label: "核对是否漏记同额流水", gap });
    seen.set(key, r);
    if (r.type !== "deposit") {
      const next = (n + gap) * Math.sign(n);
      if (next > 0 && next < 1e14) {
        const a = String(Math.abs(n)),
          b = String(next);
        if (
          a.length === b.length &&
          [...a].sort().join("") === [...b].sort().join("")
        )
          out.push({ r, next, gap, label: "可能输错数字顺序" });
      }
    }
    if (r.type === "deposit" && r.fen < 0 && !r.parent)
      out.push({ r, label: "退款未关联原押金", gap });
    const k = JSON.stringify([r.method, -gap - n]);
    if (pairs.has(k))
      out.push({ r, other: pairs.get(k), gap, label: "两笔合计恰好抵消差额" });
    pairs.set(JSON.stringify([r.method, n]), r);
    if (out.length > 80) break;
  }
  return out
    .sort((a, b) => Number(!!(b.to || b.next)) - Number(!!(a.to || a.next)))
    .slice(0, 12);
}
