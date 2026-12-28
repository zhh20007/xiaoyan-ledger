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
    if (r.deleted) continue;
    if (r.split.length) {
      for (const part of r.split) {
        const gap = gaps.get(part.method);
        const n = r.type === "expense" ? -part.fen : part.fen;
        if (!gap || Math.abs(gap) !== Math.abs(n)) continue;
        out.push({
          r,
          gap,
          label: "核对拆分收款",
          reason:
            part.method +
            " 的拆分金额与该渠道差额绝对值相等。请检查是否少记、多记或分错渠道。",
        });
      }
      if (out.length > 80) break;
      continue;
    }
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
    if (r.type !== "deposit" && -2 * n === gap)
      out.push({ r, gap, label: "可能记反收支方向" });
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
    .slice(0, 12)
    .map((x) => ({
      ...x,
      reason:
        x.reason ||
        {
          可能记错渠道: "另一个渠道出现等额反向差额，调整后两个渠道都能对平。",
          核对是否多记: "这笔净额与差额正好相反，先核实凭证是否真实存在。",
          可能重复记账:
            "另一笔的方向、事项、渠道和金额都相同，多记一笔即可解释差额。",
          可能记反收支方向:
            "差额恰好是该笔净额的负两倍，调换收支方向可以解释差额。",
          核对是否漏记同额流水:
            "再记一笔同额同方向流水刚好对平，请先找独立凭证。",
          可能输错数字顺序:
            "按差额推算出的金额与原数使用相同数字，排列顺序不同。",
          两笔合计恰好抵消差额: "两笔净额相加与该渠道差额相反，建议一起核对。",
          退款未关联原押金: "缺少原押金记录，请核对来源。",
        }[x.label],
    }));
}

// Require an explicit total and two to five labelled portions that add up.
export function spokenSplit(text, date) {
  const parts = text
    .trim()
    .split(/[，,；;。\n]+/)
    .filter(Boolean);
  if (parts.length < 3 || parts.length > 6 || !/^其中/.test(parts[1]))
    return null;
  const [head, ...channels] = parts;
  const match = head.match(
    /^(今天|昨天|前天)?(?:早上|上午|下午|晚上)?(?:收了|收到|收入|支出|付了)([零一二两三四五六七八九十百千万点\d.]+)(?:元|块)?([^\d，,]+)$/,
  );
  if (!match) return null;
  const num = (s) => (/^[\d.]+$/.test(s) ? s : chinese(s));
  const amount = num(match[2]);
  const split = channels
    .map((s) =>
      s.match(
        /^(?:其中)?(现金|微信|支付宝|银行卡|银行转账)([零一二两三四五六七八九十百千万点\d.]+)(?:元|块)?$/,
      ),
    )
    .map((m) => m && { method: m[1], amount: num(m[2]) });
  if (
    !split.every(
      (x) =>
        x && /^\d{1,10}(\.\d{1,2})?$/.test(x.amount) && Number(x.amount) > 0,
    ) ||
    !/^\d{1,10}(\.\d{1,2})?$/.test(amount) ||
    new Set(split.map((x) => x.method)).size !== split.length ||
    /退|撤|未/.test(head)
  )
    return null;
  if (
    split.reduce((s, x) => s + Math.round(Number(x.amount) * 100), 0) !==
    Math.round(Number(amount) * 100)
  )
    return null;
  return {
    date: spoken(head, date).date,
    line: text,
    type: /押金|保证金/.test(head)
      ? "deposit"
      : /支出|付了/.test(head)
        ? "expense"
        : "income",
    item: match[3],
    amount,
    split: split.map((x) => ({
      method: x.method,
      fen: Math.round(Number(x.amount) * 100),
    })),
    method: split.map((x) => x.method).join(" + "),
  };
}
