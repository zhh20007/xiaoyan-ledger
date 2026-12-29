import { trace } from "./assistant.js";
import { $, today, esc, btn, line, field, tabs } from "./ui.js";
import { check, cents, kinds, totals } from "./ledger.js";
import { excel, reconcile, due } from "./tools.js";
import {
  balanced,
  carry,
  staleFrom,
  state,
  deposits,
  warnings,
  reportData,
} from "./work.js";
import { billFile, recheckBills, billSnapshot } from "./bills.js";
import { pdf, display } from "./paper.js";
import { cat, celebrate } from "./companion.js";
import { card } from "./report.js";

let report;
const types = [
  "每日收支交接",
  "月度收支汇总",
  "收费项目明细",
  "收款渠道汇总",
  "押金收退明细",
  "月度差额与异常",
  "未退押金清单",
];
const signed = (n) => (n / 100).toFixed(2);
export function desk({
  date,
  rows,
  profile,
  idx,
  money,
  summary,
  formPage,
  modal,
  render,
  toast,
  save,
  download,
  review,
  editor,
  goDay,
}) {
  let closes = profile.closes;
  const month = date.slice(0, 7);
  function clues(day, c) {
    if (!c || c.stale || balanced(c)) return "";
    const hits = trace(day, c.lines);
    return (
      '<section class="trace15"><h3>差额线索</h3><small>仅供排查，修改后请重新核对日结。</small>' +
      hits
        .map(
          ({ r, to, next, other, label, gap, reason }, i) =>
            "<p><b>候选 " +
            (i + 1) +
            " · " +
            label +
            "</b><br>" +
            esc(r.time + " " + r.item + " · " + r.method) +
            " " +
            money(r.fen) +
            (to
              ? " → " + esc(to) + "，两边差额均归零"
              : next
                ? " → " + money(next) + "，本渠道差额归零"
                : " · 渠道差额 " + money(gap)) +
            "<br><small>" +
            esc(reason) +
            "</small>" +
            "</p>" +
            btn("row:" + r.id, "查看原账", "text") +
            (other
              ? btn("row:" + other.id, "另一笔 · " + esc(other.item), "text")
              : "") +
            (to || next ? btn("fix15:" + r.id, "预览修改", "secondary") : ""),
        )
        .join("") +
      (hits.length
        ? ""
        : "<p>未找到明确候选，请核对期初、漏记与拆分收款。</p>") +
      "</section>"
    );
  }
  function daily(d = date) {
    const day = idx.days.get(d) || [],
      prev = carry(closes, d, rows),
      old = closes[d];
    const sums = new Map(reconcile(day));
    if (!sums.has("现金")) sums.set("现金", 0);
    for (const l of old?.lines || [])
      if (!sums.has(l.method)) sums.set(l.method, 0);
    const opening =
      old && !old.stale ? old.opening : (prev?.fen ?? old?.opening ?? 0);
    const exportLines = (c) => [
      ["现金期初", c.opening],
      ...c.lines.flatMap(({ method, actual, expected }) => [
        [method + " 应有", expected],
        [method + " 实际", actual],
        [method + " 差额", actual - expected],
      ]),
    ];
    let diff = old && !old.stale ? exportLines(old) : [];
    formPage(
      "日结 · " + d,
      summary(totals(day)) +
        btn("deskHistory", "日结历史 · " + state(old), "text") +
        (old
          ? "<details><summary>查看上次核对数据</summary><p>期初现金 " +
            money(old.opening) +
            "</p>" +
            old.lines
              .map(
                (l) =>
                  "<p>" +
                  esc(l.method) +
                  " · 应有 " +
                  money(l.expected) +
                  " / 实际 " +
                  money(l.actual) +
                  "</p>",
              )
              .join("") +
            "</details>"
          : "") +
        (old && !old.stale
          ? "<p>已填入上次日结的数据。其他渠道填实际净增加额。</p>"
          : prev
            ? "<p>沿用 " + prev.prev + " 实点现金，可按交接情况调整。</p>"
            : "<p>无可用结转，请核实期初现金。其他渠道填净增加额，减少时用负数。</p>") +
        field(
          "现金期初（元）",
          "opening",
          signed(opening),
          "text",
          'required inputmode="decimal"',
        ) +
        '<p id="cashHint"></p>' +
        [...sums]
          .map(([method, n], i) => {
            const last = old?.lines.find((l) => l.method === method);
            return field(
              method === "现金"
                ? "现金实点余额"
                : method + " · 应净增 " + money(n),
              "n" + i,
              last ? signed(last.actual) : "",
              "text",
              'required placeholder="' +
                (method === "现金" ? "清点后填入" : "实际净额") +
                '"',
            );
          })
          .join("") +
        '<div id="extraMethods"></div>' +
        btn("addChannel", "＋ 核对未记入的渠道", "text") +
        '<div id="diff" role="status">' +
        clues(day, old) +
        "</div>" +
        btn("dailyImage", "保存对账单", "text"),
      "核对并保存日结",
      async (v) => {
        const initial = cents(v.opening);
        check(initial >= 0, "期初现金不能为负");
        const lines = [...sums].map(([method, n], i) => {
          const actual = cents(v["n" + i]),
            expected = n + (method === "现金" ? initial : 0);
          check(method !== "现金" || actual >= 0, "实点现金不能为负");
          check(
            [expected, actual - expected].every(Number.isSafeInteger),
            "金额超出范围",
          );
          return { method, actual, expected };
        });
        const c = { opening: initial, lines, stale: false };
        const next =
          JSON.stringify(c) === JSON.stringify(closes[d])
            ? closes
            : staleFrom(closes, d);
        await save(
          {
            profile: { ...profile, closes: { ...next, [d]: c } },
            balanced: balanced(c) ? d : null,
          },
          false,
          "closing",
        );
        closes = { ...next, [d]: c };
        render();
        if (!$("#diff")) return;
        $("#sheet [data-a=deskHistory]").textContent = "日结历史 · " + state(c);
        diff = exportLines(c);
        $("#diff").innerHTML =
          lines
            .map(({ method, actual, expected }) => {
              const delta = actual - expected;
              const hits = day.filter((r) =>
                (r.split.length ? r.split : [r]).some(
                  (p) =>
                    p.method === method && Math.abs(p.fen) === Math.abs(delta),
                ),
              );
              return (
                "<p>" +
                esc(method) +
                " · " +
                (delta
                  ? "差额 " +
                    money(delta) +
                    "，请检查漏记或重复" +
                    (hits.length
                      ? "。同渠道同额 " +
                        hits.map((r) => esc(r.item)).join("、")
                      : "")
                  : "金额相符") +
                "</p>"
              );
            })
            .join("") +
          (balanced(c)
            ? !profile.workMode && !profile.hideCat && d === today()
              ? '<div class="mail closing">' +
                cat(5) +
                '<div aria-hidden="true" class="booklet">♥</div>' +
                "<h3>账本合上啦，今天辛苦了。</h3>" +
                btn("letter", "拆一封下班信", "text") +
                btn("world:goodnight", "小猫送来的信", "text") +
                "</div>"
              : "<p>日结已对平</p>"
            : "<p>差额已保存，请复核。</p>" +
              btn("deskAudit", "排查异常", "text") +
              clues(day, c));
        if (balanced(c)) {
          $("#diff").insertAdjacentHTML(
            "beforeend",
            btn("hub:end", "继续收工检查", "secondary"),
          );
          celebrate(profile);
        }
        $("#diff").scrollIntoView({ block: "nearest" });
      },
    );
    function hint() {
      try {
        $("#cashHint").textContent =
          "现金净增 " +
          money(sums.get("现金")) +
          " · 应有 " +
          money(cents($("#sheet [name=opening]").value) + sums.get("现金"));
      } catch {
        $("#cashHint").textContent = "请核实期初金额";
      }
    }
    hint();
    $("[data-a=addChannel]").onclick = () => {
      const method = prompt("填写需要核对的渠道，如微信、支付宝")?.trim();
      if (!method) return;
      if (method.length > 60 || sums.has(method))
        return toast("渠道名称过长或已存在");
      $("#extraMethods").insertAdjacentHTML(
        "beforeend",
        field(
          method + " · 应净增 0.00",
          "n" + sums.size,
          "",
          "text",
          "required",
        ),
      );
      sums.set(method, 0);
      $("#sheet").oninput();
    };
    $("#sheet").oninput = () => {
      hint();
      diff = [];
      $("#diff").innerHTML = "";
    };
    $("[data-a=dailyImage]").onclick = async () => {
      if (!diff.length) return toast("请先核对并保存日结，再导出对账单");
      try {
        await download(await card(day, d, money, diff), "日结-" + d + ".png");
      } catch {
        toast("暂时无法保存，请重试");
      }
    };
  }
  function history() {
    modal(
      "日结历史",
      "<p>修改旧账后，从该日起的日结需重新核对。点击日期查看或重新清点。</p>" +
        (Object.keys(closes)
          .sort()
          .reverse()
          .map((d) =>
            line(
              "deskDay:" + d,
              "calendar-check",
              d + " · " + state(closes[d]),
              closes[d].lines
                .map((l) => l.method + " 差额 " + money(l.actual - l.expected))
                .join(" / "),
            ),
          )
          .join("") || "<p>还没有日结记录</p>"),
    );
  }
  function deposit(filter = "open") {
    const { list, unmatched } = deposits(rows, today()),
      sum = list.reduce((n, x) => n + x.left, 0);
    const view = list.filter(
      (x) =>
        filter === "all" ||
        (filter === "open"
          ? x.left
          : filter === "part"
            ? x.left && x.returned
            : !x.left),
    );
    modal(
      "押金管理",
      '<div class="total">未退合计 <b>¥ ' +
        money(sum) +
        "</b></div><p>已退 " +
        money(list.reduce((n, x) => n + x.returned, 0)) +
        " · 按收取时间从早到晚排列</p>" +
        (unmatched.length
          ? "<p>另有 " +
            unmatched.length +
            " 笔无关联退款，合计 " +
            money(-totals(unmatched).deposit) +
            "，未抵扣上方余额。请核实旧账。</p>"
          : "") +
        tabs(
          "deskDeposit",
          { open: "待退", part: "部分退", done: "已退清", all: "全部" },
          filter,
        ) +
        btn("deskReport:6", "导出未退清单", "text") +
        (view
          .map(({ r, returned, left, days }) =>
            line(
              "row:" + r.id,
              "wallet",
              esc(r.item) + " · 余 " + money(left),
              r.date +
                " · " +
                (days < 0 ? "未来记录" : days + " 天") +
                " · 收 " +
                money(r.fen) +
                " / 退 " +
                money(returned),
            ),
          )
          .join("") || "<p>没有符合条件的押金</p>"),
    );
  }
  function audit() {
    const alerts = warnings(rows),
      missing = due(profile.plans, rows, today()),
      days = Object.keys(closes).filter((d) => !balanced(closes[d]));
    modal(
      "查错与补记",
      "<p>同日同额和偏离同类中位数 5 倍及以上的记录仅供核查。可导入账单检查漏记。</p>" +
        btn("deskBills", "微信 / 支付宝对账", "secondary") +
        days
          .map((d) =>
            line("deskDay:" + d, "calendar-check", d, state(closes[d])),
          )
          .join("") +
        missing
          .map((p) =>
            line(
              "use:" + profile.plans.indexOf(p),
              "clock-3",
              "到期未记 · " + esc(p.item),
            ),
          )
          .join("") +
        alerts
          .map(([r, msg]) =>
            line(
              "row:" + r.id,
              "receipt-text",
              esc(r.item) + " · " + money(r.fen),
              r.date + " " + msg,
            ),
          )
          .join("") +
        (!days.length && !missing.length && !alerts.length
          ? "<p>暂未发现上述异常</p>"
          : ""),
    );
  }
  function bills() {
    formPage(
      "导入交易账单",
      '<p>选择微信或支付宝导出并解压的 CSV 或 XLSX。仅在本机核对。请先确认来源和账单日期范围。</p><label>来源<select name="source"><option>微信</option><option>支付宝</option></select></label><label>交易明细<input name="file" type="file" accept=".csv,.xlsx" required></label>',
      "开始比对",
      async (v, f) => {
        const result = await billFile(v.file, v.source, rows);
        if (!f.isConnected) return;
        billPreview(result);
      },
    );
  }
  function billPreview(imported, page = 0) {
    const { entries, skipped, unmatched } = imported;
    const skippedCount = imported.skippedCount ?? skipped.length;
    const progress = (imported.progressState ||= {
      id: imported.progressId || crypto.randomUUID(),
      saving: false,
    });
    const start = page * 50;
    const capture = () => {
      for (const input of document.querySelectorAll('#sheet [name="pick"]'))
        entries[+input.value].picked = input.checked;
    };
    const dates = entries.map((e) => e.date).sort(),
      rest = unmatched.filter(([d]) => d >= dates[0] && d <= dates.at(-1));
    const count = entries.filter((e) => e.matched).length;
    const lookup = new Map(rows.map((r) => [r.id, r]));
    const describe = (e) =>
      (e.candidates || [])
        .map((id) => lookup.get(id))
        .filter(Boolean)
        .map((r) => [r.time, r.item, money(r.fen)].join(" "))
        .join("、");
    formPage(
      "账单比对",
      "<p>可能匹配 " +
        count +
        " 笔 · 可能漏记 " +
        (entries.length - count) +
        " 笔 · 跳过 " +
        skippedCount +
        " 行。按日期、渠道、方向和金额逐一匹配，仅供参考。请选择需补记的交易，最多 50 笔。</p>" +
        '<button type="button" class="secondary" id="record16">保存进度（最多 500 笔，较大账单存摘要）</button>' +
        '<p role="status">显示第 ' +
        (entries.length ? start + 1 : 0) +
        " 至 " +
        Math.min(start + 50, entries.length) +
        " 笔，共 " +
        entries.length +
        " 笔。翻页会保留勾选。</p>" +
        (page
          ? '<button type="button" class="secondary" id="billPrev18">上一页</button>'
          : "") +
        (start + 50 < entries.length
          ? '<button type="button" class="secondary" id="billNext18">下一页</button>'
          : "") +
        "<details><summary>账本单边记录与跳过原因</summary><p>仅列明细起止日期内未配对的本机记录。</p>" +
        rest
          .map(
            ([d, t, n, k]) =>
              "<p>" + d + " " + kinds[t] + " " + money(+n) + " × " + k + "</p>",
          )
          .join("") +
        skipped.map((s) => "<p>" + esc(s) + "</p>").join("") +
        (skippedCount > skipped.length
          ? "<p>原进度跳过 " + skippedCount + " 行，详细原因请核对原账单。</p>"
          : "") +
        "</details>" +
        entries
          .slice(start, start + 50)
          .map(
            (e, i) =>
              '<label class="pick"><input type="checkbox" name="pick" value="' +
              (start + i) +
              (e.picked ? '" checked><span>' : '"><span>') +
              esc(e.line) +
              " · " +
              esc(e.item) +
              "<small>" +
              (e.ambiguous
                ? e.candidates?.length
                  ? "候选有歧义，需人工核对"
                  : "未配对，需人工核对"
                : e.matched
                  ? "可能已记"
                  : "可能漏记") +
              esc(" " + e.time + " " + e.evidence + " " + e.reference) +
              (e.candidates?.length
                ? "<br>本机候选 " +
                  esc(describe(e) || "原记录已改变，请重新导入")
                : "") +
              "</small></span></label>",
          )
          .join(""),
      "核对选中记录",
      (_, f) => {
        check(!progress.saving, "正在保存进度，请稍候");
        capture();
        const chosen = entries.filter((entry) => entry.picked);
        check(
          chosen.length && chosen.length <= 50,
          "请选择 1 到 50 笔；可分批核对",
        );
        if (
          chosen.some((e) => e.matched || e.ambiguous) &&
          !confirm("包含可能已记的交易，继续核对吗？")
        )
          return;

        review(chosen);
      },
    );
    if ($("#billPrev18"))
      $("#billPrev18").onclick = () => {
        capture();
        billPreview(imported, page - 1);
      };
    if ($("#billNext18"))
      $("#billNext18").onclick = () => {
        capture();
        billPreview(imported, page + 1);
      };
    progress.button = $("#record16");
    progress.button.disabled = progress.saving;
    progress.button.onclick = async (e) => {
      const button = e.currentTarget;
      if (progress.saving) return;
      progress.saving = true;
      button.disabled = true;
      capture();
      const snapshot = billSnapshot(entries);
      const op = {
        ...(snapshot && snapshot.length <= 120000 ? { snapshot } : {}),
        kind: "对账",
        name: (dates[0] || "") + " 至 " + (dates.at(-1) || ""),
        date: today(),
        fen: 0,
        id: progress.id,
        matches: count,
        missing: entries.length - count,
        ambiguous: entries.filter((x) => x.ambiguous).length,
        skipped: skippedCount,
      };
      try {
        const nextProfile = {
          ...profile,
          ops: [
            op,
            ...(profile.ops || []).filter((previous) => previous.id !== op.id),
          ],
        };
        await save({
          profile: nextProfile,
        });
        profile = nextProfile;
        render();
        toast(
          op.snapshot
            ? "已保存本次选择，可从安全检查继续"
            : "本次仅保存摘要，请缩短账单日期范围后继续核对",
        );
      } catch (err) {
        toast(err.message);
      } finally {
        progress.saving = false;
        progress.button.disabled = false;
      }
    };
  }
  function reports() {
    modal(
      "工作报表",
      "<p>当前月份 " +
        month +
        " · 预览后可打印、保存 PDF 或 Excel。未退押金使用全账余额。</p>" +
        types
          .map((t, i) => line("deskReport:" + i, "file-spreadsheet", t))
          .join(""),
    );
  }
  function preview(i, hide = true) {
    const kind = types[i],
      scope = i === 6 ? "全账 · " + today() : i === 0 ? date : month;
    const rs = i === 6 ? rows : rows.filter((r) => r.date.startsWith(scope));
    const daily = Object.fromEntries(
      Object.entries(closes).filter(([d]) => d.startsWith(scope)),
    );
    const table = reportData(kind, rs, daily, today(), hide);
    if (i === 6) {
      const { unmatched } = deposits(rs, today());
      if (unmatched.length)
        table.push([
          "历史退款",
          "未关联，未抵扣",
          "",
          "",
          totals(unmatched).deposit / 100,
          "",
        ]);
    }
    const subtitle =
      scope +
      "  /  " +
      (table.length - 1) +
      " 行  /  " +
      (hide ? "已隐藏事项" : "含事项名称");
    report = { kind, scope, subtitle, table };
    modal(
      "报表预览",
      '<div class="exports">' +
        btn("deskPDF", "保存 PDF") +
        btn("deskExcel", "Excel") +
        btn("deskPrint", "A4 打印") +
        "</div>" +
        btn(
          "deskPrivacy:" + i,
          hide ? "显示事项和渠道名称" : "隐藏事项和渠道名称",
          "text",
        ) +
        "<p>不含备注、附件和私信。默认隐藏事项和自定义渠道名称。表格可横向滑动。</p>" +
        '<article id="paper"><h2>' +
        kind +
        "</h2><p>" +
        subtitle +
        ' · 单位为元</p><div class="gridScroll"><table><thead><tr>' +
        table[0].map((s) => "<th>" + esc(s) + "</th>").join("") +
        "</tr></thead><tbody>" +
        table
          .slice(1)
          .map(
            (row) =>
              "<tr>" +
              row.map((v) => "<td>" + esc(display(v)) + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table></div>" +
        (table.length === 1 ? "<p>本期暂无记录</p>" : "") +
        "</article>",
    );
    $("#paper").dataset.hidden = String(hide);
  }
  function yearbook(y) {
    const rs = rows.filter((r) => r.date.startsWith(y)),
      days = new Set(rs.map((r) => r.date));
    const n = Object.entries(closes).filter(
      ([d, c]) => d.startsWith(y) && balanced(c),
    ).length;
    const years = [
      ...new Set([today().slice(0, 4), ...rows.map((r) => r.date.slice(0, 4))]),
    ]
      .sort()
      .reverse();
    modal(
      "小妍的年度回忆",
      '<div class="chips">' +
        years
          .map((k) => btn("deskYear:" + k, k, k === y ? "choice" : ""))
          .join("") +
        '</div><div class="mail">' +
        cat(7) +
        "<h3>" +
        y +
        " · 和你一起翻过 " +
        days.size +
        " 天</h3><p>记下 " +
        rs.length +
        " 笔，完成 " +
        n +
        " 天日结。每一次认真，都值得收藏。</p></div>" +
        Array.from({ length: 12 }, (_, i) => {
          const m = y + "-" + String(i + 1).padStart(2, "0"),
            list = idx.months.get(m) || [];
          return list.length
            ? '<p class="spread"><b>' +
                (i + 1) +
                " 月</b> " +
                new Set(list.map((r) => r.date)).size +
                " 个记账日 · " +
                list.length +
                " 笔</p>"
            : "";
        }).join("") +
        btn("deskCard:" + y, "保存年度纪念卡（含金额）", "secondary"),
    );
  }
  return async (a, v) => {
    switch (a) {
      case "daily":
        return daily();
      case "deskHistory":
        return history();
      case "deskDay":
        goDay(v);
        return daily(v);
      case "deskDeposit":
        return deposit(v || "open");
      case "deskAudit":
        return audit();
      case "deskContinue": {
        const op = profile.ops?.find((x) => x.id === v && x.kind === "对账");
        check(op?.snapshot);
        if (
          !confirm(
            "将按当前流水重新比对，并保留上次选择。请核实每笔交易，避免重复补记。",
          )
        )
          return;
        return billPreview({
          ...recheckBills(JSON.parse(op.snapshot), rows),
          progressId: op.id,
          skippedCount: op.skipped,
        });
      }
      case "deskBills":
        return bills();
      case "deskQuick": {
        const r = idx.popular[+v].sample;
        return editor(r.type, null, null, {
          item: r.item,
          method: r.method,
          fen: r.fen,
          date,
          split: r.split,
        });
      }
      case "deskReports":
        return reports();
      case "deskReport":
        return preview(+v);
      case "deskPrivacy":
        return preview(+v, $("#paper").dataset.hidden !== "true");
      case "deskPrint":
        return window.print();
      case "deskPDF":
      case "deskExcel": {
        const { kind, scope, subtitle, table } = report;
        const paper = $("#paper"),
          isPDF = a === "deskPDF";
        const file = isPDF
          ? await pdf(kind, subtitle, table)
          : await excel([], [[kind, subtitle], ...table]);
        if (paper.isConnected)
          return download(
            file,
            kind + "-" + scope + (isPDF ? ".pdf" : ".xlsx"),
          );
        return;
      }
      case "yearbook":
      case "deskYear":
        return yearbook(v || date.slice(0, 4));
      case "deskCard":
        return download(
          await card(
            rows.filter((r) => r.date.startsWith(v)),
            v,
            money,
            [],
            true,
          ),
          v + "年度纪念卡.png",
        );
      case "deskMove":
        return modal(
          "换手机助手",
          "<h3>旧手机</h3><p>先生成加密文件，确认已保存到设备外。保留原入口和数据。</p>" +
            line("export", "download", "① 生成备份") +
            "<h3>新手机</h3><p>从主屏幕账本进入。含礼物、私信或纪念日时，先设置本机密码。已有账目请先备份。</p>" +
            line("verify", "shield-check", "② 试读并核对笔数、金额") +
            line("import", "upload", "③ 查看差异，再确认替换") +
            "<p>导入后核对押金、票据和历史日结，确认无误后再停用旧机。两台设备不会同步。</p>",
        );
    }
  };
}
