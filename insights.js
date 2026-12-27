import { btn, esc, field, shift, dt } from "./ui.js";
import { check, validDate } from "./ledger.js";
export function insights(
  { date, rows, profile, money, formPage, download, run, toast },
  mode,
) {
  const year = mode === "year",
    from = year ? date.slice(0, 4) + "-01-01" : date.slice(0, 7) + "-01";
  const before = year
    ? +date.slice(0, 4) - 1 + "-01-01"
    : shift(from, -1).slice(0, 7) + "-01";
  const end = year
    ? from.slice(0, 4) + "-12-31"
    : shift(shift(from, 32).slice(0, 7) + "-01", -1);
  formPage(
    "经营分析",
    btn("insight:month", "月度总结", "text") +
      btn("insight:year", "年度报告", "text") +
      '<details><summary>自定义日期与对比期</summary><div class="pair">' +
      field("开始", "from", from, "date") +
      field("结束", "to", end, "date") +
      field("对比开始", "before", before, "date") +
      field("对比结束", "until", shift(from, -1), "date") +
      '</div></details><div id="insights" aria-live="polite"></div>',
    "按所选日期分析",
    draw,
  );
  const panel = document.querySelector("#insights");
  let job;
  async function draw(v) {
    const { from, to, before, until } = v;
    check(
      [from, to, before, until].every(validDate) &&
        from >= "1001-01-01" &&
        to <= "9998-12-31" &&
        to >= from &&
        until >= before &&
        Date.parse(to) - Date.parse(from) <= 366 * 86400000,
      "请选择不超过一年的有效日期范围",
    );
    job?.terminate();
    const worker = (job = new Worker("./analysis-worker.js", {
      type: "module",
    }));
    panel.textContent = "正在本机汇总…";
    worker.onerror = () => {
      worker.terminate();
      panel.textContent = "分析失败，请重试";
    };
    worker.onmessage = ({ data }) => {
      worker.terminate();
      if (!panel.isConnected || worker !== job) return;
      if (data.error) {
        panel.textContent = "汇总失败，请检查金额范围";
        return;
      }
      const {
        t,
        previous,
        last,
        daily,
        best,
        aging,
        channels,
        review,
        peak,
        count,
        unmatched,
      } = data;
      const delta = (b) =>
        b ? (((t.income - b) * 100) / b).toFixed(1) + "%" : "基期无收入";
      const lines = [
        from + " 至 " + to,
        "共 " + count + " 笔 · 结余 ¥" + money(t.net),
        "收入 ¥" + money(t.income),
        "支出 ¥" + money(t.expense),
        "收入同比 " + delta(last.income),
        "较对比期 " + delta(previous.income),
        before + " 至 " + until,
        "结余变化 ¥" + money(t.net - previous.net),
        "收入变化 " + money(t.income - previous.income),
        "支出变化 " + money(t.expense - previous.expense),
      ];
      if (t.income)
        lines.push(
          "有流水的日子里，周" + "日一二三四五六"[best[0]] + "平均收入最高",
          peak[0] +
            " 收入最高，占 " +
            ((100 * peak[1][0]) / t.income).toFixed(1) +
            "%",
        );
      lines.push(
        "期末未退押金 · 按收取天数",
        "不足 7 天　¥" + money(aging[0]),
        "7 至 29 天　¥" + money(aging[1]),
        "30 天及以上　¥" + money(aging[2]),
        "待复核或未对平 " + review + " 天",
      );
      if (unmatched)
        lines.push("另有 " + unmatched + " 笔未关联退款，押金需核实");
      const variation = t.net - previous.net,
        inc = t.income - previous.income,
        cost = t.expense - previous.expense;
      if (variation)
        lines.splice(
          8,
          0,
          "结余" +
            (variation > 0 ? "增加" : "减少") +
            "主要来自" +
            (Math.abs(inc) >= Math.abs(cost)
              ? "收入" + (inc > 0 ? "增长" : "下降")
              : "支出" + (cost > 0 ? "增长" : "下降")),
        );
      const days = new Map(daily),
        max = Math.max(1, ...daily.flatMap(([, v]) => v));
      let calendar = "",
        month = "",
        bars = "";
      for (let d = from; d <= to; d = shift(d, 1)) {
        if (month !== d.slice(0, 7)) {
          month = d.slice(0, 7);
          calendar +=
            (calendar ? "</div>" : "") +
            "<h4>" +
            month +
            "</h4><div class='heat15'>" +
            [..."一二三四五六日"]
              .map((x) => "<small>" + x + "</small>")
              .join("") +
            "<i></i>".repeat((dt(d).getDay() + 6) % 7);
        }
        const [income, expense] = days.get(d) || [0, 0];
        bars +=
          '<span title="' +
          d +
          '"><i style="height:' +
          (100 * income) / max +
          '%"></i><i style="height:' +
          (100 * expense) / max +
          '%"></i></span>';
        calendar +=
          '<button type="button" data-date="' +
          d +
          '" style="--level:' +
          Math.round(
            !income && !expense
              ? 0
              : 18 + (60 * Math.max(income, expense)) / max,
          ) +
          "%;--tone:" +
          (income >= expense ? "#61bca7" : "#f08b83") +
          '" aria-label="' +
          d +
          " 收入 " +
          money(income) +
          " 支出 " +
          money(expense) +
          '">' +
          Number(d.slice(-2)) +
          "</button>";
      }
      panel.innerHTML =
        '<section class="story15">' +
        lines
          .map((l, i) => (i === 1 ? "<h3>" + l + "</h3>" : "<p>" + l + "</p>"))
          .join("") +
        "</section><h3>收入渠道</h3>" +
        channels
          .map(
            ([m, n]) =>
              "<p>" +
              esc(m) +
              " · " +
              money(n) +
              "　" +
              ((100 * n) / t.income).toFixed(1) +
              "%</p>",
          )
          .join("") +
        '<h3>每日收支</h3><small>从左到右按日期排列，绿为收入，红为支出。</small><div class="bars15" aria-hidden="true">' +
        bars +
        '</div><small>日历按较高一项着色，颜色越深金额越大。点日期查看。</small><p id="trend15" role="status"></p>' +
        calendar +
        '</div><p>分享图不含渠道名、备注或票据，金额可见。</p><button type="button" id="picture15" class="secondary">生成总结长图</button>';
      panel.onclick = (e) => {
        if (e.target.dataset.date)
          panel.querySelector("#trend15").textContent =
            e.target.getAttribute("aria-label");
      };
      panel.querySelector("#picture15").onclick = () =>
        run(async () => {
          const c = document.createElement("canvas");
          c.width = 960;
          c.height = 300 + lines.length * 78;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff5ed";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.fillStyle = "#9d404c";
          ctx.font = "bold 52px sans-serif";
          ctx.fillText("小妍账本  /  收支手记", 76, 112);
          lines.forEach((l, i) => {
            ctx.font = i === 1 ? "bold 46px sans-serif" : "36px sans-serif";
            ctx.fillStyle = i === 1 ? "#9d404c" : "#563c39";
            ctx.fillText(l, 76, 218 + i * 78, 810);
          });
          await download(
            await new Promise((r) => c.toBlob(r)),
            "收支手记-" + from + ".png",
          );
        });
    };
    worker.postMessage({
      ...v,
      closes: profile.closes,
      rows: rows.map(({ date, id, parent, split, type, fen, method }) => ({
        date,
        id,
        parent,
        split,
        type,
        fen,
        method,
      })),
    });
  }
  return draw({ from, to: end, before, until: shift(from, -1) });
}
