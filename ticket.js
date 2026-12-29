import { validDate } from "./ledger.js";

// Match the whole money token. Never take the tail of a serial number or a malformed decimal.
const money =
  /^(?:人民币|CNY|RMB|¥)?\s*((?:\d{1,3}(?:,\d{3})+|\d{1,8})(?:\.\d{1,2})?)(?!\s*[页¥])(?=$|元|圆|\s|[^\d.,:/年月日号A-Za-z-])/i;
const tiers = [
  /实付(?:金额|款)?|实际支付(?:金额)?|实收(?:金额|款)?|支付成功|付款成功|收款成功|微信收款|到账(?:金额)?|退款金额/g,
  /[小少]写\)?|价税合计/g,
  /(?<!优惠|折扣|减免|税额|商品)(?:总计|总金额|应付(?:金额)?|合计(?:金额)?|TOTAL)/gi,
  /(?<!优惠|折扣|税|减免|找零|原价|订单|票面|余额)金额|票价|应收|支付金额|付款金额|收款金额/g,
];
function extract(lines, road) {
  const candidates = new Map();
  function add(rank, label, value) {
    if (!value) return;
    const amount = Number(value.replaceAll(",", ""));
    if (!Number.isFinite(amount)) return;
    if (!candidates.has(rank)) candidates.set(rank, new Map());
    candidates.get(rank).set(amount, label);
  }
  for (const [i, line] of lines.entries()) {
    const next = lines[i + 1] || "";
    if (/合计\s*TOTAL/i.test(line)) {
      const costs = [...next.matchAll(/CNY\s*([\d.]+)/gi)];
      if (costs.length > 1) add(2, "合计", costs.at(-1)[1]);
    }
    const fixed = line.match(
      /^(?:人民币)?([壹贰叁肆伍陆柒捌玖]?拾[壹贰叁肆伍陆柒捌玖]?|[壹贰叁肆伍陆柒捌玖]佰?)[元圆]整?$/,
    );
    if (fixed) {
      const digit = (c) => "零壹贰叁肆伍陆柒捌玖".indexOf(c);
      const [a, b] = fixed[1].split("拾");
      add(
        2,
        "票面大写",
        String(
          b !== undefined
            ? (a ? digit(a) : 1) * 10 + (b ? digit(b) : 0)
            : digit(a[0]) * (a.endsWith("佰") ? 100 : 1),
        ),
      );
    }
    if (/票价\s*\(元\)/.test(line)) {
      const prices = [...next.matchAll(/(?:^|\s)(\d{1,6}\.\d\d)(?=\s|$)/g)];
      if (prices.length === 1) add(3, "票价", prices[0][1]);
    }
    if (road && /金额\s*:?\s*元\s*时间/.test(next))
      add(3, "通行费", line.match(/^(\d{1,4})\s+\d\d\/\d\d\/\d\d/)?.[1]);
    if (
      !/优惠|折扣|减免|税额|找零|单价|余额|原价|订单金额|票号|编号/.test(line)
    ) {
      for (const m of line.matchAll(
        /(?:¥\s*|(?:^|\s))(\d{1,7}(?:\.\d{1,2})?)\s*元(?!\/)/g,
      ))
        add(4, "票面金额", m[1]);
      if (/^(?:¥|CNY)/.test(line)) add(4, "票面金额", line.match(money)?.[1]);
    }
    tiers.forEach((rx, rank) => {
      for (const m of line.matchAll(rx)) {
        const tail = line
          .slice(m.index + m[0].length)
          .replace(/^\s*(?:\(元\))?\s*:?\s*/, "");
        const part = tail || next;
        if (/^(?:¥\s*)?[\d.,]+\s+¥?\s*\d+[.]\d{1,2}/.test(part)) continue;
        if (!tail && !/^(?:¥|CNY|\d+(?:\.\d{1,2})?\s*元?$)/.test(next))
          continue;
        add(rank, m[0], part.match(money)?.[1]);
      }
    });
  }
  const best = candidates.get(Math.min(...candidates.keys()));
  if (best?.size !== 1)
    return ["", best ? "有多个金额，请填写实际金额" : "未确定金额，请手填"];
  const [[amount, label]] = best;
  return [amount > 0 ? amount.toFixed(2) : "", label.replace(/\)$/, "")];
}
export function ticketDraft(raw) {
  // OCR sometimes inserts 页 before the yuan sign. Never drop arbitrary
  // characters or digits, or accept a partial amount from a longer line.
  let noisyCurrency = false;
  const lines = raw
    .normalize("NFKC")
    .split(/\n/)
    .map((s) =>
      s.trim().replace(/(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, ""),
    )
    .filter(Boolean)
    .map((line) => {
      const match = line.match(
        /^(实付金额|实收金额)\s*页\s*¥\s*((?:\d{1,3}(?:,\d{3})+|\d{1,8})\.\d{2})$/,
      );
      if (!match) return line;
      noisyCurrency = true;
      return match[1] + " ¥" + match[2];
    });
  const text = lines.join("\n");
  const travel = [
    [/停车缴费|停车费/, "停车费"],
    [/出租|的士/, "出租车"],
    [/高速公路|收费员|通行费/, "通行费"],
    [/检票.*车|二等座|一等座|硬座|软卧|硬卧|铁路/, "火车票"],
    [/航班号|行程单|机场建设费/, "机票"],
    [/班车|客票|乘车日期/, "客车票"],
    [/地铁/, "地铁"],
  ].find(([rx]) => rx.test(text))?.[1];
  const road = travel === "通行费";
  const dates = new Set();
  for (const line of lines) {
    if (/印刷|有效期|截止|印制/.test(line)) continue;
    const d =
      line.match(
        /(?<!\d)(20\d\d)[年/.-](\d{1,2})[月/.-](\d{1,2})(?=\d\d:\d\d|(?!\d))/,
      ) ||
      (road && line.match(/(?<!\d)(\d\d)\/(\d\d)\/(\d\d)(?=\s*\d\d:)/));
    if (!d) continue;
    const date = [
      d[1].padStart(4, "20"),
      ...d.slice(2).map((x) => x.padStart(2, "0")),
    ].join("-");
    if (validDate(date)) dates.add(date);
  }
  const date = dates.size === 1 ? [...dates][0] : "";
  const [value, label] = extract(lines, road);
  const refund = /退.*(?:押金|保证金)|(?:押金|保证金).*退/.test(text);
  const failed =
    /交易关闭|支付失败|交易失败|付款失败|已取消|已撤销|转账失败|待付款|等待付款|未支付|待收款|等待对方收款|待对方确认|转账中/.test(
      text,
    );
  const reversal =
    refund ||
    /退款|退回|冲红|退票|退货|退还|已退|已撤回/.test(
      text.replace(
        /(?:不得|不允许|不可|不支持|禁止)(?:单程)?(?:退票|退款|退货)/g,
        "",
      ),
    );
  const channels = [
    ...new Set(text.match(/微信|支付宝|现金|银行转账|银行卡/g) || []),
  ];
  const wallet = channels.filter((x) => x === "微信" || x === "支付宝");
  const method =
    wallet.length === 1
      ? wallet[0]
      : channels.length === 1
        ? channels[0]
        : "未标注";
  const income =
    /收款成功|微信收款|已到账|收款金额|收到转账|转账已收款|转入成功|实收|^已收款$/m.test(
      text,
    );
  const expense =
    !!travel ||
    /实付|付款成功|支付成功|已支付|扣款成功|已转出|转账给|向对方转账|转出成功/.test(
      text,
    );
  const signed = lines
    .map((l) =>
      l.match(
        /^(?:¥\s*)?([+−-])\s*¥?\s*((?:\d{1,3}(?:,\d{3})+|\d{1,8})(?:\.\d{1,2})?)\s*元?$/,
      ),
    )
    .filter(Boolean);
  const sign = signed.length === 1 ? signed[0][1] : "";
  const explicit =
    sign &&
    wallet.length === 1 &&
    /成功|到账|已收款|已支付|转账|交易详情|账单详情/.test(text);
  const signedAmount = explicit
    ? Number(signed[0][2].replaceAll(",", "")).toFixed(2)
    : "";
  const conflict =
    signed.length > 1 ||
    !!(sign && !explicit) ||
    !!(signedAmount && value && signedAmount !== value) ||
    !!(sign && (sign === "+" ? expense : income)) ||
    /(?:¥|:|金额|付|收|计)\s*[−-]\s*¥?\s*\d/.test(text);
  const blocked = failed || reversal || conflict;
  const amount = blocked ? "" : value || signedAmount;
  const type =
    blocked || !amount || (income && expense)
      ? ""
      : income
        ? "income"
        : expense
          ? "expense"
          : explicit
            ? sign === "+"
              ? "income"
              : "expense"
            : "";
  const times = [
    ...new Set(
      Array.from(
        text.matchAll(
          /(?:^|[^\d])([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?(?!\d)/gm,
        ),
        (m) => m[1] + ":" + m[2],
      ),
    ),
  ];
  const prices = [];
  for (const [i, l] of lines.entries()) {
    for (const hit of l.matchAll(
      /原价|订单金额|优惠金额|优惠|立减|折扣|实付金额|实付|实收金额|实收|实际支付|支付金额|收款金额|转账金额|退款金额|应付金额|应付/g,
    )) {
      const tail = l.slice(hit.index + hit[0].length).replace(/^\s*:?\s*/, "");
      const n = (tail || lines[i + 1] || "").match(money)?.[1];
      if (n)
        prices.push({
          label: hit[0],
          amount: Number(n.replaceAll(",", "")).toFixed(2),
        });
    }
  }
  const reason = failed
    ? "交易未完成或已取消，请勿直接入账"
    : reversal
      ? "疑似退款，请核对原交易"
      : conflict
        ? "金额或方向存在冲突，请手动核对"
        : noisyCurrency && amount
          ? "金额符号前有杂字，请对照原票"
          : signedAmount
            ? "支付平台带符号金额"
            : label;
  const item =
    text
      .match(
        /(?:^|\n)(?:商家|商户|收款方|商品|事项)(?:名称|全称)?\s*[: ]\s*([^\n]{1,32})/m,
      )?.[1]
      ?.trim() ||
    travel ||
    (/发票/.test(text) ? "发票" : "其他");
  return {
    receipt: true,
    line: reason,
    prices: prices.slice(0, 10),
    blocked,
    time: times.length === 1 ? times[0] : "",
    amount,
    date,
    type,
    item,
    method,
    refund,
    unclear:
      noisyCurrency ||
      !amount ||
      !date ||
      !type ||
      method === "未标注" ||
      item === "其他",
  };
}
