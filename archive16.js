import { btn, esc, field, today, shift } from "./ui.js";
import { check, totals, kinds } from "./ledger.js";
import { balanced, deposits } from "./work.js";
import { excel, reconcile } from "./tools.js";
export function archive({ form, rows, p, download, money }) {
  const d = today();
  return form(
    "月末与年度归档",
    field("月份", "period", d.slice(0, 7), "month", "required") +
      '<label>范围<select name="span"><option>选定月份</option><option>全年</option></select></label><p>导出不含备注、房号和私人礼物的汇总。另请保留完整加密备份。</p>',
    "核对归档",
    (v) => {
      const prefix = v.span === "全年" ? v.period.slice(0, 4) : v.period;
      check(/^\d{4}(-\d\d)?$/.test(prefix));
      const rs = rows.filter((r) => r.date.startsWith(prefix));
      const last =
        prefix.length === 4
          ? prefix + "-12-31"
          : shift(prefix + "-01", 32).slice(0, 7) + "-01";
      const end = prefix.length === 4 ? last : shift(last, -1);
      const dates = [
        ...new Set([
          ...rs.map((r) => r.date),
          ...Object.keys(p.closes).filter((x) => x.startsWith(prefix)),
        ]),
      ].sort();
      const days = new Map();
      for (const x of rs) {
        if (!days.has(x.date)) days.set(x.date, []);
        days.get(x.date).push(x);
      }
      const list = dates.map((date) => {
        const t = totals(days.get(date) || []),
          close = p.closes[date];
        return [
          date,
          t.income / 100,
          t.expense / 100,
          t.deposit / 100,
          t.net / 100,
          balanced(close) ? "已核对" : "待核对",
          balanced(close)
            ? (close.lines.find((x) => x.method === "现金")?.actual ?? 0) / 100
            : "",
        ];
      });
      const held = deposits(
        rows.filter((x) => x.date <= end),
        end,
      ).list.reduce((s, x) => s + x.left, 0);
      const open = list.filter((x) => x[5] === "待核对");
      const summary = totals(rs);
      const table = [
        ["日期", "收入", "支出", "暂收净额", "结余", "日结", "实点现金"],
        ...list,
        [
          "合计",
          summary.income / 100,
          summary.expense / 100,
          summary.deposit / 100,
          summary.net / 100,
        ],
        ["截至 " + end + " 关联押金余额", held / 100],
      ];
      return form(
        "核对 " + esc(prefix),
        "<p>共 " +
          rs.length +
          " 笔 · 收支结余 " +
          money(summary.net) +
          " · 关联押金余额 " +
          money(held) +
          "</p><p>" +
          open.length +
          " 天待核对。仅导出当前快照，后续改动请重新归档。</p>" +
          open
            .slice(0, 20)
            .map((x) => btn("deskDay:" + x[0], x[0], "text"))
            .join(""),
        "导出 Excel",
        async () =>
          download(await excel([], table), "归档-" + prefix + ".xlsx"),
      );
    },
  );
}
export function askLedger({ form, rows, money, show, items }) {
  return form(
    "问问账本",
    field(
      "输入日期、渠道或事项关键词",
      "q",
      "",
      "text",
      'placeholder="例如 昨天 微信 停车费" required',
    ) +
      "<p>支持今天、昨天、本月、上月、今年、收入、支出、押金及空格隔开的关键词。仅在本机匹配。</p>",
    "查流水",
    (v) => {
      const d = today(),
        times = new Map([
          ["今天", d],
          ["昨天", shift(d, -1)],
          ["本月", d.slice(0, 7)],
          ["上月", shift(d.slice(0, 7) + "-01", -1).slice(0, 7)],
          ["今年", d.slice(0, 4)],
        ]);
      const words = v.q.trim().split(/\s+/);
      check(words[0], "请输入查询条件");
      const rs = rows.filter((r) =>
        words.every((w) =>
          times.has(w)
            ? r.date.startsWith(times.get(w))
            : w === "支出" || w === "收入"
              ? kinds[r.type] === w
              : w === "押金"
                ? r.type === "deposit"
                : [
                    r.item,
                    r.date,
                    r.note,
                    r.party,
                    r.reference,
                    r.method,
                    kinds[r.type],
                  ].some((s) => s?.includes(w)),
        ),
      );
      const t = totals(rs);
      return show(
        "本机查询 · " + rs.length + " 笔",
        (rs.length
          ? ""
          : "<p>没有找到匹配流水，请核对日期和关键词。无法根据这些词推断其他答案。</p>") +
          "<p>以下按整笔计算，含拆分交易的全部渠道。</p><p>收入 " +
          money(t.income) +
          " · 支出 " +
          money(t.expense) +
          " · 暂收 " +
          money(t.deposit) +
          "</p>" +
          reconcile(rs)
            .map(([k, v]) => "<p>" + esc(k) + " 净流入 " + money(v) + "</p>")
            .join("") +
          items(rs),
      );
    },
  );
}

export function desktop({ rows, money, modal }) {
  const size = 50;
  let page = 0;
  modal(
    "流水核对",
    '<label>搜索日期、事项、对象或渠道<input id="lookup16" type="search"></label><label>排列<select id="sort16"><option>日期从新到旧</option><option>金额从大到小</option></select></label><p id="total16" role="status"></p><div class="table16"></div><div class="spread"><button type="button" id="prev16">上一页</button><span id="page16"></span><button type="button" id="next16">下一页</button></div>' +
      btn("hub:report", "自选报表", "secondary") +
      btn("hub:main", "工作中心", "secondary"),
  );
  const get = (id) => document.querySelector("dialog " + id);
  const table = get(".table16");
  let list = [];
  function draw() {
    const last = Math.max(1, Math.ceil(list.length / size));
    get("#prev16").disabled = page === 0;
    get("#next16").disabled = page + 1 >= last;
    get("#page16").textContent = page + 1 + " / " + last;
    table.innerHTML =
      "<table><thead><tr><th>日期与时间</th><th>事项 · 点开原账</th><th>对象</th><th>类型</th><th>渠道</th><th>金额</th></tr></thead><tbody>" +
      list
        .slice(page * size, (page + 1) * size)
        .map(
          (r) =>
            "<tr><td>" +
            esc(r.date + " " + (r.time || "")) +
            "</td><td>" +
            btn("row:" + r.id, esc(r.item), "text") +
            "</td><td>" +
            esc(r.party || "—") +
            "</td><td>" +
            kinds[r.type] +
            "</td><td>" +
            esc(r.method) +
            "</td><td>" +
            esc(money(r.fen)) +
            "</td></tr>",
        )
        .join("") +
      "</tbody></table>";
    table.scrollTop = 0;
  }
  function filter() {
    const q = get("#lookup16").value.trim();
    list = rows.filter(
      (r) =>
        !q || [r.item, r.party, r.date, r.method].some((s) => s?.includes(q)),
    );
    if (get("#sort16").selectedIndex) list.sort((a, b) => b.fen - a.fen);
    else
      list.sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          (b.time || "").localeCompare(a.time || ""),
      );
    const t = totals(list);
    get("#total16").textContent =
      list.length +
      " 笔 · 收入 " +
      money(t.income) +
      " · 支出 " +
      money(t.expense) +
      " · 暂收 " +
      money(t.deposit);
    page = 0;
    draw();
  }
  get("#prev16").onclick = () => {
    if (page > 0) {
      page--;
      draw();
    }
  };
  get("#next16").onclick = () => {
    if ((page + 1) * size < list.length) {
      page++;
      draw();
    }
  };
  get("#lookup16").oninput = filter;
  get("#sort16").onchange = filter;
  filter();
}
