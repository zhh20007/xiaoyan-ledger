import { missingDays, operating } from "./smart17.js";
import { proofText } from "./safety18.js";
import { fieldChoices } from "./session.js";
import {
  handoverSummary,
  checkedHandover,
  handoverLines,
} from "./handover18.js";
import { keepsake } from "./keepsake.js";
import { archive, askLedger, desktop } from "./archive16.js";
import { today, btn, esc, field, line, amount, shift, $, glyph } from "./ui.js";
import { totals, check, cents, kinds, validate } from "./ledger.js";
import { reconcile, excel } from "./tools.js";
import {
  readDraft,
  writeDraft,
  draftSnapshot,
  protectedBook,
  hydrate,
} from "./storage.js";
const draftPreviews = new WeakMap();
import { available, combination, period, within } from "./business.js";
import { balanced, deposits, warnings } from "./work.js";
function workGroup(title, items) {
  return (
    "<h3>" +
    title +
    '</h3><div class="grid16">' +
    items
      .map(([key, name, icon]) =>
        btn("hub:" + key, glyph(icon) + name, "tile16"),
      )
      .join("") +
    "</div>"
  );
}
const tap = (key, label) => btn("hub:" + key, esc(label), "tile16");
const grid = (html) => '<div class="grid16">' + html + "</div>";
const row = (key, title, sub = "") =>
  line("hub:" + key, "calendar-days", esc(title), sub);
const select = (title, key, values, selected) =>
  "<label>" +
  title +
  '<select name="' +
  key +
  '">' +
  values
    .map(
      (v) =>
        (v === selected ? "<option selected>" : "<option>") +
        esc(v) +
        "</option>",
    )
    .join("") +
  "</select></label>";
const now = () => today() + "T" + new Date().toTimeString().slice(0, 5);
const sum = (list) => list.reduce((n, r) => n + r.fen, 0);
const cash = (rs) => new Map(reconcile(rs)).get("现金") || 0;
const input = (l, k, v = "") =>
  field(l, k, v, "text", 'maxlength="100" required');
const num = (l, k = "n", v = "") =>
  field(l, k, v, "text", 'inputmode="decimal" required');
const items = (rs) =>
  rs
    .slice(0, 80)
    .map((r) =>
      line(
        "row:" + r.id,
        "receipt-text",
        esc(r.item),
        r.date +
          " · " +
          r.method +
          " · " +
          (r.fen < 0 ? "−" : "") +
          amount(r.fen),
      ),
    )
    .join("") + (rs.length > 80 ? "<p>显示前 80 笔，请缩小范围</p>" : "");
const opts = (p) => p.ops || [];
export function landing(p, rows, money) {
  const ops = opts(p);
  const date = today(),
    limits = ops.filter(
      (x) =>
        x.kind === "预算" &&
        (x.span === "今天"
          ? x.date === date
          : x.date.startsWith(date.slice(0, 7))),
    );
  const notices = limits
    .map((o) => {
      const spent = sum(
        rows.filter(
          (x) =>
            x.type === "expense" &&
            x.date.startsWith(o.span === "今天" ? date : date.slice(0, 7)) &&
            (!o.category || x.item === o.category),
        ),
      );
      return spent >= o.fen * 0.8
        ? tap(
            "budget",
            (o.category || o.span || "本月") +
              "预算已用 " +
              Math.floor((spent * 100) / o.fen) +
              "%",
          )
        : "";
    })
    .join("");
  const pinned = ops.filter((o) => o.kind === "快捷");
  if (!pinned.length && !notices) return "";
  return (
    '<section class="landing16">' +
    pinned
      .slice(0, 4)
      .map((o) =>
        btn(
          "hub:use:" + o.id,
          esc((o.symbol ? o.symbol + " · " : "") + o.name + " " + money(o.fen)),
          "tile16 swatch" + ["默认", "薄荷", "桃粉", "杏黄"].indexOf(o.color),
        ),
      )
      .join("") +
    notices +
    "</section>"
  );
}
export async function center(
  {
    book,
    profile: p,
    rows,
    modal,
    formPage: form,
    save,
    finish,
    editor,
    money,
    health,
    download,
    action,
  },
  value,
) {
  const ops = opts(p),
    d = today(),
    [key, id] = value.split(":"),
    o = ops.find((x) => x.id === id),
    r = rows.find((x) => x.id === value.slice(key.length + 1));
  const settings = ops.find((x) => x.kind === "设置");
  const subset = (k) => ops.filter((x) => x.kind === k);
  const ended = new Set(ops.map((x) => x.source));
  const current = subset("班次").find((x) => !ended.has(x.id));
  const make = (kind, name, fen = 0, extra = {}) => ({
    kind,
    name,
    fen,
    date: d,
    id: crypto.randomUUID(),
    ...extra,
  });
  const store = async (next, msg = "已保存") => {
    await save({ profile: { ...p, ops: next } });
    finish(msg);
  };
  const append = (x) => store([x, ...ops]);
  const back = btn("hub:main", "工作中心", "secondary");
  const show = (t, h) => modal(t, h + back);
  const month = d.slice(0, 7),
    mr = rows.filter((x) => x.date.startsWith(month)),
    t = totals(mr);
  const amounts = new Map();
  for (const x of rows)
    if (x.obligation)
      amounts.set(x.obligation, (amounts.get(x.obligation) || 0) + x.fen);
  const paid = (o) => o.fen - (amounts.get(o.id) || 0);
  const due = ops.filter(
    (x) => ["应收", "应付", "垫付"].includes(x.kind) && paid(x) > 0,
  );
  const obligation = (o) =>
    row(
      "settle:" + o.id,
      o.kind + " · " + o.name,
      o.date + " · 余 " + money(paid(o)),
    );
  const seed = (type, item, fen, extra = {}) =>
    editor(type, null, null, {
      item,
      fen,
      date: d,
      type,
      method: "现金",
      related: true,
      ...extra,
    });
  const day = rows.filter((x) => x.date === d);
  switch (key) {
    case "busy":
      return editor("income", null, null, { date: d, busy: true });
    case "catchup":
    case "makeup": {
      const list = missingDays(rows, d);
      if (key === "makeup") {
        const hit = list[+id];
        check(hit, "请重新核对补账建议");
        const { type, method, item, fen } = hit.r;
        return editor(type, null, null, {
          date: shift(d, -hit.age),
          item,
          method,
          fen,
        });
      }
      return show(
        "智能补账",
        "<p>近 7 天按历史规律推测，可能只是休息或金额变化。请先核对凭证，点选后可编辑，保存才入账。</p>" +
          (list.length
            ? list
                .slice(0, 30)
                .map(({ r, age, reason }, i) =>
                  row(
                    "makeup:" + i,
                    shift(d, -age) +
                      " · " +
                      kinds[r.type] +
                      " " +
                      r.item +
                      " " +
                      money(r.fen),
                    r.method + " · " + reason,
                  ),
                )
                .join("") + (list.length > 30 ? "<p>先显示前 30 项</p>" : "")
            : "<p>暂未发现高频事项缺口。</p>") +
          line("deskBills", "receipt-text", "导入账单比对漏记") +
          tap("draft", "续写草稿"),
      );
    }
    case "business17": {
      const b = operating(rows, d);
      const rank = (name, list) =>
        "<h3>" +
        name +
        "</h3>" +
        (list
          .map(([k, n]) => "<p>" + esc(k) + " · " + money(n) + "</p>")
          .join("") || "<p>暂无流水</p>");
      return show(
        "经营分析",
        '<section class="intro16">' +
          month +
          " 至今天 · 不含暂收<h3>收支结余 " +
          money(b.now.net) +
          "</h3>收入 " +
          money(b.now.income) +
          " · 支出 " +
          money(b.now.expense) +
          "</section>" +
          (b.prior
            ? "<p>与上月 1 至 " +
              b.limit +
              " 日相比，收入变化 " +
              money(b.now.income - b.prior.income) +
              "，支出变化 " +
              money(b.now.expense - b.prior.expense) +
              "，结余变化 " +
              money(b.now.net - b.prior.net) +
              "</p>"
            : "<p>上月同期无流水，暂不比较。</p>") +
          rank("收入项目 · 前五", b.income) +
          rank("收款渠道 · 按拆分金额", b.channels) +
          rank("支出项目 · 前五", b.expense) +
          btn("insight:month", "查看趋势", "secondary") +
          tap("budget", "预算与分析"),
      );
    }
    case "desktop":
      return desktop({ rows, money, modal });
    case "archive":
      return archive({ form, rows, p, download, money });
    case "ask":
      return askLedger({ form, rows, money, show, items });
    case "shortcuts":
      return show(
        "快速记账",
        grid(
          [
            ["new:income", "收入"],
            ["new:expense", "支出"],
            ["new:deposit", "押金"],
            ["scan14", "拍票"],
            ["smart", "一句话记账"],
            ["plans", "常用模板"],
          ]
            .map(([k, t]) => btn(k, t, "tile16"))
            .join(""),
        ) + tap("draft", "续写草稿"),
      );
    case "main":
      return modal(
        "工作中心",
        '<div class="intro16"><small>' +
          d +
          " · " +
          day.length +
          " 笔</small><h3>" +
          esc(
            current
              ? current.name + " 当班中"
              : settings?.fixed
                ? "今天的工作"
                : new Date().getHours() < 11
                  ? "早安 · 准备开工"
                  : new Date().getHours() < 17
                    ? "当班 · 快速收款"
                    : "收工 · 核对今天",
          ) +
          "</h3>待处理往来 " +
          due.length +
          " 项</div>" +
          (settings?.fixed
            ? ""
            : grid(
                new Date().getHours() < 11
                  ? tap("shift", "开班与备用金") +
                      btn("queue155", "昨日遗留", "tile16")
                  : new Date().getHours() < 17
                    ? btn("new:income", "记收入", "tile16") +
                      tap("shortcuts", "快速记账")
                    : tap("end", "收工核对") + tap("shift", "交班记录"),
              )) +
          '<div class="tools20">' +
          workGroup("记账与查找", [
            ["busy", "忙碌大键盘", "banknote"],
            ["quick", "快捷收款板", "wallet"],
            ["draft", "续写草稿", "pencil"],
            ["catchup", "智能补账", "clock-3"],
            ["combo", "组合收付", "hand-coins"],
            ["calc", "计算助手", "plus"],
            ["find", "对象与凭证", "receipt-text"],
            ["ask", "问问账本", "search"],
          ]) +
          workGroup("交班与核对", [
            ["shift", "班次交接", "clock-3"],
            ["cash", "现金点钞", "banknote"],
            ["pending", "应收与垫付", "wallet"],
            ["end", "收工检查", "calendar-check"],
          ]) +
          workGroup("报表与归档", [
            ["business17", "经营分析", "chart-column"],
            ["budget", "月度分析", "calendar-days"],
            ["calendar", "收支日历", "calendar-check"],
            ["report", "自选报表", "file-spreadsheet"],
            ["archive", "月末归档", "book-heart"],
            ["safe", "安全检查", "shield-check"],
          ]) +
          "</div>" +
          line("hub:settings", "settings-2", "单手与首页") +
          btn("hub:desktop", "宽屏流水核对", "secondary wide16") +
          line("deskBills", "receipt-text", "导入账单比对") +
          line("queue155", "calendar-days", "跨日待办") +
          line("deskDeposit", "hand-coins", "押金中心") +
          line("deskReports", "calendar-days", "工作报表") +
          (!p.workMode ? tap("memory", "我的回忆册") : ""),
      );
    case "draft": {
      const preview = await draftSnapshot(),
        { data } = preview;
      if (!data) return show("续写草稿", "<p>还没有暂存的普通记账内容。</p>");
      show(
        "上次未完成",
        "<p>" +
          esc(
            [data.date, data.item, data.method, data.raw, data.note].join(
              " · ",
            ),
          ) +
          "</p><p>核对是否已经入账。照片需要重新选择。</p>" +
          tap("resume", "继续填写") +
          tap("discard", "舍弃草稿"),
      );
      draftPreviews.set($('[data-a="hub:resume"]'), preview);
      return;
    }
    case "resume": {
      const preview = draftPreviews.get($('[data-a="hub:resume"]'));
      check(preview, "请重新打开草稿");
      const draft = preview.data;
      return editor(draft.type, null, null, {
        ...draft,
        draftVersion: preview.raw,
        resume: true,
        related: !!draft.cycle,
      });
    }
    case "discard":
      if (confirm("只舍弃暂存内容？")) {
        const preview = draftPreviews.get($('[data-a="hub:resume"]'));
        check(preview, "请重新打开草稿");
        await writeDraft(null, book.revision, "entryDraft", preview.raw);
        finish("已舍弃草稿");
      }
      return;
    case "settings":
      return form(
        "个性化",
        select("单手操作", "hand", ["右手", "左手"], settings?.name) +
          select(
            "首页提示",
            "mode",
            ["随时间", "固定"],
            settings?.fixed ? "固定" : "随时间",
          ) +
          select(
            "已结账变动需填写原因",
            "guard",
            ["开启", "关闭"],
            settings?.guard ? "开启" : "关闭",
          ),
        "保存设置",
        (v) =>
          store([
            make("设置", v.hand, 0, {
              fixed: +(v.mode === "固定"),
              guard: +(v.guard === "开启"),
            }),
            ...ops.filter((x) => x.kind !== "设置"),
          ]),
      );
    case "quick":
      return show(
        "快捷收款板",
        grid(tap("pin", "添加固定金额") + tap("repeat", "添加周期收费")) +
          ops
            .filter((x) => ["快捷", "周期"].includes(x.kind))
            .map((x) => {
              const cycle = period(x, d),
                done =
                  x.kind === "周期" &&
                  (!cycle ||
                    x.skip === cycle ||
                    rows.some((y) => y.cycle === x.id + cycle));
              return (
                "<section>" +
                esc(x.name + " · " + x.method + " · " + money(x.fen)) +
                "<small>" +
                esc(x.freq || "") +
                "</small>" +
                grid(
                  (done
                    ? "本期无需收款"
                    : tap("use:" + x.id, "填入金额") +
                      (x.freq ? tap("skip:" + x.id, "跳过本期") : "")) +
                    (x.kind === "快捷" ? tap("modify:" + x.id, "修改") : "") +
                    tap("first:" + x.id, "置顶") +
                    tap("remove:" + x.id, "移除"),
                ) +
                "</section>"
              );
            })
            .join(""),
      );
    case "modify":
      return form(
        "修改快捷项目",
        input("事项", "name", o.name) +
          num("金额", "n", amount(o.fen)) +
          input("渠道", "method", o.method) +
          select("图标", "symbol", ["收", "车", "家", "店", "星"], o.symbol) +
          select("颜色", "color", ["默认", "薄荷", "桃粉", "杏黄"], o.color),
        "保存",
        (v) => {
          check(cents(v.n) > 0 && v.name.trim() && v.method.trim());
          return store(
            ops.map((x) =>
              x === o
                ? {
                    ...x,
                    fen: cents(v.n),
                    name: v.name,
                    method: v.method,
                    symbol: v.symbol,
                    color: v.color,
                  }
                : x,
            ),
          );
        },
      );
    case "pin":
    case "repeat":
      return form(
        key === "pin" ? "固定收款" : "周期收费",
        input("事项", "title") +
          num("金额") +
          input("渠道", "method", "微信") +
          (key === "repeat"
            ? field("开始", "date", d, "date", "required") +
              select("频次", "freq", ["每周", "每月", "每季度", "每年"])
            : ""),
        "添加",
        (v) => {
          const n = cents(v.n);
          check(
            n > 0 && v.title.trim() && v.method.trim(),
            "核对事项、金额和渠道",
          );
          return append(
            make(v.freq ? "周期" : "快捷", v.title, n, {
              method: v.method,
              date: v.date || d,
              freq: v.freq || "",
            }),
          );
        },
      );
    case "first":
    case "remove":
    case "skip": {
      check(["快捷", "周期"].includes(o.kind));
      const rest = ops.filter((x) => x !== o);
      if (key === "remove" && !confirm("从收款板移除？已记流水会保留。"))
        return;
      return store(
        key === "remove"
          ? rest
          : [key === "skip" ? { ...o, skip: period(o, d) } : o, ...rest],
      );
    }
    case "use":
      return seed("income", o.name, o.fen, {
        method: o.method,
        cycle: o.freq ? o.id + period(o, d) : "",
      });
    case "combo":
      return form(
        "组合收付",
        input("渠道", "method", "微信") +
          '<label>每行输入类型、事项、金额<textarea required rows="5" name="lines" placeholder="收入 物业费 800&#10;押金 门卡 200"></textarea></label>',
        "核对合计",
        async (v) => {
          const rs = combination(v.lines, d, v.method),
            s = totals(rs);
          if (
            !confirm(
              "收入 " +
                money(s.income) +
                "，支出 " +
                money(s.expense) +
                "，押金 " +
                money(s.deposit) +
                "，确认保存 " +
                rs.length +
                " 笔？",
            )
          )
            return;
          await save({ records: [...book.records, ...rs] });
          finish("组合单已保存");
        },
      );
    case "pending":
      return show(
        "往来款",
        tap("owe", "登记往来") +
          "<p>应收、应付在实际收付时入账。垫付请先记支出，再登记待报销额。</p>" +
          due.map(obligation).join("") +
          "<h3>已结清</h3>" +
          ops
            .filter(
              (x) => ["应收", "应付", "垫付"].includes(x.kind) && !paid(x),
            )
            .map((x) => row("settle:" + x.id, x.name, money(x.fen)))
            .join(""),
      );
    case "owe":
      return form(
        "登记待办款",
        select("类型", "kind", ["应收", "应付", "垫付"]) +
          input("对象与事项", "name") +
          num("金额") +
          field("约定日期", "date", d, "date", "required"),
        "登记，不计入流水",
        (v) => {
          const n = cents(v.n);
          check(n > 0 && v.name.trim());
          return append(make(v.kind, v.name, n, { date: v.date }));
        },
      );
    case "settle":
      return show(
        esc(o.name),
        "<p>约定 " +
          o.date +
          " · 未结 " +
          money(paid(o)) +
          "</p>" +
          (paid(o) ? tap("pay:" + id, "记录实际收付，可部分结清") : "已结清") +
          items(rows.filter((x) => x.obligation === id)),
      );
    case "pay":
      return seed(o.kind === "应付" ? "expense" : "income", o.name, paid(o), {
        obligation: id,
        party: o.name,
      });
    case "refund":
      return seed(
        "expense",
        "退款 · " + r.item,
        r.fen - sum(rows.filter((x) => x.refundOf === r.id)),
        {
          refundOf: r.id,
          method: r.split.length ? "" : r.method,
          party: r.party || "",
        },
      );
    case "history":
      return show(
        "变更与关联",
        items(
          rows.filter(
            (x) =>
              x.refundOf === r.id ||
              x.parent === r.id ||
              x.id === r.refundOf ||
              (r.group && x.group === r.group),
          ),
        ) +
          (book.log || [])
            .map((l, i) =>
              l.id === r.id
                ? "<p>" +
                  esc(
                    new Date(l.at).toLocaleString() +
                      " " +
                      l.label +
                      " " +
                      (l.reason || ""),
                  ) +
                  "</p>" +
                  (l.before
                    ? tap(
                        "undo:" + i,
                        [
                          l.before.date,
                          l.before.item,
                          l.before.method,
                          money(l.before.fen),
                          "恢复字段",
                        ].join(" · "),
                      ) +
                      btn(
                        "hub:fields:" + i,
                        "只恢复部分字段",
                        "secondary",
                        "选择恢复 " +
                          new Date(l.at).toLocaleString() +
                          " 修改前的部分字段",
                      )
                    : "")
                : "",
            )
            .join(""),
      );
    case "fields": {
      const history = book.log?.[+id];
      const row = rows.find((x) => x.id === history?.id);
      check(row && history.before, "请重新打开原账的修改记录");
      const choices = fieldChoices(row, history, money);
      if (!choices.length)
        return show(
          "选择恢复内容",
          "<p>可恢复的字段和当前账目相同。</p>" +
            tap("history:" + row.id, "返回变更记录"),
        );
      return form(
        "选择恢复内容",
        "<p>只恢复勾选项，保留当前票据、方向、关联和其他字段。金额与渠道一起恢复。</p>" +
          choices.map((x) => x.html).join(""),
        "核对并恢复",
        async (values) => {
          const selected = choices.filter(
            (option) => values[option.name] === "on",
          );
          check(selected.length, "请先勾选要恢复的内容");
          const updated = { ...row, stamp: Date.now() };
          for (const option of selected)
            for (const key of option.keys) {
              if (history.before[key] === undefined) delete updated[key];
              else updated[key] = history.before[key];
            }
          if (
            !confirm(
              "仅恢复本笔的" +
                selected.map((x) => x.title).join("、") +
                "，保留当前票据和其他字段？",
            )
          )
            return;
          await save({
            records: book.records.map((x) => (x.id === row.id ? updated : x)),
          });
          finish("已恢复所选字段");
        },
      );
    }
    case "undo": {
      const l = book.log[+id];
      check(l.before);
      if (
        !confirm(
          "仅恢复这笔账的文字、日期、金额、渠道与删除状态，保留当前附件？",
        )
      )
        return;
      await save({
        records: book.records.map((x) =>
          x.id === l.id
            ? {
                ...x,
                party: "",
                fieldName: "",
                fieldValue: "",
                reference: "",
                dueDate: "",
                ...l.before,
                stamp: Date.now(),
              }
            : x,
        ),
      });
      finish("已恢复这笔账");
      return;
    }
    case "find":
      return form(
        "对象与凭证",
        field("房号、编号、事项、备注", "q") +
          select("凭证", "mode", [
            "不限",
            "缺少照片",
            "有照片",
            "到期未退押金",
          ]),
        "查找",
        (v) => {
          const holds = new Set(
            deposits(rows, d)
              .list.filter((x) => x.left > 0)
              .map((x) => x.r.id),
          );
          const matches = rows.filter(
            (x) =>
              [x.party, x.reference, x.item, x.note].some((y) =>
                (y || "").includes(v.q),
              ) &&
              (v.mode === "不限" ||
                (v.mode === "缺少照片" && !x.photo) ||
                (v.mode === "有照片" && x.photo) ||
                (v.mode === "到期未退押金" &&
                  x.dueDate &&
                  x.dueDate <= d &&
                  holds.has(x.id))),
          );
          show(
            "找到 " + matches.length + " 笔",
            tap("find", "重新筛选") + items(matches),
          );
        },
      );
    case "shift":
      return show(
        "班次交接",
        (current
          ? row(
              "handover",
              current.name,
              current.start + " · 备用金 " + money(current.fen),
            )
          : tap("begin", "开班")) +
          tap("cash", "现金点钞") +
          subset("交班")
            .map((x) =>
              row("summary:" + x.id, x.name, x.start + " 至 " + x.end),
            )
            .join(""),
      );
    case "begin":
      check(!current);
      return form(
        "开班",
        input("班次", "name", "早班") +
          field("开始时间", "start", now(), "datetime-local", "required") +
          num("备用金", "n", amount(subset("交班")[0]?.fen || 0)),
        "确认开班",
        (v) => {
          check(
            !subset("交班").some((o) => o.end > v.start),
            "时间与已交班次重叠",
          );
          return append(make("班次", v.name, cents(v.n), { start: v.start }));
        },
      );
    case "handover": {
      check(current);
      let cached;
      function figures(end) {
        check(end > current.start, "结束时间应晚于开班");
        if (cached?.end === end) return cached;
        const rs = within(rows, current.start, end);
        const expected = current.fen + cash(rs);
        check(Number.isSafeInteger(expected), "现金合计超出范围，请核对流水");
        cached = { end, count: rs.length, expected };
        return cached;
      }
      function actual(value) {
        const n = cents(value);
        check(n >= 0, "实点现金不能为负数");
        return n;
      }
      form(
        "交接 · " + esc(current.name),
        field(
          "结束时间，不含该分钟",
          "end",
          now(),
          "datetime-local",
          "required",
        ) +
          num("实点现金") +
          '<small id="countDetail16"></small><p id="cashCheck185" role="status"></p>' +
          field("差额说明 / 待办", "note", "", "text", 'maxlength="500"'),
        "核对交班单",
        (v) => {
          const { count, expected } = figures(v.end);
          const n = actual(v.n);
          check(Number.isSafeInteger(n - expected), "现金差额超出范围");
          check(n === expected || v.note.trim(), "请说明现金差额");
          if (
            confirm(
              count +
                " 笔，应有 " +
                money(expected) +
                "，差额 " +
                money(n - expected) +
                "。确认交班？",
            )
          )
            return append(
              make("交班", current.name, n, {
                start: current.start,
                end: v.end,
                source: current.id,
                expected,
                note: v.note,
                count,
                handoff: JSON.stringify(handoverSummary(rows, ops, v.end)),
                detail:
                  $("#countDetail16")?.dataset.total === String(n)
                    ? $("#countDetail16").dataset.detail
                    : "",
              }),
            );
        },
      );
      const sheet = $("#sheet");
      const panel = $("#cashCheck185");
      const detail = $("#countDetail16");
      function refresh() {
        let n;
        const value = sheet.elements.namedItem("n").value;
        try {
          if (value) n = actual(value);
          const { count, expected } = figures(
            sheet.elements.namedItem("end").value,
          );
          const difference = n - expected;
          if (n !== undefined)
            check(Number.isSafeInteger(difference), "现金差额超出范围");
          panel.textContent =
            count +
            " 笔 · 备用金 " +
            money(current.fen) +
            " · 应有 " +
            money(expected) +
            " · " +
            (n === undefined
              ? "请填写实点现金"
              : difference === 0
                ? "已对平"
                : (difference > 0 ? "多 " : "少 ") +
                  money(Math.abs(difference)) +
                  "，请填写差额说明");
        } catch (error) {
          panel.textContent = error.message;
        }
        if (detail.dataset.detail)
          detail.textContent =
            detail.dataset.total === String(n)
              ? detail.dataset.detail
              : "实点已改，原点钞明细不随单保存";
      }
      sheet.oninput = (event) => {
        if (event.target.name === "end" || event.target.name === "n") refresh();
      };
      refresh();
      return;
    }
    case "summary": {
      const rs = within(rows, o.start, o.end),
        base = ops.find((x) => x.id === o.source),
        s = totals(rs);
      const lines = [
        o.name,
        o.start + " 至 " + o.end,
        ...(o.detail ? [o.detail] : []),
        "当时实点 " + money(o.fen) + " · 当时差额 " + money(o.fen - o.expected),
        "当前流水 " +
          rs.length +
          " 笔 · 收支结余 " +
          money(s.net) +
          " · 暂收 " +
          money(s.deposit),
        "当前现金应有 " + money((base?.fen || 0) + cash(rs)),
        ...reconcile(rs).map(
          ([m, n], i) =>
            (["现金", "支付宝", "微信", "银行卡", "银行转账"].includes(m)
              ? m
              : "渠道 " + (i + 1)) +
            " " +
            money(n),
        ),
        ...(o.handoff
          ? handoverLines(checkedHandover(o.handoff), money)
          : ["此旧交班单未保存当时待办摘要"]),
      ];
      if (id && value.endsWith(":out"))
        return download(
          new Blob([lines.join("\n")], { type: "text/plain" }),
          "交班-" + o.date + ".txt",
        );
      return show(
        "交班记录",
        lines.map((l) => "<p>" + esc(l) + "</p>").join("") +
          "<p>" +
          esc(o.note) +
          "</p>" +
          "<p>交班时待办保留当时数值，后续收付款不会改写。当前未结项目请到往来款和押金管理核对。</p>" +
          tap("pending", "查看当前往来款") +
          line("deskDeposit", "wallet", "查看当前未退押金") +
          tap("summary:" + id + ":out", "导出简表，不含备注") +
          items(rs),
      );
    }
    case "cash": {
      const units = [10000, 5000, 2000, 1000, 500, 200, 100, 50, 10, 5, 1];
      form(
        "现金点钞",
        '<h3 id="count16" aria-live="polite">合计 0.00</h3><div class="grid16">' +
          units
            .map((n) =>
              field(
                amount(n) + " 元",
                "c" + n,
                "",
                "number",
                'min="0" max="999999" placeholder="0 张"',
              ),
            )
            .join("") +
          '</div><button type="reset" class="secondary">清零</button>',
        "带入交班核对",
        async (v, f) => {
          check(current, "请先开班");
          const total = count(f);
          await action("hub:handover");
          $("#sheet [name=n]").value = amount(total);
          const output = $("#countDetail16");
          output.dataset.total = String(total);
          output.dataset.detail =
            units
              .filter((n) => Number(v["c" + n]))
              .map((n) => amount(n) + " 元 × " + Number(v["c" + n]))
              .join("、") || "现金为零";
          $("#sheet [name=n]").dispatchEvent(
            new Event("input", { bubbles: true }),
          );
        },
      );
      function count(f) {
        return units.reduce(
          (s, n) => s + n * Number(f.elements.namedItem("c" + n).value),
          0,
        );
      }
      const f = $("#sheet");
      f.oninput = () => ($("#count16").textContent = "合计 " + money(count(f)));
      f.onreset = () => ($("#count16").textContent = "合计 0.00");
      return;
    }
    case "calc":
      return form(
        "收款计算",
        num("单价") +
          field("数量", "qty", 1, "number", 'min="1" max="99999" required') +
          field(
            "折后百分比",
            "pct",
            100,
            "number",
            'min="1" max="100" required',
          ) +
          num("实收（选算找零）", "paid", "0") +
          field(
            "分摊人数",
            "people",
            1,
            "number",
            'min="1" max="1000" required',
          ),
        "计算",
        (v) => {
          const raw = cents(v.n) * Number(v.qty) * Number(v.pct);
          check(raw > 0 && Number.isSafeInteger(raw), "请检查金额");
          const n = Math.round(raw / 100),
            k = +v.people;
          show(
            "计算结果",
            "<p>应收 " +
              money(n) +
              " · 每人 " +
              money(Math.floor(n / k)) +
              "，余 " +
              (n % k) +
              " 分另分配</p><p>实收减应收 " +
              money(cents(v.paid) - n) +
              "</p>" +
              tap("calc", "再算一次") +
              tap("charge:" + n, "填入收入"),
          );
        },
      );
    case "charge":
      return seed("income", "", Number(id));
    case "budget": {
      const budget = subset("预算").find(
          (x) => x.date.startsWith(month) && x.span !== "今天" && !x.category,
        ),
        refund = sum(mr.filter((x) => x.refundOf));
      const prev = shift(month + "-01", -1).slice(0, 7),
        last = rows.filter((x) => x.date.startsWith(prev));
      const groups = new Map();
      for (const x of [...mr, ...last])
        if (x.type === "income")
          groups.set(
            x.item,
            (groups.get(x.item) || 0) +
              (x.date.startsWith(month) ? x.fen : -x.fen),
          );
      const top = [...groups]
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
        .slice(0, 5);
      return show(
        month + " 月度观察",
        "<p>本月收入较上月全月变化 " +
          money(t.income - totals(last).income) +
          "</p>" +
          top.map(([k, v], i) => row("why:" + i, k, money(v))).join("") +
          "<p>收入扣除本月退款 " +
          money(t.income - refund) +
          " · 其他支出 " +
          money(t.expense - refund) +
          " · 暂收净额 " +
          money(t.deposit) +
          " · 资金净流入 " +
          money(t.net + t.deposit) +
          "</p>" +
          (budget
            ? "<p>支出预算 " +
              money(budget.fen) +
              " · 已用 " +
              Math.floor((100 * t.expense) / budget.fen) +
              "% " +
              (t.expense >= budget.fen
                ? "已达预算"
                : t.expense >= budget.fen * 0.8
                  ? "接近预算"
                  : "") +
              "</p>"
            : "") +
          tap("limit", "设置支出预算") +
          subset("预算")
            .filter((x) =>
              x.span === "今天" ? x.date === d : x.date.startsWith(month),
            )
            .map(
              (x) =>
                "<p>" +
                esc(x.span + " " + (x.category || "全部")) +
                " · " +
                money(
                  sum(
                    mr.filter(
                      (y) =>
                        y.type === "expense" &&
                        (x.span !== "今天" || y.date === d) &&
                        (!x.category || y.item === x.category),
                    ),
                  ),
                ) +
                " / " +
                money(x.fen) +
                "</p>",
            )
            .join("") +
          btn("insight:month", "经营分析", "secondary"),
      );
    }
    case "why": {
      const prev = shift(month + "-01", -1).slice(0, 7),
        rs = rows.filter(
          (x) =>
            x.type === "income" && [month, prev].includes(x.date.slice(0, 7)),
        ),
        g = new Map();
      for (const x of rs)
        g.set(
          x.item,
          (g.get(x.item) || 0) + (x.date.startsWith(month) ? x.fen : -x.fen),
        );
      const k = [...g].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[+id][0];
      return show(esc(k), items(rs.filter((x) => x.item === k)));
    }
    case "limit":
      return form(
        "支出预算",
        select("时段", "span", ["本月", "今天"]) +
          field(
            "限定事项，留空为全部",
            "category",
            "",
            "text",
            'maxlength="60"',
          ) +
          num("金额"),
        "设置",
        (v) => {
          check(cents(v.n) > 0);
          const date = v.span === "今天" ? d : month + "-01";
          return store([
            make("预算", v.category || v.span, cents(v.n), {
              span: v.span,
              category: v.category,
              date,
            }),
            ...ops.filter(
              (x) =>
                !(
                  x.kind === "预算" &&
                  x.date === date &&
                  x.category === v.category &&
                  x.span === v.span
                ),
            ),
          ]);
        },
      );
    case "calendar": {
      const m = id || month,
        start = m + "-01",
        last = new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate();
      const counts = new Map();
      for (const x of rows) counts.set(x.date, 1 + (counts.get(x.date) || 0));
      return show(
        m + " · 点日期核对",
        grid(
          tap("calendar:" + shift(start, -1).slice(0, 7), "上月") +
            tap("calendar:" + shift(start, 32).slice(0, 7), "下月"),
        ) +
          '<div class="calendar16">' +
          "一二三四五六日"
            .split("")
            .map((x) => "<small>" + x + "</small>")
            .join("") +
          "<i></i>".repeat((new Date(start + "T12:00").getDay() + 6) % 7) +
          Array.from({ length: last }, (_, i) => {
            const day = shift(start, i),
              n = counts.get(day) || 0;
            return btn(
              "deskDay:" + day,
              i +
                1 +
                "<small>" +
                (balanced(p.closes[day]) ? "✓" : n || "·") +
                "</small>",
              n > 5 ? "hot" : n ? "warm" : "",
            );
          }).join("") +
          "</div><p>数字为流水笔数，✓ 表示已对平。</p>",
      );
    }
    case "report":
      return form(
        "自选账表",
        field("开始", "from", month + "-01", "date", "required") +
          field("截止", "to", d, "date", "required") +
          select("按什么汇总", "group", [
            "日期",
            "事项",
            "渠道",
            "自定义字段",
          ]) +
          select("排序", "sort", ["名称", "收入从高到低", "支出从高到低"]) +
          select("导出列", "columns", ["全部", "仅收支", "仅暂收"]) +
          field("另存模板名称（选填）", "name", "", "text", 'maxlength="60"') +
          subset("报表")
            .map((x) => tap("template:" + x.id, x.name))
            .join(""),
        "生成 Excel",
        async (v) => {
          check(v.from <= v.to);
          const groups = new Map();
          for (const x of rows.filter(
            (x) => x.date >= v.from && x.date <= v.to,
          )) {
            for (const part of v.group === "渠道" && x.split.length
              ? x.split
              : [x]) {
              const k =
                v.group === "日期"
                  ? x.date
                  : v.group === "事项"
                    ? x.item
                    : v.group === "自定义字段"
                      ? x.fieldName
                        ? x.fieldName + " · " + x.fieldValue
                        : "未填写"
                      : part.method;
              const values = groups.get(k) || {
                income: 0,
                expense: 0,
                deposit: 0,
              };
              values[x.type] += part.fen;
              groups.set(k, values);
            }
          }
          if (v.name)
            await save({
              profile: {
                ...p,
                ops: [
                  make("报表", v.name, 0, {
                    group: v.group,
                    sort: v.sort,
                    columns: v.columns,
                  }),
                  ...ops,
                ],
              },
            });
          const sorted = [...groups].sort(([a, x], [b, y]) =>
            v.sort === "名称"
              ? a.localeCompare(b)
              : v.sort.startsWith("收入")
                ? y.income - x.income
                : y.expense - x.expense,
          );
          const project = (values) =>
            v.columns === "仅收支"
              ? values.slice(0, 3)
              : v.columns === "仅暂收"
                ? [values[0], values[3]]
                : values;
          return download(
            await excel(
              [],
              [
                project([v.group, "收入", "支出", "暂收净额"]),
                ...sorted.map(([k, t]) =>
                  project([
                    k,
                    t.income / 100,
                    t.expense / 100,
                    t.deposit / 100,
                  ]),
                ),
              ],
            ),
            "收支-" + v.to + ".xlsx",
          );
        },
      );
    case "template":
      $("#sheet [name=group]").value = o.group;
      $("#sheet [name=sort]").value = o.sort || "名称";
      $("#sheet [name=columns]").value = o.columns || "全部";
      return;
    case "proof": {
      const dirty = book.proof18 ? new Set(book.dirty18) : null;
      const list = dirty
        ? book.records.filter((r) => dirty.has(r.id))
        : book.records;
      const removed = dirty ? dirty.size - list.length : 0;
      const trashed = list.filter((r) => r.deleted).length;
      const withPhotos = list.filter((r) => r.photo).length;
      const step = 40;
      const pages = Math.max(1, Math.ceil(list.length / step));
      const page = Math.max(0, Math.min(pages - 1, parseInt(id, 10) || 0));
      const start = page * step;
      return show(
        "待验证的变动",
        '<section class="intro16"><h3>' +
          (dirty ? "上次文件验证后" : "尚未建立验证记录") +
          "</h3><p>" +
          proofText(book) +
          "</p><p>在账 " +
          (list.length - trashed) +
          " 笔 · 回收站 " +
          trashed +
          " 笔 · 其中有票据 " +
          withPhotos +
          " 笔</p>" +
          (removed
            ? "<p>另有 " + removed + " 笔已移除，无法再打开原账。</p>"
            : "") +
          "</section><p>同一笔多次改动只列一次，改回原值也会列出。仅记录保存日期不会清空清单。草稿和本机历史不随文件迁移。</p>" +
          line("verify", "upload", "重新选择单文件验证") +
          line("unpack", "shield-check", "试恢复换机包或分卷") +
          line("move155", "download", "生成新的加密换机包") +
          (list.length
            ? "<h3>流水 · 第 " + (page + 1) + " / " + pages + " 页</h3>"
            : "") +
          list
            .slice(start, start + step)
            .map((r) =>
              line(
                "row:" + r.id,
                "receipt-text",
                esc(r.item),
                (r.deleted ? "回收站 · " : "") +
                  r.date +
                  " · " +
                  kinds[r.type] +
                  " " +
                  money(r.fen) +
                  (r.photo ? " · 有票据" : ""),
              ),
            )
            .join("") +
          (pages > 1
            ? grid(
                (page ? tap("proof:" + (page - 1), "上一页") : "") +
                  (page + 1 < pages
                    ? tap("proof:" + (page + 1), "下一页")
                    : ""),
              )
            : "") +
          line("vault15", "shield-check", "返回数据保险箱"),
      );
    }
    case "safe": {
      await hydrate(book.records);
      validate(book.records);
      const space = await navigator.storage?.estimate?.();
      return show(
        "账本安全中心",
        "<p>" +
          book.records.length +
          " 笔 · 已校验流水和附件格式</p><p>" +
          esc(health()) +
          "</p><p>本机加密 " +
          (protectedBook() ? "开启" : "未开启") +
          "</p><p>" +
          proofText(book) +
          "</p><p>站点已用 " +
          (space?.usage ? Math.ceil(space.usage / 1048576) + " MB" : "未知") +
          "</p>" +
          row("proof", "查看待验证的变动") +
          line("vault15", "shield-check", "备份与试恢复") +
          line("snapshots", "clock-3", "快照与恢复") +
          line("journal", "clock-3", "操作历史") +
          subset("对账")
            .map(
              (x) =>
                "<p>" +
                esc(x.name) +
                " · 可能已记 " +
                x.matches +
                " · 可能漏记 " +
                x.missing +
                " · 歧义 " +
                x.ambiguous +
                " · 跳过 " +
                x.skipped +
                "</p>" +
                (x.snapshot
                  ? btn("deskContinue:" + x.id, "继续核对", "secondary")
                  : ""),
            )
            .join(""),
      );
    }
    case "end": {
      const summary = totals(day);
      const tomorrow = shift(d, 1);
      const followups = rows.filter(
        (x) => x.type !== "deposit" && x.dueDate === tomorrow,
      );
      const nextDue = due.filter((o) => o.date === tomorrow);
      const nextHolds = deposits(rows, d).list.filter(
        (x) => x.left > 0 && x.r.dueDate === tomorrow,
      );
      const queue = await readDraft("scanDraft"),
        draft = await readDraft();
      const holds = deposits(rows, d).list.filter(
        (x) => x.left > 0 && x.r.dueDate && x.r.dueDate <= d,
      );
      return show(
        "收工检查",
        '<section class="intro16"><h3>收工总结 · 结余 ' +
          money(summary.net) +
          "</h3>收入 " +
          money(summary.income) +
          " · 支出 " +
          money(summary.expense) +
          " · 暂收净额 " +
          money(summary.deposit) +
          "</section>" +
          "<h3>明日待办 · " +
          tomorrow +
          "</h3>" +
          (nextDue.length || nextHolds.length || followups.length
            ? followups
                .map((x) =>
                  line(
                    "row:" + x.id,
                    "receipt-text",
                    esc(x.item),
                    "跟进 · " + (x.party || x.method),
                  ),
                )
                .join("") +
              nextDue.map(obligation).join("") +
              nextHolds
                .map((x) =>
                  line(
                    "row:" + x.r.id,
                    "hand-coins",
                    esc(x.r.item),
                    "押金待退 " + money(x.left),
                  ),
                )
                .join("")
            : "<p>没有明日到期的往来、押金或跟进事项。</p>") +
          "<h3>今天待核对</h3><p>今天 " +
          day.length +
          " 笔 · 查错提示 " +
          warnings(rows).filter(([x]) => x.date === d).length +
          " 条 · 到期待收付 " +
          due.filter((x) => x.date <= d).length +
          " 项</p>" +
          (queue
            ? line(
                "smart",
                "receipt-text",
                "待核对票据 " + queue.images.length + " 张",
                "继续上次批量识票",
              )
            : "") +
          (draft ? row("draft", "还有记账草稿", draft.item) : "") +
          (holds.length
            ? line(
                "deskDeposit",
                "hand-coins",
                "到期未退 " + holds.length + " 笔",
              )
            : "") +
          due
            .filter((x) => x.date <= d)
            .slice(0, 10)
            .map(obligation)
            .join("") +
          row("shift", "班次交接", current?.name || "无进行中班次") +
          line("queue155", "calendar-days", "处理待办") +
          line(
            "deskDay:" + d,
            "calendar-check",
            "核对今天",
            balanced(p.closes[d]) ? "已对平" : "待核对",
          ) +
          row("safe", "检查备份", health()) +
          row("proof", "查看待验证的变动", proofText(book)) +
          (balanced(p.closes[d]) && !current
            ? '<p class="intro16">日结已对平，辛苦啦。记得给自己留点时间。</p>'
            : "") +
          (p.workMode ? "" : tap("memory", "记录今天的心情")),
      );
    }
    case "memory": {
      check(!p.workMode, "请先退出工作模式");
      if (!protectedBook() && !book.allowLocal21)
        return modal(
          "我的回忆册",
          "<p>可以用主密码保护回忆、合照、心愿和纪念日。选择不加密后，能打开本机账本的人也能看到这些内容。</p>" +
            btn("security", "用主密码保护", "primary") +
            btn("plain21:memory", "不设密码，仅保存在本机", "secondary"),
        );
      const ms = p.memories || [],
        visible = ms
          .filter((x) => x.date <= d)
          .sort((a, b) => b.date.localeCompare(a.date));
      if (id !== undefined) {
        const x = ms[Number(id)];
        check(x && x.date <= d);
        return form(
          "修改回忆",
          field("心情", "text", x.text, "text", 'required maxlength="500"') +
            field("日期", "date", x.date, "date", "required"),
          "保存回忆",
          async (v) => {
            await save({
              profile: { ...p, memories: ms.map((m) => (m === x ? v : m)) },
            });
            finish("已更新回忆");
          },
        );
      }
      return form(
        "我们的小日子",
        "<p>陪伴第 " +
          (Math.max(
            0,
            Math.round(
              (Date.parse(d) - Date.parse(book.started || d)) / 86400000,
            ),
          ) +
            1) +
          " 天 · " +
          esc(p.petName) +
          " " +
          (visible.length >= 30
            ? "大猫"
            : visible.length >= 7
              ? "少年猫"
              : "小奶猫") +
          "</p>" +
          line("together", "sparkles", "合照和心愿") +
          field(
            "心情 / 给未来的信",
            "text",
            "",
            "text",
            'required maxlength="500"',
          ) +
          field("打开日期", "date", d, "date", "required") +
          tap("album16", "生成图文纪念册（含私人照片）") +
          tap("yearbook", "导出今年已打开的文字") +
          visible
            .map(
              (x) =>
                "<p>" +
                x.date +
                "　" +
                esc(x.text) +
                btn("hub:memory:" + ms.indexOf(x), "编辑", "text") +
                "</p>",
            )
            .join("") +
          "<small>未来信只按日期隐藏，设备改时钟可能提前显示。</small>",
        "收好",
        async (v) => {
          await save({ profile: { ...p, memories: [v, ...ms] } });
          finish("已收进回忆册");
        },
      );
    }
    case "album16":
      check(!p.workMode && (protectedBook() || book.allowLocal21));
      if (
        confirm(
          "将导出今年心情、所有已完成心愿、已拆礼物文字和历年合照。文件不加密，请仅自己保管。",
        )
      )
        return download(keepsake(p), "小日子-" + d.slice(0, 4) + ".html");
      return;
    case "yearbook":
      check(!p.workMode && (protectedBook() || book.allowLocal21));
      return download(
        new Blob(
          [
            (p.memories || [])
              .filter((x) => x.date <= d && x.date.startsWith(d.slice(0, 4)))
              .map((x) => x.date + "　" + x.text)
              .join("\n"),
          ],
          { type: "text/plain" },
        ),
        "回忆册-" + d.slice(0, 4) + ".txt",
      );
  }
}
