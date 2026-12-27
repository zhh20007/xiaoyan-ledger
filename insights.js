import { btn, esc, field, shift, dt } from "./ui.js";
import { check, validDate, kinds } from "./ledger.js";
import { journalImage } from "./journal-image.js";
import { state } from "./work.js";
const pct = (n, b) => (b ? (((n - b) * 100) / b).toFixed(1) + "%" : "基期为零");
const row = (label, value) =>
  '<div class="stat151"><span>' + label + "</span><b>" + value + "</b></div>";
const group = (heading, body) =>
  '<section class="sheet151"><h3>' + heading + "</h3>" + body + "</section>";
const dateButton = (d, text) =>
  '<button class="date151" type="button" data-date="' +
  d +
  '">' +
  text +
  "</button>";
function heatmap(days, from, to, money) {
  const max = Math.max(
    1,
    ...[...days.values()].map((v) => Math.max(v[0], v[1])),
  );
  let html = "",
    month = "";
  for (let d = from; d <= to; d = shift(d, 1)) {
    if (month !== d.slice(0, 7)) {
      month = d.slice(0, 7);
      html +=
        (html ? "</div>" : "") +
        "<h4>" +
        month +
        "</h4><div class='heat15'>" +
        [..."一二三四五六日"].map((x) => "<small>" + x + "</small>").join("") +
        "<i></i>".repeat((dt(d).getDay() + 6) % 7);
    }
    const [income, expense, deposit, count] = days.get(d) || [0, 0, 0, 0];
    const tint =
      income || expense
        ? income >= expense
          ? "#61bca7"
          : "#f08b83"
        : "#dfb85a";
    const level = count
      ? Math.round(20 + (50 * Math.max(income, expense)) / max)
      : 0;
    html +=
      '<button type="button" data-date="' +
      d +
      '" style="--level:' +
      level +
      "%;--tone:" +
      tint +
      '" aria-label="' +
      d +
      " 收入 " +
      money(income) +
      " 支出 " +
      money(expense) +
      " 暂收净额 " +
      money(deposit) +
      '">' +
      Number(d.slice(-2)) +
      "</button>";
  }
  return html + "</div>";
}
function trendView({ trend, monthly }, money) {
  const max = Math.max(1, ...trend.flatMap(([, v]) => v));
  return group(
    monthly ? "逐月收支" : "每日收支",
    '<small class="key151">收入　<i></i>支出</small><div class="bars15" aria-hidden="true">' +
      trend
        .map(
          ([d, [inc, exp]]) =>
            '<span title="' +
            d +
            '"><i style="height:' +
            (inc * 100) / max +
            '%"></i><i style="height:' +
            (exp * 100) / max +
            '%"></i></span>',
        )
        .join("") +
      '</div><div class="axis151"><small>' +
      trend[0][0] +
      "</small><small>" +
      trend.at(-1)[0] +
      "</small></div><details><summary>查看逐" +
      (monthly ? "月" : "日") +
      "数字</summary>" +
      trend
        .map(([d, [i, e]]) => row(d, "收 " + money(i) + " / 支 " + money(e)))
        .join("") +
      "</details>",
  );
}
export function insights(
  { date, rows, profile, money, formPage, download, run },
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
    '<div class="modes151">' +
      btn("insight:month", "月度总结", year ? "" : "selected151") +
      btn("insight:year", "年度报告", year ? "selected151" : "") +
      '</div><details class="range151"><summary>自定义日期与对比期</summary><div class="pair">' +
      field("开始", "from", from, "date", "required") +
      field("结束", "to", end, "date", "required") +
      field("对比开始", "before", before, "date", "required") +
      field("对比结束", "until", shift(from, -1), "date", "required") +
      '</div></details><div id="insights" aria-live="polite"></div>',
    "按所选日期分析",
    draw,
  );
  const panel = document.querySelector("#insights"),
    form = panel.closest("form"),
    range = form.querySelector(".range151");
  range.append(form.lastElementChild);
  let job;
  const signed = (n) => (n > 0 ? "+" : "") + money(n);
  async function draw(v) {
    const { from, to, before, until } = v;
    check(
      [from, to, before, until].every(validDate) &&
        from >= "1001-01-01" &&
        to <= "9998-12-31" &&
        to >= from &&
        until >= before &&
        Date.parse(to) - Date.parse(from) < 366 * 86400000 &&
        Date.parse(until) - Date.parse(before) < 366 * 86400000,
      "请选择起止有序、每段不超过 366 天的日期",
    );
    const custom = range.open;
    if (custom)
      form
        .querySelectorAll(".modes151 button")
        .forEach((el) => el.classList.remove("selected151"));
    range.open = false;
    const title = custom ? "自选报告" : year ? "年度报告" : "月度总结";
    job?.terminate();
    const worker = (job = new Worker("./analysis-worker.js", {
      type: "module",
    }));
    panel.textContent = "正在本机汇总…";
    worker.onerror = () => {
      worker.terminate();
      if (worker === job) panel.textContent = "分析失败，请重试";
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
        pending,
        peak,
        count,
        unmatched,
        anomalies,
        drivers,
        netChange,
        counts,
        held,
      } = data;
      const days = new Map(daily),
        nHeld = counts.reduce((a, b) => a + b, 0);
      const comparison =
        "<small>对比 " +
        before +
        " 至 " +
        until +
        "</small>" +
        row("结余变化", signed(netChange)) +
        ["income", "expense"]
          .map(
            (k) =>
              row(
                kinds[k] + "变化",
                signed(t[k] - previous[k]) + " · " + pct(t[k], previous[k]),
              ) + row(kinds[k] + "同比", pct(t[k], last[k])),
          )
          .join("") +
        "<small>同比取上年对应日期。基期为零时不计算比例。</small>";
      const story =
        '<section class="story15 hero151"><small>' +
        title +
        "　" +
        from +
        " 至 " +
        to +
        "</small><h3>结余 ¥" +
        money(t.net) +
        '</h3><div class="pair"><div>收入<b>' +
        money(t.income) +
        "</b></div><div>支出<b>" +
        money(t.expense) +
        "</b></div></div><p>" +
        count +
        " 笔 · " +
        daily.length +
        " 天有流水 · 暂收净额 " +
        money(t.deposit) +
        "</p></section>";
      const highlights =
        peak && t.income
          ? "<p>" +
            peak[0] +
            " 收入最高，占本期 " +
            ((100 * peak[1][0]) / t.income).toFixed(1) +
            "%。有流水的日子里，周" +
            "日一二三四五六"[best[0]] +
            "平均收入最高，来自 " +
            best[2] +
            " 天的记录。</p>"
          : "<p>所选期间暂无收入记录。</p>";
      const reasons = drivers.length
        ? "<h4>哪些事项影响了结余</h4><small>按变化幅度列出前五项，支出增加会减少结余。</small>" +
          drivers
            .map(
              (x) =>
                "<details><summary>" +
                esc(x.item) +
                " · " +
                kinds[x.type] +
                "　" +
                signed(x.effect) +
                "</summary>" +
                row("对比期 → 本期", money(x.then) + " → " + money(x.now)) +
                "</details>",
            )
            .join("")
        : "<p>与对比期相比，各事项收支没有变化。</p>";
      const alerts = anomalies.length
        ? "<p>以下日期的收支波动较大，点开可查原账。</p>" +
          anomalies
            .slice(0, 12)
            .map((x) =>
              dateButton(
                x.date,
                x.date +
                  " · " +
                  x.kind +
                  " " +
                  money(x.amount) +
                  "，是中位数的 " +
                  x.ratio.toFixed(1) +
                  " 倍 ›",
              ),
            )
            .join("")
        : "<p>没有达到提示条件的日期。</p>";
      const explanation =
        "<details><summary>波动提示怎么计算</summary><p>收入和支出分开统计，至少需要 5 个有该类金额的日期。达到中位数的 3 倍且超过中位数加 3 倍绝对偏差中位数时，列出偏离最大的 12 项。节假日等也可能有正常高峰。</p></details>";
      const outstanding = ["不足 7 天", "7 至 29 天", "30 天及以上"]
        .map((l, i) => row(l, counts[i] + " 笔 · " + money(aging[i])))
        .join("");
      const dates = (label, items) =>
        "<details><summary>" +
        label +
        " · " +
        items.length +
        " 天</summary>" +
        items.map((d) => dateButton(d, d + "　查看流水 ›")).join("") +
        "</details>";
      const channelList = channels
        .map(
          ([m, n]) =>
            row(
              esc(m),
              money(n) + " · " + ((100 * n) / t.income).toFixed(1) + "%",
            ) +
            '<div class="meter151"><i style="width:' +
            (100 * n) / t.income +
            '%"></i></div>',
        )
        .join("");
      panel.innerHTML =
        story +
        '<div class="links151"><button type="button" data-section="risk151">波动 ' +
        anomalies.length +
        '</button><button type="button" data-section="held151">未退 ' +
        nHeld +
        '</button><button type="button" data-section="review151">复核 ' +
        review.length +
        '</button></div><div id="focus151"></div>' +
        group("收支变化", comparison + highlights + reasons) +
        trendView(data, money) +
        '<div id="risk151">' +
        group("异常波动", alerts + explanation) +
        "</div>" +
        group("收入渠道", channelList || "<p>暂无收入渠道。</p>") +
        '<div id="held151">' +
        group(
          "期末未退押金",
          row("合计", nHeld + " 笔 · ¥" + money(held)) +
            outstanding +
            (unmatched
              ? "<p>另有 " + unmatched + " 笔未关联退款，余额需核实。</p>"
              : "") +
            "<small>按截止日计算，包含以前收取、期末仍未退清的押金。</small>",
        ) +
        "</div>" +
        '<div id="review151">' +
        group(
          "日结核对",
          dates("待复核或有差额", review) + dates("有流水未日结", pending),
        ) +
        "</div>" +
        group(
          "收支日历",
          "<small>绿为收入较高，红为支出较高，黄为仅有押金收退。点日期查看原账。</small>" +
            heatmap(days, from, to, money),
        ) +
        '<p>分享图包含汇总金额，隐藏事项、渠道名称、备注和票据。</p><button type="button" id="picture15" class="secondary">生成总结长图</button>';
      let activeDay = "",
        limit = 0;
      panel.onclick = (e) => {
        const target = e.target.closest("button");
        if (!target) return;
        if (target.dataset.section)
          return panel
            .querySelector("#" + target.dataset.section)
            .scrollIntoView({ block: "start" });
        const d = target.dataset.date;
        if (!d) return;
        limit = d === activeDay && target.dataset.more ? limit + 25 : 25;
        activeDay = d;
        const [inc, exp, deposit] = days.get(d) || [0, 0, 0];
        const list = rows.filter((r) => r.date === d);
        const focus = panel.querySelector("#focus151");
        focus.innerHTML = group(
          d + " · " + state(profile.closes[d]),
          row("收入 / 支出", money(inc) + " / " + money(exp)) +
            row("暂收净额", money(deposit)) +
            list
              .slice(0, limit)
              .map((r) =>
                btn(
                  "row:" + r.id,
                  esc(r.time + " " + r.item) +
                    "　" +
                    kinds[r.type] +
                    " " +
                    money(r.fen) +
                    " ›",
                  "date151",
                ),
              )
              .join("") +
            (list.length > limit
              ? '<button type="button" class="text" data-more="yes" data-date="' +
                d +
                '">继续查看 · ' +
                limit +
                " / " +
                list.length +
                "</button>"
              : "") +
            (list.length ? "" : "<p>当天没有流水。</p>"),
        );
        focus.scrollIntoView({ block: "start" });
      };
      panel.querySelector("#picture15").onclick = () =>
        run(async () => {
          const file = await journalImage(data, v, money, title);
          if (panel.isConnected)
            await download(file, "收支手记-" + from + ".png");
        });
    };
    worker.postMessage({
      ...v,
      closes: profile.closes,
      rows: rows.map(
        ({ date, id, parent, split, type, fen, method, item }) => ({
          date,
          id,
          parent,
          split,
          type,
          fen,
          method,
          item,
        }),
      ),
    });
  }
  return draw({ from, to: end, before, until: shift(from, -1) });
}
