import { houseOption21, includeHouse21, passwordField21 } from "./vault.js";
import { version as releaseNumber } from "./version.js";
const version = releaseNumber + " 正式版";
import {
  quickSupported,
  quickBinding,
  quickPassword,
  registerQuick,
  confirmQuick,
  disableQuick,
  quickPass,
  active21,
  begin21,
  enter21,
  inspect21,
  configured21,
  rotate21,
  minutes21,
  readStore21,
  mailRecord21,
  decodeMail21,
  storeMail21,
  outputKey21,
  fileKey21,
  forget21,
  pair21,
  rememberPair21,
} from "./love17-access.js";
import { newPassword, validateBox } from "./love17-core.js";
import { requiredBillLimit } from "./storage.js";
import {
  comfortPage,
  applyComfort,
  manualMode,
  watchComfort,
  savedComfort,
  effectiveMode,
} from "./comfort18.js";
import { quickPage, reminder, shortcuts } from "./quick18.js";
import {
  authorizeMonths,
  monthPage,
  pickRows,
  renderDifferences,
  mergePlan,
  reviewMerge,
  markChanges,
  proofText,
  checkSpace,
} from "./safety18.js";
import { center, landing } from "./center.js";
import { checkLinks, affectedClosings } from "./business.js";
import { windowList } from "./window.js";
let paged = false;
import { trace } from "./assistant.js";
import { vault, countPhotos, differences } from "./vault.js";
import { arrange, layout, together } from "./home.js";
import { insights } from "./insights.js";
import { queue155, workday, gallery } from "./workspace.js";
import { world, partition, visit, conditions } from "./personal.js";
import { deposits, state } from "./work.js";
import { createIntake } from "./intake.js";
import { gestures, recordChanges, logView } from "./session.js";
const offsets = new Map();
let unmount;
function clearWorld() {
  unmount?.();
  unmount = null;
}
import { desk } from "./desk.js";
import { invalidate, balanced, compare } from "./work.js";
import { companions } from "./studio.js";
function studioViews() {
  return companions({
    idx,
    rows,
    profile,
    modal,
    book,
    preferences,
    formPage,
    letterIndex,
  });
}
import { editEntry } from "./editor.js";
function editor(...args) {
  return editEntry(
    {
      book,
      again: editor,
      profile,
      classic,
      rows,
      date,
      idx,
      remaining,
      modal,
      run,
      async saveEntry(entry, prior, draft) {
        const pendingBook = book;
        const conflict = await hasChanged(book.revision);
        if (conflict) {
          const current = await load();
          check(
            !current.locked && !current.hide,
            "请解锁或恢复显示后核对，尚未写入",
          );
          const other = current.records.find((x) => x.id === entry.id);
          if (prior) {
            await hydrate([prior]);
            check(
              other && !other.deleted,
              "另一窗口已移除原账，已保留当前表单",
            );
            if (JSON.stringify(other) !== JSON.stringify(prior)) {
              check(
                confirm(
                  "另一窗口修改了同一笔。最新记录是 " +
                    other.item +
                    " " +
                    money(other.fen) +
                    " " +
                    other.method +
                    "，本页为 " +
                    entry.item +
                    " " +
                    money(entry.fen) +
                    " " +
                    entry.method +
                    "。确认用本页全部字段及附件替换最新记录？取消可保留当前表单。",
                ),
                "保留当前输入，未覆盖",
              );
            } else
              check(
                confirm("账本在另一窗口更新。保留其他变动并保存本笔？"),
                "已保留当前表单",
              );
          } else
            check(
              !other &&
                confirm(
                  "另一窗口已更新，现有 " +
                    current.records.length +
                    " 笔。核对是否重复后，确认追加当前输入？",
                ),
              "已保留输入",
            );
          book = current;
          profile = checkedProfile(book.profile || {});
        }
        try {
          await save(
            {
              records: prior
                ? book.records.map((x) => (x.id === entry.id ? entry : x))
                : [...book.records, entry],
            },
            false,
            null,
            draft,
          );
        } catch (e) {
          book = pendingBook;
          profile = checkedProfile(book.profile || {});
          throw e;
        }
        return book.revision;
      },
      savedDate(v) {
        date = v;
        resetFilters();
      },
      finish,
      toast,
    },
    ...args,
  );
}
import {
  $,
  main,
  dialog,
  esc,
  btn,
  icon,
  pad,
  iso,
  today,
  dt,
  shift,
  amount,
  heading,
  glyph,
  tabs,
  line,
  field,
} from "./ui.js";
import {
  personalLedger,
  hasChanged,
  hydrate,
  linkBook21,
  linkedBook21,
  unlock,
  lock,
  protectedBook,
  historyDays,
  restoreDay,
} from "./storage.js";
import { checkedProfile, ensureBackupFits } from "./ledger.js";
import { calculate, due, indexRows, excel } from "./tools.js";
import { trends, card, channelReport, channelView } from "./report.js";
import {
  cat,
  dates,
  mood,
  themes,
  names,
  note,
  occasion,
  greeting,
  decorate,
} from "./companion.js";
let cachedRecords;
let classic = false;
try {
  classic = localStorage.getItem("xy12.layout") === "11";
} catch {}
let idx,
  profile,
  reportRows = [],
  reportLabel = "",
  criteria = {},
  limit = 60,
  selected = new Set(),
  batch = false,
  folded = new Set(),
  letterIndex = 0,
  previewProfile,
  importingFile = false,
  verification = false,
  dayLimit = 50;
import I from "./icons.js";
import {
  check,
  kinds,
  cents,
  totals,
  backup,
  read,
  openLedger,
  load,
  commit,
  validate,
  validDate,
} from "./ledger.js";
const pages = ["首页", "流水", "工作", "我的"],
  symbols = ["house", "receipt-text", "chart-column", "user-round"];
let book,
  rows = [],
  page = 0,
  date = today(),
  lastDay = date,
  filter = "",
  query = "",
  period = "月",
  preview,
  waiting,
  ready = false,
  persisted = false,
  timer,
  busy = false;
const month = () => date.slice(0, 7);
const money = (n) =>
  book.hide
    ? "••••"
    : (n < 0 ? "−" : "") +
      Math.floor(Math.abs(n) / 100).toLocaleString("en-US") +
      "." +
      pad(Math.abs(n) % 100);
function toast(s) {
  let el = $("output");
  (dialog.open ? dialog : document.body).append(el);
  el.textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (el.textContent = ""), 3400);
}
let clearPhoto;
const intake = createIntake({
  modal,
  formPage,
  save,
  finish,
  toast,
  onClear(fn) {
    clearPhoto = () => {
      fn();
      clearPhoto = null;
    };
  },
  current: () => book,
  saved(d) {
    date = d;
    page = 0;
  },
});
const smart = intake.smart;
function close() {
  intake.discard();
  clearWorld();
  clearPhoto?.();
  document.body.append($("output"));
  dialog.close();
  dialog.innerHTML = "";
  restorePlan = null;
  preview = null;
  previewProfile = null;
  importingFile = false;
}
function modal(title, body) {
  clearWorld();
  clearPhoto?.();
  document.body.append($("output"));
  dialog.innerHTML =
    "<header><h2>" +
    title +
    "</h2>" +
    icon("close", "x", "关闭") +
    "</header>" +
    body;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const live = (rs) => rs.filter((r) => !r.deleted);
const itemIcon = (r) =>
  ({
    停车费: "car",
    交通: "car",
    维修: "wrench",
    物业费: "building-2",
    采购: "shopping-bag",
    餐饮: "coffee",
    押金: "wallet",
    租金: "house",
  })[r.item] ||
  { income: "banknote", expense: "shopping-bag", deposit: "hand-coins" }[
    r.type
  ];
function list(rs) {
  if (!rs.length)
    return (
      '<div class="empty">' +
      (profile.hideCat || profile.workMode ? glyph("book-heart") : cat(3)) +
      "<strong>这一页，还等着你来写</strong>" +
      btn("new", "记一笔 " + I["arrow-right"], "text") +
      "</div>"
    );
  return rs
    .map((r) =>
      btn(
        "row:" + r.id,
        glyph(itemIcon(r), r.type) +
          "<span>" +
          esc(
            book.hide ? kinds[r.type] : r.fen < 0 ? "退还 · " + r.item : r.item,
          ) +
          "<small>" +
          esc(
            (r.photo ? "附票 · " : "") +
              (!book.hide
                ? (r.refundOf
                    ? "退款 · "
                    : r.group
                      ? "组合 · "
                      : r.obligation
                        ? "往来 · "
                        : "") + (r.party ? r.party + " · " : "")
                : "") +
              (r.time || "").slice(0, 5) +
              " · " +
              (book.hide ? "已隐藏" : r.method) +
              (!book.hide && r.note ? " · " + r.note : ""),
          ) +
          '</small></span><b class="' +
          r.type +
          '">' +
          (book.hide ? "" : r.type === "expense" || r.fen < 0 ? "−" : "+") +
          money(Math.abs(r.fen)) +
          "</b>",
        "row" +
          (batch && page === 1
            ? selected.has(r.id)
              ? " picked"
              : " selectable"
            : ""),
      ),
    )
    .join("");
}
function dated(rs) {
  let last = "";
  return rs.length
    ? rs
        .map((r) => {
          let s = last === r.date ? "" : "<h3>" + r.date + "</h3>";
          last = r.date;
          return s + list([r]);
        })
        .join("")
    : list([]);
}
function picker() {
  return (
    '<div class="picker">' +
    icon("prev", "chevron-left", "上个月", "") +
    btn(
      "date",
      (date.slice(0, 4) === today().slice(0, 4)
        ? +month().slice(-2) + " 月 "
        : month()) + I["chevron-down"],
      "month",
      month() + " 选择日期",
    ) +
    icon("next", "chevron-right", "下个月", "") +
    "</div>"
  );
}
import { mountBalance } from "./world.js";
let unmountBalance,
  dailyCard = false;
function showBalance() {
  const monthly = totals(idx.months.get(month()) || []),
    daily = totals(idx.days.get(date) || []);
  const t = dailyCard ? daily : monthly;
  const dayLabel = date === today() ? "今日" : date.slice(5).replace("-", "/");
  const simple = profile.hideCat || profile.workMode;
  const closed = balanced(profile.closes[today()]);
  const pose = simple
    ? -1
    : profile.pose < 0 && closed && !occasion(profile, today())
      ? 6
      : mood(profile, today(), new Date().getHours());
  unmountBalance = mountBalance($("#balance14"), {
    hidden: !!book.hide,
    petName: profile.petName,
    periodLabel: dailyCard ? dayLabel + "结余" : "本月结余",
    net: money(t.net),
    pose,
    closed: !simple && closed,
    occasion: simple ? "" : occasion(profile, today()),
    weather: document.body.dataset.weather,
    night: document.body.dataset.theme === "5",
    caption: dailyCard
      ? "本月结余 " + money(monthly.net)
      : dayLabel + "净收支 " + money(daily.net),
    icons: I,
    stats: Object.keys(kinds).map((key, j) => ({
      key,
      title: kinds[key] + (j === 2 ? "净额" : ""),
      icon: ["arrow-down-left", "arrow-up-right", "wallet"][j],
      value: money(t[key]),
    })),
  });
}
function home() {
  const dueCount = idx.openCount;
  const triggers = conditions(profile, book.started);
  const surprises = profile.gifts.filter(
    (g) =>
      !profile.opened.includes(g.id) &&
      (!g.date || g.date <= today()) &&
      (g.when === "随时" || triggers.includes(g.when)),
  ).length;

  const day = idx.days.get(date) || [];
  const start = shift(date, -((dt(date).getDay() + 6) % 7));
  const week = [..."一二三四五六日"]
    .map((s, i) => {
      let d = shift(start, i);
      return btn(
        "day:" + d,
        s + "<b>" + Number(d.slice(-2)) + "</b><u></u>",
        (d === date ? "selected " : "") + (idx.days.has(d) ? "dot" : ""),
        d,
      );
    })
    .join("");
  return (
    "<div>" +
    heading(
      '<span class="brand">' + I["book-heart"] + "小妍账本</span>",
      picker(),
    ) +
    (profile.hideCat || profile.workMode
      ? ""
      : '<div class="hello">' +
        I.heart +
        (occasion(profile, today()) ||
          (triggers.includes("13:14")
            ? "13:14 · 喜欢你"
            : triggers.includes("久别重逢")
              ? "好久不见，小妍"
              : "") ||
          (balanced(profile.closes[today()])
            ? "今天已对平，辛苦啦"
            : profile.care &&
                ((idx.days.get(today())?.length || 0) >= 20 ||
                  new Date().getHours() >= 22 ||
                  new Date().getHours() < 6)
              ? "忙完这一笔，休息一下吧"
              : greeting(new Date().getHours()))) +
        btn("world", I.heart + (surprises ? " 有惊喜" : " 彩蛋墙"), "text") +
        btn("letter", I.mail + " 拆信", "text") +
        "</div>") +
    '<div id="balance14"></div>' +
    (!book.hide && profile.workMode
      ? '<small class="mode14">工作模式 · 私人内容已隐藏</small>'
      : "") +
    '<div class="quick">' +
    ["收入", "支出", "暂收", "日结"]
      .map((k, i) =>
        btn(
          ["new:income", "new:expense", "new:deposit", "daily"][i],
          glyph(
            ["banknote", "shopping-bag", "wallet", "calendar-check"][i],
            ["income", "expense", "deposit", "rose"][i],
          ) + k,
        ),
      )
      .join("") +
    '</div><div class="launch">' +
    btn("smart", I.sparkles + " 一句话记账") +
    btn("scan14", I.upload + " 拍票") +
    btn(
      "plans",
      I["calendar-check"] +
        " 模板" +
        (due(profile.plans, rows, today()).length ? " · 待记" : ""),
    ) +
    "</div>" +
    (book.hide
      ? ""
      : '<div class="tasks14">' +
        btn(
          "workday",
          I["calendar-check"] +
            " " +
            (date === today() ? "今日" : date.slice(5)) +
            "工作台 · 日结" +
            state(profile.closes[date]) +
            I["chevron-right"],
          "task14",
        ) +
        '<div class="workbar">' +
        btn("deskDeposit", "押金管理" + (dueCount ? " · " + dueCount : "")) +
        btn("deskAudit", "查错补记") +
        btn("deskHistory", "日结历史") +
        "</div>" +
        "</div>" +
        (idx.popular.length
          ? '<div class="quick13" aria-label="快捷记账">' +
            idx.popular
              .slice(0, 3)
              .map(({ item, sample }, i) =>
                btn(
                  "deskQuick:" + i,
                  "＋ " + esc(item) + " · " + money(sample.fen),
                  "",
                  "快速记" +
                    kinds[sample.type] +
                    " " +
                    item +
                    " " +
                    money(sample.fen),
                ),
              )
              .join("") +
            "</div>"
          : "") +
        (book.records.length
          ? btn("health", I["shield-check"] + esc(health()), "backup13")
          : "") +
        (Object.values(profile.closes).some((c) => !balanced(c))
          ? btn("deskHistory", "有日结待复核或存在差额", "text")
          : "")) +
    '</div><div class="paper">' +
    heading(
      (date === today()
        ? "今天"
        : +date.slice(5, 7) + " 月 " + Number(date.slice(-2)) + " 日") +
        "<small>共 " +
        day.length +
        " 笔</small>",
      date === today()
        ? icon("date", "calendar-days", "选择日期")
        : btn("today", "回今天", "text"),
    ) +
    '<div class="week">' +
    week +
    "</div>" +
    list(day.slice(0, dayLimit)) +
    (day.length > dayLimit ? btn("moreday", "加载更多", "secondary") : "") +
    "</div>"
  );
}
function records() {
  return (
    heading("账目明细", picker()) +
    (book.hide
      ? "<section>金额已隐藏，搜索与明细已暂停。" +
        btn("hide", "显示金额", "secondary") +
        '<div id="results"></div></section>'
      : "<section>" +
        tabs("filter", { "": "全部", ...kinds }, filter) +
        '<label class="search">' +
        I.search +
        '<input type="search" placeholder="搜本月事项、备注或方式" value="' +
        esc(query) +
        '"></label><div class="spread">' +
        btn(
          "advanced",
          I["settings-2"] +
            (Object.keys(criteria).length ? " 筛选中" : " 筛选"),
          "text",
        ) +
        btn("batch", batch ? "结束多选" : "批量修改", "text") +
        "</div>" +
        (batch ? btn("applyBatch", "修改已选账目", "secondary") : "") +
        '<div id="results"></div></section>')
  );
}
function results() {
  if (book.hide) return;
  const rs = (
    criteria.from || criteria.to || criteria.all
      ? rows
      : idx.months.get(month()) || []
  ).filter(
    (r) =>
      (!filter || r.type === filter) &&
      (!criteria.from || r.date >= criteria.from) &&
      (!criteria.to || r.date <= criteria.to) &&
      (!criteria.method ||
        r.method.includes(criteria.method) ||
        r.split.some((p) => p.method.includes(criteria.method))) &&
      (!criteria.min || Math.abs(r.fen) >= criteria.min) &&
      (criteria.max == null || Math.abs(r.fen) <= criteria.max) &&
      [
        r.item,
        r.party || "",
        r.fieldName || "",
        r.fieldValue || "",
        r.reference || "",
        r.method,
        r.note,
        (r.fen / 100).toFixed(2),
      ].some((s) => s.includes(query)),
  );
  if (rs.length > 500 && !batch && !paged && !profile.large && !classic)
    return windowList($("#results"), rs, list, btn);
  let html = "",
    prev = "";
  for (const r of rs.slice(0, limit)) {
    if (prev !== r.date) {
      prev = r.date;
      html += btn(
        "fold:" + r.date,
        I[folded.has(prev) ? "chevron-right" : "chevron-down"] + prev,
        "group",
      );
    }
    if (!folded.has(prev)) html += list([r]);
  }
  $("#results").innerHTML =
    html +
    (rs.length > limit
      ? btn("more", "继续查看 · " + limit + " / " + rs.length, "secondary")
      : "") +
    (rs.length ? "" : list([]));
  if (batch)
    $("[data-a=applyBatch]").textContent = "修改已选 " + selected.size + " 笔";
}
function report() {
  const start = shift(date, -((dt(date).getDay() + 6) % 7));
  const rs = rows.filter((r) =>
    period === "周"
      ? r.date >= start && r.date <= shift(start, 6)
      : r.date.startsWith(date.slice(0, { 日: 10, 月: 7, 年: 4 }[period])),
  );
  reportRows = rs;
  reportLabel =
    period === "周"
      ? start + " 至 " + shift(start, 6)
      : date.slice(0, { 日: 10, 月: 7, 年: 4 }[period]);
  const t = totals(rs);
  const channels = book.hide ? null : channelReport(rs);
  return (
    heading("收支报表", btn("date", date + " " + I["calendar-days"], "text")) +
    (book.hide
      ? ""
      : '<div class="launch155">' +
        (classic
          ? ""
          : btn("hub:main", I["book-heart"] + "<span>工作中心</span>")) +
        btn(
          "insight:month",
          I.sparkles + "<span>月度总结<small>对比与波动</small></span>",
        ) +
        btn(
          "insight:year",
          I["calendar-days"] + "<span>年度报告<small>逐月收支</small></span>",
        ) +
        "</div>") +
    '<section class="overview155">' +
    tabs("period", { 日: "按日", 周: "按周", 月: "按月", 年: "按年" }, period) +
    "<p>" +
    (period === "周"
      ? start + " 至 " + shift(start, 6)
      : date.slice(0, { 日: 10, 月: 7, 年: 4 }[period])) +
    " · " +
    rs.length +
    ' 笔</p><div class="total">结余 <b>¥ ' +
    money(t.net) +
    "</b></div>" +
    (channels && rs.length ? channelView(channels, money) : summary(t)) +
    (book.hide
      ? ""
      : '<div class="exports">' +
        btn("xlsx", I["file-spreadsheet"] + " Excel") +
        btn("png", I.download + " 存为图片") +
        "</div>") +
    "</section>" +
    (book.hide
      ? ""
      : '<section class="reportTools20">' +
        line("deskReport:1", "calendar-days", "一键生成月报", month()) +
        line(
          "deskReports",
          "file-spreadsheet",
          "工作报表",
          "交接、月报、渠道、押金与异常 · PDF / Excel",
        ) +
        line(
          "deskBills",
          "receipt-text",
          "微信与支付宝账单核对",
          "从 CSV 或 XLSX 查找漏记",
        ) +
        "</section>") +
    (book.hide || !rs.length ? "" : trends(rs, period, date, shift, money)) +
    (book.hide
      ? ""
      : '<section class="category20"><h2>分类汇总</h2>' +
        channelView(channels, money, true) +
        "</section>")
  );
}
function summary(t) {
  return (
    Object.keys(kinds)
      .map(
        (k) =>
          '<p class="spread">' +
          kinds[k] +
          (k === "deposit" ? "净额" : "") +
          '<b class="' +
          k +
          '">' +
          money(t[k]) +
          "</b></p>",
      )
      .join("") +
    '<p class="spread">实际净流入<b>' +
    money(t.net + t.deposit) +
    "</b></p>"
  );
}
function mine() {
  return (
    heading(
      "我的账本",
      protectedBook()
        ? btn("lock", I["lock-keyhole"] + " 锁定", "text")
        : btn("security", I["shield-check"] + " 加密", "text"),
    ) +
    (profile.hideCat || profile.workMode
      ? ""
      : btn(
          "studio",
          cat(profile.avatar) +
            "<span><strong>小妍的手账</strong><small>记账 " +
            idx.days.size +
            " 天 · " +
            rows.length +
            " 笔</small></span>" +
            I["chevron-right"],
          "profile",
        )) +
    '<section class="mineGroup20"><h2>日常与偏好</h2>' +
    line(
      "custom15",
      "book-heart",
      "首页布局",
      profile.workMode ? "工作模式" : "生活模式",
    ) +
    (profile.workMode || profile.hideCat
      ? ""
      : line("together", "heart", "我们的小日子", "愿望、合照与纪念日")) +
    line("quick18", "plus", "随手记", "快速收款、选截图、收工提醒") +
    line(
      "comfort18",
      "sparkles",
      "外观与使用习惯",
      "字号、天气、单手与自动切换",
    ) +
    (!profile.workMode && !book.hide && !profile.hideCat
      ? line("love18", "heart", "两个人的小屋", "收信、回信与共同愿望")
      : "") +
    '</section><section class="mineGroup20"><h2>账本安全</h2>' +
    line("vault15", "shield-check", "数据保险箱", "分卷、增量备份与试恢复") +
    line(
      "security",
      "lock-keyhole",
      "密码与安全",
      protectedBook()
        ? active21()
          ? "主密码 · " + minutes21() + " 分钟锁定"
          : "合并原密码 · 2 分钟锁定"
        : configured21()
          ? "管理主密码 · 当前账套未加密"
          : "可选 · 直接记账无需密码",
    ) +
    line(
      "snapshots",
      "clock-3",
      "历史快照与撤销",
      "保留最近 " + (book.keep || 30) + " 天",
    ) +
    line(
      "gallery",
      "receipt-text",
      "票据仓库",
      book.hide ? "已隐藏" : countPhotos(rows) + " 张",
    ) +
    line("journal", "clock-3", "操作历史", "最近 2000 条本机变动") +
    line("deskMove", "smartphone", "换手机助手") +
    line(
      "health",
      "shield-check",
      "备份检查",
      book.hide ? "已隐藏" : health(),
    ) +
    "</section>" +
    '<section class="mineGroup20"><h2>文件与恢复</h2>' +
    line(
      "export",
      "download",
      "加密备份",
      book.baseline
        ? "已记录保存日期 " + book.saved
        : "建议每周保存到 iCloud 云盘",
    ) +
    line("import", "upload", "导入账本", "支持旧账和新版加密文件") +
    line(
      "parts",
      "shield-check",
      "分区备份与恢复",
      profile.workMode ? "工作账本" : "工作账本、私人空间分别保存",
    ) +
    (book.previous ? line("undo", "rotate-ccw", "找回导入前的账本") : "") +
    line(
      "trash",
      "trash-2",
      "回收站",
      book.records.length - rows.length + " 笔",
    ) +
    '</section><section class="mineGroup20"><h2>显示与模式</h2>' +
    line(
      "theme",
      "palette",
      "主题配色",
      profile.seasons ? "四季自动换装" : themes[profile.theme],
    ) +
    line(
      "hide",
      book.hide ? "eye-off" : "eye",
      book.hide ? "显示金额" : "隐藏金额",
    ) +
    line(
      "large14",
      "settings-2",
      profile.large ? "恢复标准字号" : "使用大字号",
    ) +
    line(
      "workMode",
      "book-heart",
      profile.workMode ? "退出工作模式" : "开启工作模式",
      "切换首页与私人入口",
    ) +
    '</section><section class="mineGroup20"><h2>更多设置</h2>' +
    (profile.workMode
      ? ""
      : line("world", "heart", "小妍的彩蛋墙", "礼物、心情和猫猫小屋") +
        line("studio", "heart", "小妍猫与纪念日", "头像、信箱和装扮")) +
    line("plans", "calendar-check", "模板与周期账目") +
    line("changelog", "book-heart", "更新记录与恢复") +
    line("help", "smartphone", "添加到手机桌面") +
    line(
      "storage",
      "shield-check",
      "本机存储与离线使用",
      ready ? "离线资源已就绪" : "离线资源尚未就绪",
    ) +
    (waiting ? line("update", "download", "安装新版本") : "") +
    '</section><p class="center">小妍账本 · ' +
    version +
    "</p>"
  );
}
function render() {
  if (cachedRecords !== book.records) {
    cachedRecords = book.records;
    rows = live(book.records).sort(
      (a, b) =>
        (b.date + b.time).localeCompare(a.date + a.time) || b.stamp - a.stamp,
    );
    idx = indexRows(rows);
    idx.byId = new Map(book.records.map((r) => [r.id, r]));
    idx.openCount = deposits(rows, today()).list.filter(
      (x) => x.left > 0,
    ).length;
  }
  profile = checkedProfile(book.profile || { theme: book.mint ? 2 : 0 });
  profile.workMode = effectiveMode(profile);
  decorate(
    profile.workMode
      ? { ...profile, theme: 2, seasons: false, hideCat: true, weather: "sun" }
      : profile,
    today(),
  );
  document.body.classList.toggle("large14", profile.large);
  document.body.classList.toggle("work14", profile.workMode);
  document.body.dataset.room = document.body.dataset.theme;
  document.body.classList.toggle(
    "simple14",
    profile.hideCat || profile.workMode,
  );

  document.body.classList.toggle("classic", classic);
  if (
    !profile.quiet &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const before = main.dataset.page;
    if (before !== undefined && before !== String(page))
      main.animate(
        [
          { opacity: 0.4, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 180 },
      );
  }
  main.dataset.page = page;
  main.className = page === 0 ? "home" : "";
  unmountBalance?.();
  unmountBalance = null;
  main.innerHTML = [home, records, report, mine][page]();
  if (page === 0) {
    showBalance();
    if (!classic) arrange(main, profile);
  }
  document.body.classList.toggle(
    "left16",
    profile.ops?.find((x) => x.kind === "设置")?.name === "左手",
  );
  if (!classic && !book.hide) {
    if (page === 0) {
      const task = main.querySelector(".task14");
      if (task) {
        const line = document.createElement("div");
        line.className = "taskLine16";
        task.before(line);
        line.append(task);
        line.insertAdjacentHTML(
          "beforeend",
          btn("hub:main", "工作中心", "hub16"),
        );
        line.parentElement.insertAdjacentHTML(
          "afterend",
          landing(profile, rows, money),
        );
      }
    }
    if (page === 3)
      main.firstElementChild?.insertAdjacentHTML(
        "afterend",
        line(
          "hub:main",
          "sparkles",
          "工作中心",
          "快捷收费 · 往来 · 班次 · 安全检查",
        ),
      );
  }
  if (page === 1) results();
  if (
    page === 0 &&
    !profile.quiet &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !book.hide
  )
    $(".balance strong").animate(
      [
        { opacity: 0.7, transform: "translateY(3px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220 },
    );
  if (personalLedger)
    main.insertAdjacentHTML(
      "afterbegin",
      '<p class="mode14">个人账套 · 与主账本分开存储及备份</p>',
    );
  if (page === 3 && !book.hide && !profile.workMode)
    main.insertAdjacentHTML(
      "beforeend",
      line(
        "switch16",
        "book-heart",
        personalLedger ? "返回主账本" : "切换到独立个人账套",
        "可共用主密码，账目各自保存",
      ),
    );
  if (book.migrationPending)
    main.insertAdjacentHTML(
      "afterbegin",
      '<section role="alert">空间不足，旧账仍在。先备份，腾出空间后重开。请勿清除网站数据。' +
        btn("export", "导出旧账", "primary") +
        "</section>",
    );
  if (classic && page === 3)
    main.insertAdjacentHTML(
      "afterbegin",
      btn("layout", "返回手账界面", "secondary"),
    );
  if (
    page === 0 &&
    !book.records.length &&
    !navigator.standalone &&
    !matchMedia("(display-mode: standalone)").matches
  )
    main.insertAdjacentHTML(
      "beforeend",
      btn("help", I.smartphone + " 添加到手机桌面", "text install"),
    );
  if (
    page === 0 &&
    book.records.length &&
    !book.hide &&
    shift((book.baseline && book.saved) || book.started || today(), 7) <=
      today()
  )
    main.insertAdjacentHTML(
      "beforeend",
      line(
        "export",
        "shield-check",
        "给账本留份备份",
        "加密后存到「文件」，换手机也能找回",
      ),
    );
  $("nav").innerHTML = pages
    .map(
      (p, i) =>
        (i === 2 ? icon("new", "plus", "记一笔", "add") : "") +
        btn("page:" + i, I[symbols[i]] + p, page === i ? "current" : ""),
    )
    .join("");
  $("nav .current")?.setAttribute("aria-current", "page");
  applyComfort(profile);
  checkOpening();
}
const remaining = (r) =>
  r.fen + rows.filter((x) => x.parent === r.id).reduce((n, x) => n + x.fen, 0);
function detail(r) {
  let left = r.type === "deposit" && r.fen > 0 ? remaining(r) : 0;
  modal(
    esc(r.item),
    '<div class="total">' +
      kinds[r.type] +
      "<b>¥ " +
      money(r.fen) +
      "</b></div><p>" +
      r.date +
      " " +
      esc(r.time) +
      " · " +
      esc(r.method) +
      "</p>" +
      r.split
        .map(
          (p) =>
            '<p class="spread">' +
            esc(p.method) +
            "<b>" +
            money(p.fen) +
            "</b></p>",
        )
        .join("") +
      "<p>" +
      esc(r.note) +
      "</p>" +
      (r.photo
        ? '<details><summary>查看票据照片</summary><img loading="lazy" decoding="async" alt="这笔账的票据" src="' +
          esc(r.photo) +
          '">' +
          (r.morePhotos || [])
            .map(
              (x) => '<img loading="lazy" alt="附加凭证" src="' + esc(x) + '">',
            )
            .join("") +
          "</details>"
        : "") +
      (r.deleted
        ? line("restore:" + r.id, "rotate-ccw", "恢复这笔账")
        : (left > 0
            ? line(
                "refund:" + r.id,
                "hand-coins",
                "退还押金",
                "剩余 " + money(left),
              )
            : "") +
          (r.type === "income" &&
          r.fen >
            rows
              .filter((x) => x.refundOf === r.id)
              .reduce((n, x) => n + x.fen, 0)
            ? line(
                "hub:refund:" + r.id,
                "rotate-ccw",
                "按原收入退款",
                "作为关联支出，月度观察单列退款",
              )
            : "") +
          line(
            "hub:history:" + r.id,
            "clock-3",
            "变更与关联",
            [
              r.party,
              r.reference,
              r.dueDate,
              r.fieldName && r.fieldName + " " + r.fieldValue,
            ]
              .filter(Boolean)
              .join(" · "),
          ) +
          line("edit:" + r.id, "pencil", "编辑") +
          (r.fen > 0
            ? line("copy:" + r.id, "copy", "复制到今天") +
              line("template:" + r.id, "calendar-days", "设为模板")
            : "") +
          line("delete:" + r.id, "trash-2", "移到回收站")),
  );
}
async function save(change, replacing = false, reason = null, draft = null) {
  await hydrate(change.records || book.records);
  let audit;
  if (change.records && !replacing) {
    const closes = invalidate(profile.closes, book.records, change.records);
    if (closes !== profile.closes)
      change.profile = { ...(change.profile || profile), closes };
    audit = authorizeMonths(book, profile, change);
    if (!audit && profile.ops?.find((x) => x.kind === "设置")?.guard) {
      const days = affectedClosings(profile.closes, closes);
      if (days.length) {
        change.reason16 = prompt(
          "从 " +
            days[0] +
            " 起共 " +
            days.length +
            " 天的日结需要复核。请填写更正原因（最多 120 字）",
        )?.trim();
        check(
          change.reason16 && change.reason16.length <= 120,
          "请填写 1 到 120 字的更正原因，原账未改动",
        );
      }
    }
  } else audit = authorizeMonths(book, profile, change);
  if (change.profile) change.profile = checkedProfile(change.profile);
  if (change.records || change.profile)
    checkLinks(
      change.records || book.records,
      (change.profile || profile).ops || [],
    );
  if (change.records || change.profile) {
    change.unbacked = true;
    ensureBackupFits(
      change.records || book.records,
      change.profile || profile,
      true,
    );
  }
  if (change.records || reason === "closing")
    change.log = recordChanges(book, change, reason, replacing);
  if (audit)
    change.log = [audit, ...(change.log || book.log || [])].slice(0, 2000);
  Object.assign(change, markChanges(book, change, replacing));
  delete change.reason16;
  book = await commit(
    { started: today(), ...book, ...change },
    replacing && (importingFile || reason === "partition"),
    reason || (change.records ? "change" : "settings"),
    draft,
  );
  if (change.records && book.records.length === 1)
    navigator.storage
      ?.persist?.()
      .then((ok) => (persisted = ok))
      .catch(() => {});
}
function finish(msg) {
  const entrySaved = msg === "已保存" && $("#editor") && !book.hide;
  close();
  render();
  if (entrySaved) savedComfort(profile);
  toast(msg);
}
async function run(action) {
  if (busy) return;
  busy = true;
  try {
    await action();
  } catch (e) {
    toast(
      e instanceof SyntaxError || e instanceof TypeError
        ? "内容无法读取，请检查文件或浏览器设置"
        : e.message,
    );
  } finally {
    busy = false;
  }
}
let restorePlan;
function previewBook(data, settings = null, fromFile = false, house = null) {
  importingFile = fromFile;
  previewProfile = settings;
  validate(data);
  preview = data;
  const active = live(data);
  const delta = compare(book.records, data);
  restorePlan = {
    revision: book.revision,
    delta: delta.filter(([, , incoming]) => incoming),
    restoreIds: new Set(),
  };
  const describe = (r) =>
    r
      ? (r.deleted ? "回收站 " : "") +
        r.date +
        " " +
        r.time +
        " " +
        kinds[r.type] +
        " " +
        r.item +
        " " +
        money(r.fen) +
        " " +
        r.method +
        (r.photo ? " · 附票" : "")
      : "无";
  const counts = new Map();
  for (const [k] of delta) counts.set(k, (counts.get(k) || 0) + 1);
  modal(
    "核对导入内容",
    "<p>" +
      differences(book, profile, { records: data, profile: settings }, delta)
        .text +
      "</p><p>有效账目 " +
      active.length +
      " 笔，回收站 " +
      (data.length - active.length) +
      " 笔。</p>" +
      summary(totals(active)) +
      "<p>当前账本</p>" +
      summary(totals(rows)) +
      "<details><summary>按记录编号比较 · " +
      ([...counts].map(([k, n]) => k + " " + n).join(" / ") || "无账目差异") +
      "</summary>" +
      '<div id="restoreDiff"></div><button type="button" id="diffPrev" class="text">上一页</button><button type="button" id="diffNext" class="text">下一页</button>' +
      "</details><p>将恢复 " +
      Object.keys(settings?.closes || {}).length +
      " 天日结，" +
      countPhotos(data) +
      " 张票据。</p>" +
      "<p>将替换现有的 " +
      rows.length +
      (fromFile
        ? " 笔账目，保留本次导入前的副本。"
        : " 笔账目。可在历史快照中撤销本次恢复。") +
      (settings
        ? "同时恢复主题、模板、信箱和礼物（" +
          (settings.gifts?.length || 0) +
          " 份），会覆盖本机私人空间。"
        : "仅恢复账目和回收站，清空现有日结。") +
      "</p>" +
      (fromFile && delta.some(([k, , r]) => k === "新增" && !r.deleted)
        ? btn("merge16", "仅补入本机没有的流水", "secondary")
        : "") +
      (delta.some(([, , row]) => row)
        ? btn("pick18:0", "只恢复选中的流水和票据", "secondary")
        : "") +
      (house
        ? "<p>另含小屋 " +
          house.letters.length +
          " 封信和猫窝。请先合并小屋，再决定是否替换账本。只替换账本不会改动小屋。</p>" +
          btn("mergeHouse21", "只合并小屋", "secondary")
        : "") +
      btn("replace", "确认替换账本", "primary") +
      btn("close", "取消", "secondary"),
  );
  renderDifferences(delta, describe);
  if (house) {
    const trigger = $('[data-a="mergeHouse21"]');
    trigger.onclick = (e) => {
      e.stopPropagation();
      run(async () => {
        check(!profile.workMode && !book.hide, "请先退出工作模式并恢复显示");
        check(active21(), "请先在密码与安全中启用主密码，再重新选择文件");
        const record = await mailRecord21(),
          current = await decodeMail21(record);
        const ids = new Set(current?.letters.map((x) => x.id) || []);
        const added = house.letters.filter((x) => !ids.has(x.id));
        if (
          !confirm(
            "补入 " +
              added.length +
              " 封信，重号保留本机版本。" +
              (current ? "保留现有猫窝。" : "一并恢复猫窝。") +
              "将使用主密码保护小屋，账目不变。",
          )
        )
          return;
        const value = validateBox({
          letters: [...(current?.letters || []), ...added],
          cat: current?.cat || house.cat,
        });
        check(
          JSON.stringify(value).length <= 120e6,
          "小屋空间不足，合并已取消",
        );
        await storeMail21(record, value);
        trigger.disabled = true;
        trigger.textContent = "已合并小屋，账本未改动";
      });
    };
  }
}
async function transfer(out, verify = false) {
  const extra = out ? await houseOption21(profile) : "";
  verification = verify;
  modal(
    out ? "加密备份" : verify ? "验证备份（不写入）" : "导入账本",
    '<form id="transfer">' +
      (out
        ? "<p>保存当前账套的流水、票据、日结、设置和私人内容。导出后选「存储到文件 → iCloud 云盘」。旧文件仍用原密码。</p>"
        : '<p>选择小妍账本的 .xybak 或 JSON 文件，只在本机读取。未加密文件可留空。</p><input type="file" aria-label="选择备份" required>') +
      passwordField21(out) +
      extra +
      '<button class="primary">' +
      (out ? "生成加密文件" : "预览账本") +
      "</button></form>",
  );
  const form = $("#transfer");
  form.onsubmit = (e) => {
    e.preventDefault();
    run(async () => {
      const input = form.elements.password?.value;
      const pass = out
        ? await outputKey21(input, form.elements.repeat21?.value)
        : input || fileKey21();
      if (out) {
        const house = await includeHouse21(form);
        try {
          ensureBackupFits(book.records, profile);
        } catch {
          return vault(
            { book, profile, modal, formPage, previewBook, save, finish },
            "pack",
          );
        }
        const sealed = await backup(book.records, pass, profile, "full", house);
        if (house && sealed.length > 50 * 1024 * 1024)
          return vault(
            { book, profile, modal, formPage, previewBook, save, finish },
            "move155",
          );
        check(
          sealed.length <= 50 * 1024 * 1024,
          "备份超过 50 MB，请先整理票据",
        );
        const proof = await read(sealed, pass, true);
        check(
          JSON.stringify(proof.records) === JSON.stringify(book.records) &&
            JSON.stringify(proof.profile) === JSON.stringify(profile) &&
            JSON.stringify(proof.house || null) === JSON.stringify(house),
          "备份验证未通过",
        );
        const file = new File([sealed], "小妍账本-" + today() + ".xybak", {
          type: "application/octet-stream",
        });
        if (!form.isConnected) return;
        const url = URL.createObjectURL(file);
        modal(
          "请保存备份",
          (house
            ? "<p>含小屋 " + house.letters.length + " 封信和猫窝。</p>"
            : "") +
            '<p>已检查生成的内容。请下载或分享保存，再从「文件」选回备份验证。仅记录日期不会清空待验证的变动。</p><a class="primary" download="' +
            file.name +
            '" href="' +
            url +
            '">下载加密备份</a>' +
            (navigator.canShare?.({ files: [file] })
              ? btn("share", "存到文件或 iCloud 云盘", "primary")
              : "") +
            btn("verify", "从文件重新验证", "secondary") +
            btn("backed", "我已保存，只记录日期", "text"),
        );
        dialog.addEventListener("close", () => URL.revokeObjectURL(url), {
          once: true,
        });
        if ($("[data-a=share]"))
          $("[data-a=share]").onclick = () =>
            navigator
              .share({ files: [file] })
              .catch(() => toast("未完成分享，请重试或下载"));

        render();
      } else {
        const file = form.querySelector("[type=file]").files[0];
        check(
          file.size <= 50 * 1024 * 1024,
          "文件超过 50 MB，请分批整理后再导入",
        );
        let data = await read(await file.text(), pass, true);
        if (form.isConnected) {
          if (verification) {
            const diff = differences(book, profile, data);
            if (data.house) {
              let same = false;
              try {
                same =
                  JSON.stringify(await decodeMail21(await mailRecord21())) ===
                  JSON.stringify(data.house);
              } catch {}
              diff.same = diff.same && same;
              diff.text +=
                " 另含小屋 " +
                data.house.letters.length +
                " 封信和猫窝。" +
                (same ? "与本机一致。" : "尚未与本机小屋核对一致。");
            }
            return modal(
              "文件可读取",
              "<p>验证通过，共 " +
                data.records.length +
                " 笔（含回收站）。没有修改本机数据。</p>" +
                summary(totals(live(data.records))) +
                "<p>" +
                diff.text +
                "</p>" +
                (diff.same
                  ? "<p>逐笔及设置比对一致</p>" +
                    btn("verified15", "记录这次验证日期", "secondary")
                  : ""),
            );
          }
          previewBook(data.records, data.profile, true, data.house);
        }
      }
    });
  };
}
async function action(key) {
  let [a, ...rest] = key.split(":"),
    v = rest.join(":"),
    r = v ? idx?.byId?.get(v) : null;
  if (a === "comfort18") return comfortPage(profile, formPage, preferences);
  if (["love18", "pick18", "month18", "quick18", "remind18"].includes(a)) {
    check(!book.hide, "请先恢复金额显示");
    if (a === "love18") {
      check(!profile.workMode && !profile.hideCat, "请退出工作模式并显示小猫");
      if (active21() && (await mailRecord21())?.linked21) {
        modal(
          "两个人的小屋",
          '<iframe id="inbox21" title="小妍的信箱" style="width:100%;height:73dvh;border:0"></iframe>',
        );
        const frame = $("#inbox21");
        frame.addEventListener(
          "mail-ready",
          async () => {
            if (!frame.isConnected || !active21()) return;
            try {
              if (
                frame.contentWindow.location.pathname !==
                new URL(frame.src).pathname
              )
                return;
              await frame.contentWindow.useAccess21(fileKey21());
            } catch {
              toast("请在小屋里解锁");
            }
          },
          { once: true },
        );
        frame.src = "./love17.html#inbox";
        return;
      }
      return modal(
        "两个人的小屋",
        '<p>小屋可选用主密码，完整备份时可一起保存信件和猫窝。</p><a class="primary" href="./love17.html' +
          (personalLedger ? "#personal" : "") +
          '">进入小屋</a>',
      );
    }
    if (a === "month18")
      return monthPage({ profile, book, formPage, save, finish });
    if (a === "quick18") return quickPage(modal);
    if (a === "remind18") return reminder(formPage, download);
    check(
      restorePlan && restorePlan.revision === book.revision,
      "账本已变化，请重新选择备份",
    );
    const handler = pickRows(
      { book, profile, modal, money, save, finish, ...restorePlan },
      +v,
    );
    const f = $("#restore18");
    f.onsubmit = (e) => {
      e.preventDefault();
      run(handler);
    };
    return;
  }
  if (a === "switch16" && !book.hide && !profile.workMode) {
    if (
      confirm(
        "两个账套独立保存和备份，可共用主密码。首次进入个人账套是空账本，原账仍在主账本。确认切换？",
      )
    ) {
      const u = new URL(location.href);
      if (personalLedger) u.searchParams.delete("ledger");
      else u.searchParams.set("ledger", "personal");
      location.replace(u.href);
    }
    return;
  }
  if (a === "hub") {
    check(!book.hide, "请先恢复金额显示");
    return center(
      {
        book,
        profile,
        rows,
        modal,
        formPage,
        save,
        finish,
        editor,
        money,
        health,
        download,
        action,
      },
      v,
    );
  }
  if (a === "row" && r && !book.hide) await hydrate([r]);
  if (
    [
      "vault15",
      "health",
      "export",
      "verify",
      "import",
      "move155",
      "pack",
      "unpack",
      "security",
      "workOut",
      "workIn",
      "privateIn",
      "update",
      "rollback",
      "snapshots",
      "undo",
      "upgrade",
      "before14",
      "prior",
      "parse",
      "build",
      "replace",
      "edit",
      "deskQuick",
      "delete",
      "restore",
      "applyBatch",
      "fix15",
      "confirm15",
    ].includes(a)
  )
    await hydrate(book.records);
  if (book.migrationPending && a === "export") return transfer(true);
  if (
    profile.workMode &&
    [
      "world",
      "together",
      "letter",
      "studio",
      "special",
      "another",
      "yearbook",
      "memory",
      "looks",
      "privateIn",
      "privateOut",
    ].includes(a)
  )
    return toast("请先退出工作模式");
  if (
    book.hide &&
    [
      "workday",
      "queue155",
      "vault15",
      "move155",
      "pack",
      "unpack",
      "fix15",
      "confirm15",
      "insight",
      "together",
      "gallery",
      "journal",
      "parts",
      "workIn",
      "privateIn",
      "workOut",
      "privateOut",
      "before14",
      "scan14",
      "swipe",
    ].includes(a)
  )
    return toast("请先恢复金额显示");
  switch (a) {
    case "balance15":
      dailyCard = !dailyCard;
      return render();
    case "custom15":
      return layout(profile, formPage, preferences);
    case "plain21": {
      check(
        !book.hide &&
          !profile.workMode &&
          !protectedBook() &&
          ["together", "memory", "special"].includes(v),
      );
      await save({ allowLocal21: true });
      return action(v === "memory" ? "hub:memory" : v);
    }
    case "together":
      if (!protectedBook() && !book.allowLocal21)
        return modal(
          "我们的小日子",
          "<p>可设置主密码保护合照、心愿、纪念日和回忆。选择不加密后，能打开本机账本的人也能看到这些内容。</p>" +
            btn("security", "用主密码保护", "primary") +
            btn("plain21:together", "不设密码，仅保存在本机", "secondary"),
        );
      return together(profile, formPage, preferences);
    case "insight":
      return insights(
        { date, rows, profile, money, formPage, download, run, toast },
        v,
      );
    case "fix15":
    case "confirm15": {
      const c = profile.closes[r.date];
      check(c && !c.stale, "请重新核对日结");
      const hit = trace(idx.days.get(r.date), c.lines).find(
        (x) => x.r === r && (x.to || x.next),
      );
      check(hit, "请重新核对差额");
      const changed = {
        ...r,
        method: hit.to || r.method,
        fen: hit.next || r.fen,
        stamp: Date.now(),
      };
      if (a === "fix15")
        return modal(
          "预览修改",
          "<p>" +
            esc(r.item) +
            " · " +
            esc(r.time) +
            "</p><p>" +
            esc(r.method) +
            " " +
            money(r.fen) +
            " → " +
            esc(changed.method) +
            " " +
            money(changed.fen) +
            "</p><p>" +
            (hit.to ? "两个渠道" : "此渠道") +
            "的预计差额为 0。仅是推测，请对照收据。保存后需复核当日和之后的日结。</p>" +
            btn("confirm15:" + r.id, "已核实，保存修改", "primary") +
            btn("close", "取消", "secondary"),
        );
      await save({ records: book.records.map((x) => (x === r ? changed : x)) });
      return finish("已修改，请重新日结");
    }
    case "vault15": {
      const size = (xs) =>
        (
          (xs.reduce((n, x) => n + (x?.length || 0), 0) * 0.75) /
          1048576
        ).toFixed(2) + " MB";
      return modal(
        "数据保险箱",
        "<p>" +
          health() +
          "</p><p>" +
          proofText(book) +
          "</p><p>票据 " +
          countPhotos(book.records) +
          " 张 · " +
          size(
            book.records.flatMap((r) => [r.photo, ...(r.morePhotos || [])]),
          ) +
          "</p>" +
          (profile.workMode
            ? ""
            : "<p>合照与礼物照片 " +
              size([...profile.album, ...profile.gifts.map((g) => g.photo)]) +
              " · 录音 " +
              size(profile.gifts.map((g) => g.audio)) +
              "</p>") +
          "<small>按附件内容估算。备份包含私人空间，请在自己的设备上操作。</small>" +
          line("hub:proof", "shield-check", "查看待验证的变动") +
          line("month18", "lock-keyhole", "月度封账", "更正时确认并记录原因") +
          line("health", "shield-check", "磁盘回读与健康检查") +
          line("export", "download", "单文件加密备份") +
          line("verify", "upload", "验证单文件") +
          line(
            "move155",
            "download",
            "生成加密换机单包",
            "含票据与私人空间 · 自动回读核对",
          ) +
          line("pack", "download", "完整或增量分卷备份") +
          line("unpack", "upload", "分卷试恢复与换机包核对"),
      );
    }
    case "queue155":
      return queue155({ rows, profile, idx, modal, money }, v);
    case "move155":
    case "pack":
    case "unpack":
      return vault(
        { book, profile, modal, formPage, previewBook, save, finish },
        a,
      );
    case "workday":
      return workday({ rows, profile, idx, date, summary, modal, totals });
    case "gallery":
      unmount = gallery(rows, +v || 0, modal, money);
      return;
    case "world":
      unmount = world({ p: profile, book, idx, modal, save, render, start: v });
      return;
    case "large14":
      return preferences({ large: !profile.large });
    case "workMode":
      dailyCard = false;
      return preferences(manualMode(profile));
    case "journal":
      return modal("操作历史", logView(book.log));
    case "before14":
      return restore(await load("before14"));
    case "parts":
      return modal(
        "分区备份与恢复",
        line("workOut", "download", "备份工作账本") +
          line("workIn", "upload", "恢复工作账本") +
          (profile.workMode
            ? ""
            : line("privateOut", "download", "备份私人空间") +
              line("privateIn", "upload", "恢复私人空间")),
      );
    case "workIn":
    case "workOut":
    case "privateIn":
    case "privateOut":
      return partition({
        scope: a.startsWith("work") ? "work" : "private",
        out: a.endsWith("Out"),
        p: profile,
        book,
        modal,
        formPage,
        save,
        finish,
      });
    case "scan14":
      smart();
      $("#photo").click();
      return;
    case "swipe":
      if (!batch && !dialog.open && r && !r.deleted)
        return modal(
          "快捷操作",
          line("edit:" + v, "pencil", "编辑") +
            line("delete:" + v, "trash-2", "移到回收站"),
        );
      return;
  }
  if (a.startsWith("desk") || a === "yearbook" || a === "daily") {
    if (book.hide) return toast("请先恢复金额显示");
    return desk({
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
      editor,
      preferences,
      goDay(d) {
        date = d;
        page = 0;
        resetFilters();
        render();
      },
      review(entries) {
        return intake.review(entries);
      },
    })(a, v);
  }
  if (
    book.hide &&
    [
      "row",
      "export",
      "import",
      "undo",
      "daily",
      "trash",
      "applyBatch",
      "smart",
      "plans",
      "snapshots",
      "rollback",
      "memory",
      "verify",
      "health",
      "advanced",
      "batch",
      "upgrade",
      "xlsx",
      "png",
    ].includes(a)
  )
    return toast("请先恢复金额显示");
  if (a === "row" && page === 1 && batch && !dialog.open) {
    if (selected.has(v)) selected.delete(v);
    else selected.add(v);
    results();
    return;
  }
  switch (a) {
    case "page":
      offsets.set(page, scrollY);
      page = Number(v);
      resetFilters();
      query = filter = "";
      requestAnimationFrame(() => scrollTo(0, offsets.get(page) || 0));
      break;
    case "today":
      resetFilters();
      date = today();
      break;
    case "prev":
    case "next": {
      resetFilters();
      let d = dt(month() + "-01");
      d.setMonth(d.getMonth() + (a === "prev" ? -1 : 1));
      date = iso(d).startsWith(today().slice(0, 7)) ? today() : iso(d);
      break;
    }
    case "date":
      modal(
        "选择日期",
        '<input aria-label="选择日期" type="date" value="' +
          date +
          '">' +
          btn("set", "查看", "primary") +
          btn("today", "回到今天", "secondary"),
      );
      return;
    case "set":
      check(validDate($("dialog input").value), "请选有效日期");
      date = $("dialog input").value;
      resetFilters();
      break;
    case "day":
      date = v;
      break;
    case "filter":
      if (page !== 1) {
        resetFilters();
        if (page === 0 && dailyCard) criteria = { from: date, to: date };
      }
      selected.clear();
      limit = 60;
      page = 1;
      filter = v;
      break;
    case "period":
      period = v;
      break;
    case "close":
      return close();
    case "new":
      return editor(v || "income");
    case "row":
      return detail(r);
    case "edit":
      return editor(r.type, r);
    case "refund":
      return editor("deposit", null, r);
    case "delete":
    case "restore":
      await save({
        records: book.records.map((x) =>
          x.id === v ? { ...x, deleted: a === "delete" } : x,
        ),
      });
      finish(a === "delete" ? "已移入回收站" : "已恢复");
      if (a === "delete")
        $("output").insertAdjacentHTML(
          "beforeend",
          btn("restore:" + v, "撤销"),
        );
      return;
    case "trash":
      return modal("回收站", dated(book.records.filter((x) => x.deleted)));
    case "hide":
      resetFilters();
      filter = query = "";
      await save({ hide: !book.hide });
      break;
    case "export":
    case "import":
      return transfer(a === "export");
    case "merge16": {
      check(
        preview &&
          importingFile &&
          !book.hide &&
          restorePlan?.revision === book.revision,
      );
      const plan = mergePlan(book.records, preview, restorePlan.delta);
      reviewMerge(plan, modal, money);
      const button = $("#confirmMerge");
      button.onclick = () =>
        run(async () => {
          check(
            button.isConnected &&
              plan.ready.length &&
              restorePlan?.revision === book.revision,
            "账本已变化，请重新打开备份",
          );
          if (
            !confirm(
              "只补入 " +
                plan.ready.length +
                " 笔新流水及其票据，保留本机原账。确认继续？",
            )
          )
            return;
          await save({ records: [...book.records, ...plan.ready] });
          finish("已补入 " + plan.ready.length + " 笔，请复核日结");
        });
      return;
    }
    case "replace":
      check(preview, "请重新选择文件");
      check(
        protectedBook() ||
          (!previewProfile?.memories?.length &&
            !previewProfile?.album?.length &&
            !previewProfile?.wishes?.length &&
            !previewProfile?.gifts?.length &&
            !previewProfile?.notes?.length &&
            !previewProfile?.birthday &&
            !previewProfile?.anniversary),
        "含私人内容，请先在「我的」开启本机加密再导入",
      );
      await save(
        {
          records: preview,
          profile: previewProfile || { ...profile, closes: {} },
          balanced: null,
          ...(importingFile
            ? {
                previous: book.revision > 0,
                verified: null,
                saved: null,
                baseline: null,
              }
            : {}),
        },
        true,
      );
      // Read the committed copy back, including all lazy attachments.
      try {
        const disk = await load();
        check(
          disk.revision === book.revision &&
            !compare(disk.records, preview).length &&
            JSON.stringify(disk.profile) === JSON.stringify(book.profile),
        );
      } catch {
        close();
        render();
        return modal(
          "写入后未能核实",
          "<p>账本已写入，但无法确认磁盘内容。请保留旧设备、原文件和本机数据，暂停录入。不要再次覆盖。</p>",
        );
      }
      date =
        live(preview)
          .map((r) => r.date)
          .sort()
          .at(-1) || today();
      page = 0;
      return finish(
        (importingFile ? "导入完成" : "恢复完成") +
          " · 已回读核对流水、票据和设置",
      );
    case "undo":
      return restore(await load("previous"));
    case "help":
      return modal(
        "添加到手机桌面",
        "<p>iPhone 上请用 Safari 打开，点「分享」→「添加到主屏幕」，如有「作为网页 App 打开」请开启。</p><p>安卓用 Chrome 菜单里的「安装应用」或「添加到主屏幕」。</p><p>请先从桌面图标打开再记账。浏览器和桌面版可能使用不同的存储空间，换入口前先备份。</p>",
      );
    case "storage":
      return modal(
        "本机存储",
        "<p>" +
          (ready ? "离线程序已缓存。" : "请联网打开并等待离线资源就绪。") +
          (persisted ? "浏览器已授予持久存储。" : "浏览器尚未确认持久存储。") +
          "</p><p>账目只在本机，不会自动同步。清理网站数据、删除应用、设备空间不足或更换网址都可能导致无法访问。请定期把加密备份存到本机以外。</p>" +
          btn("persist", "申请持久存储", "primary"),
      );
    case "persist":
      persisted = !!(await navigator.storage?.persist?.());
      return finish(persisted ? "已获得持久存储" : "系统未授予，请定期备份");
    case "update":
      validate(book.records);
      if (!book.locked && book.revision)
        await save({ lastUpgrade: today() }, false, "beforeUpdate");
      waiting.postMessage("activate");
      return;
    default:
      return extra(a, v, r);
  }
  close();
  render();
}
let timer16,
  pressed16 = false;
$("nav").addEventListener("pointerdown", (e) => {
  pressed16 = false;
  if (!e.target.closest(".add") || book.hide) return;
  timer16 = setTimeout(() => {
    pressed16 = true;
    run(() => action("hub:shortcuts"));
  }, 550);
});
for (const event of ["pointerup", "pointercancel", "pointerleave"])
  $("nav").addEventListener(event, () => clearTimeout(timer16));
gestures(main, (key) => run(() => action(key)));
document.addEventListener("click", (e) => {
  let b = e.target.closest("button[data-a]");
  if (pressed16 && b?.classList.contains("add")) {
    pressed16 = false;
    return;
  }
  if (b) run(() => action(b.dataset.a));
});
document.addEventListener("input", (e) => {
  if (
    e.target.type === "search" &&
    main.contains(e.target) &&
    main.querySelector("#results")
  ) {
    limit = 60;
    selected.clear();
    query = e.target.value.trim();
    results();
  }
});
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
async function start() {
  visit();
  await inspect21().catch(() => false);
  book = await openLedger(true);
  if (book.locked) showUnlock();
  else {
    render();
  }
  if ("serviceWorker" in navigator) {
    let reg = await navigator.serviceWorker.register("./sw.js");
    function update() {
      if (reg.waiting && navigator.serviceWorker.controller) {
        waiting = reg.waiting;
        toast("有新版可用，请在「我的」中更新");
        if (page === 3) render();
      }
    }
    update();
    function watchInstall() {
      const worker = reg.installing;
      if (!worker) return;
      worker.onstatechange = () => {
        if (worker.state === "redundant")
          toast("离线包未更新，请保留原数据，联网重开再试");
        else update();
      };
    }
    watchInstall();
    reg.onupdatefound = watchInstall;

    navigator.serviceWorker.oncontrollerchange = () => {
      if (waiting && !dialog.open) location.reload();
    };
    await navigator.serviceWorker.ready;
    ready = true;
    if (page === 3) render();
  }
  persisted = !!(await navigator.storage?.persisted?.());
}
let openingChecked = false;
function checkOpening() {
  if (openingChecked) return;
  openingChecked = true;
  const url = new URL(location.href);
  const task = url.searchParams.get("quick");
  if (Object.hasOwn(shortcuts, task)) {
    url.searchParams.delete("quick");
    history.replaceState(null, "", url);
    if (!book.hide)
      setTimeout(() => {
        if (!dialog.open && !book.hide) run(() => action(shortcuts[task]));
      }, 0);
  }
  checkSpace().then((warning) => {
    if (warning && !book.hide) toast(warning);
  });
}
watchComfort(() => {
  if (
    busy ||
    document.hidden ||
    dialog.open ||
    !$("nav [data-a]") ||
    document.activeElement?.matches("input,textarea,select,[contenteditable]")
  )
    return false;
  render();
  return true;
});
start().catch(() => {
  if (!main.querySelector("section"))
    main.textContent =
      "无法打开本地账本。请检查浏览器存储权限，保留网站数据后重试。";
  else toast("离线存储初始化失败，请联网重试");
});

function refreshDay() {
  if (
    !book ||
    book.locked ||
    dialog.open ||
    busy ||
    document.hidden ||
    today() === lastDay
  )
    return;
  if (date === lastDay) {
    date = today();
    render();
  }
  lastDay = today();
}
let lastMinute = new Date().getMinutes();
setInterval(() => {
  refreshDay();
  const now = new Date(),
    minute = now.getMinutes();
  if (
    minute === lastMinute ||
    !book ||
    book.locked ||
    dialog.open ||
    busy ||
    document.hidden ||
    page !== 0
  )
    return;
  lastMinute = minute;
  if (
    minute === 0 ||
    (now.getHours() === 13 && (minute === 14 || minute === 15))
  )
    render();
}, 15000);
document.addEventListener("visibilitychange", async () => {
  refreshDay();
  if (document.hidden || !book || busy || dialog.open) return;
  try {
    const previous = book;
    if (book.locked || !(await hasChanged(book.revision))) return;
    let current = await load();
    if (busy || book !== previous || dialog.open) return;
    if (current.locked && !book.locked) return location.reload();
    if (book.locked) return;
    if (current.revision !== book.revision) {
      validate(current.records);
      book = current;
      render();
    }
  } catch {
    toast("刷新失败，请保留网站数据并重新打开");
  }
});
function resetFilters() {
  selected.clear();
  criteria = {};
  folded.clear();
  limit = 60;
  batch = false;
  query = filter = "";
}
function formPage(title, body, submit, handler) {
  modal(
    title,
    '<form id="sheet">' +
      body +
      '<button class="primary">' +
      submit +
      "</button></form>",
  );
  const form = $("#sheet");
  form.onsubmit = (e) => {
    e.preventDefault();
    run(() => handler(Object.fromEntries(new FormData(form)), form));
  };
}
function health() {
  const base = new Map(book.baseline || []);
  let changes = 0,
    added = 0;
  for (const r of book.records) {
    if (!base.has(r.id)) added++;
    if (base.get(r.id) !== r.stamp + ":" + r.deleted) changes++;
    base.delete(r.id);
  }
  return (
    (book.baseline ? "上次确认 " + esc(book.saved) : "未确认外部备份") +
    " · " +
    (changes + base.size) +
    " 笔变动（新增 " +
    added +
    "）" +
    (book.baselinePhotos != null &&
    countPhotos(book.records) > book.baselinePhotos
      ? " · 净增 " +
        (countPhotos(book.records) - book.baselinePhotos) +
        " 张票据"
      : "") +
    (book.unbacked && !changes && !base.size ? " · 设置或日结未备份" : "")
  );
}
function restore(b) {
  check(b?.revision || b?.records?.length || b?.initial, "还没有这份副本");
  previewBook(b.records, b.profile);
}
async function preferences(patch, msg = "已更新") {
  await save({ profile: checkedProfile({ ...profile, ...patch }) });
  finish(msg);
}
function showUnlock() {
  clearWorld();
  intake.discard();
  main.className = "";
  main.innerHTML =
    '<section class="unlock">' +
    cat(7) +
    "<h2>小妍账本</h2><p>输入主密码，未合并的旧账用原密码</p><form>" +
    field(
      "本机密码",
      "pass",
      "",
      "password",
      'required autocomplete="current-password"',
    ) +
    '<button class="primary">解锁</button></form></section>';
  $("nav").innerHTML = "";
  const login = $(".unlock form");
  if (quickSupported())
    Promise.all([linkedBook21(), quickBinding()])
      .then(([linked, binding]) => {
        if (!linked || !binding || !login.isConnected) return;
        const button = document.createElement("button");
        button.type = "button";
        button.id = "quickUnlock";
        button.className = "primary";
        button.textContent = "Face ID / 通行密钥解锁";
        button.onclick = () =>
          run(async () => {
            const pass = await quickPass(binding);
            if (!login.isConnected || document.hidden) return;
            book = await unlock(pass, true);
            render();
            lastActivity = Date.now();
          });
        login.before(button);
        $(".unlock p").textContent = "也可以使用主密码";
        login.querySelector("button").textContent = "用密码解锁";
        login.querySelector("button").className = "text";
      })
      .catch(() => {});
  $("main form").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    run(async () => {
      book = await unlock(f.elements.pass.value, true);
      render();
      lastActivity = Date.now();
    });
  };
}
let lastActivity = Date.now(),
  backgroundAt = 0;
function lockNow() {
  forget21();
  if (!protectedBook()) {
    document.documentElement.classList.remove("shield");
    backgroundAt = 0;
    if (
      $("#inbox21") ||
      $("#transfer") ||
      $("dialog [name=old]") ||
      $("dialog [name=code]")
    )
      close();
    return;
  }
  document.documentElement.classList.add("shield");
  lock();
}
function checkIdle() {
  if (
    (protectedBook() || active21()) &&
    Date.now() - (backgroundAt || lastActivity) >= minutes21() * 60000
  )
    return lockNow();
}
for (const ev of ["pointerdown", "keydown", "input", "scroll"])
  document.addEventListener(
    ev,
    () => {
      checkIdle();
      lastActivity = Date.now();
    },
    { capture: true, passive: true },
  );
setInterval(checkIdle, 10000);
document.addEventListener("visibilitychange", () => {
  if (!protectedBook() && !active21()) {
    document.documentElement.classList.toggle("shield", document.hidden);
    return;
  }
  if (document.hidden) {
    backgroundAt = Date.now();
    document.documentElement.classList.add("shield");
  } else if (Date.now() - (backgroundAt || lastActivity) >= minutes21() * 60000)
    lockNow();
  else {
    backgroundAt = 0;
    lastActivity = Date.now();
    document.documentElement.classList.remove("shield");
  }
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted && (protectedBook() || active21())) lockNow();
});
const durationField21 = () =>
  '<label>离开或闲置后锁定<select name="minutes">' +
  [2, 15, 60]
    .map(
      (n) =>
        '<option value="' +
        n +
        '" ' +
        (minutes21() === n ? "selected" : "") +
        ">" +
        n +
        " 分钟</option>",
    )
    .join("") +
  "</select></label>";
function quickSettings(disable) {
  formPage(
    disable ? "关闭快速解锁" : "Face ID 快速解锁",
    (disable
      ? "<p>两本已合并的账和小屋将恢复用主密码解锁。系统里保存的通行密钥需自行管理。</p>"
      : "<p>在自己的设备上开启。系统也可能用指纹或锁屏密码验证。能通过系统验证的人可以打开已合并的账本和小屋。</p><p>请保留主密码，换机、改密和旧备份可能需要它。</p>") +
      field(
        "当前主密码",
        "old",
        "",
        "password",
        'required autocomplete="current-password"',
      ),
    disable ? "确认关闭" : "验证主密码",
    async (v, form) => {
      if (disable) {
        await disableQuick(v.old);
        return finish("快速解锁已关闭");
      }
      const revision = await quickPassword(v.old);
      if (!form.isConnected) return;
      formPage(
        "创建通行密钥",
        "<p>按系统提示保存通行密钥，再试一次解锁。取消后仍可使用主密码。</p>",
        "创建通行密钥",
        async (_, current) => {
          const binding = await registerQuick(revision);
          if (!current.isConnected) return;
          formPage(
            "试一次快速解锁",
            "<p>选择刚才保存的小妍账本通行密钥，验证成功后才会开启。</p>",
            "验证并开启",
            async (_, finalForm) => {
              await confirmQuick(revision, binding, finalForm);
              finish("快速解锁已开启");
            },
          );
        },
      );
    },
  );
}
async function security(mode = "default") {
  const exists = await inspect21(),
    secured = protectedBook();
  const linked = secured && (await linkedBook21());
  const quick = linked && (await quickBinding());
  const rotating = exists && (linked || mode === "change");
  const other = personalLedger ? "xiaoyan-ledger" : "xiaoyan-ledger-personal";
  const otherHead = await readStore21(other, "book", "current");
  const otherOld = otherHead?.locked && !otherHead.access21;
  const rooms = [];
  for (const admin of [false, true]) {
    const record = await mailRecord21(admin);
    if (record?.value instanceof ArrayBuffer && !record.linked21)
      rooms.push({ admin, record, name: admin ? "写信桌" : "小屋" });
  }
  const input = (label, name, creating = false) =>
    field(
      label,
      name,
      "",
      "password",
      creating
        ? 'required autocomplete="new-password"'
        : 'required autocomplete="current-password"',
    );
  const priorInput = (label, name) =>
    secured && !linked
      ? field(
          label,
          name,
          "",
          "password",
          'placeholder="与当前账套一样可留空" autocomplete="current-password"',
        )
      : input(label, name);
  const oldFields =
    (secured && !linked ? input("当前账套原密码", "oldBook") : "") +
    (otherOld
      ? priorInput(
          (personalLedger ? "主账本" : "个人账套") + "原密码",
          "oldPeer",
        )
      : "") +
    rooms
      .map(({ admin, name }) =>
        priorInput(name + "原密码", admin ? "adminKey" : "yanKey"),
      )
      .join("");
  const lockBook = !secured && mode !== "change";
  formPage(
    rotating ? "修改主密码" : exists ? "使用已有主密码" : "设置主密码",
    "<p>账本、小屋和新备份共用本机主密码。普通记账可不加密。忘记密码无法找回，请先保存备份。</p>" +
      (linked
        ? quick
          ? btn("disableQuick", "关闭 Face ID 快速解锁", "text") +
            "<p>修改主密码后需重新开启快速解锁。</p>"
          : quickSupported()
            ? btn("enableQuick", "开启 Face ID 快速解锁", "text")
            : "<p>当前浏览器不支持快速解锁，请用主密码。</p>"
        : "<p>当前账套使用主密码加密后，可回来设置 Face ID 快速解锁。</p>") +
      (lockBook
        ? "<p>确认后加密当前账套、历史快照和草稿。另一未加密账套仍可直接打开。</p>"
        : "") +
      (oldFields
        ? "<p>只需这一次。核对原密码后，下面这些已加密内容也会一起合并。</p>" +
          oldFields
        : "") +
      (exists && (rotating || !active21()) ? input("当前主密码", "old") : "") +
      (rotating || !exists
        ? input("新主密码（4 至 8 位）", "pass", true) +
          input("再输入一次", "confirm", true) +
          durationField21()
        : "<p>使用现有主密码，无需另设。</p>") +
      (rotating
        ? "<p>本机已合并的内容同步改密。旧备份仍需原密码，请用新密码重新备份。</p>"
        : "") +
      (exists && !rotating ? btn("change21", "只修改主密码", "text") : "") +
      (linked ? btn("idle21", "只调整锁定时间", "text") : "") +
      (active21() && !profile.workMode
        ? btn("pair21", "收信和礼物配对", "text")
        : "") +
      btn("export", "先备份", "text"),
    rotating ? "统一修改密码" : lockBook ? "加密并使用主密码" : "合并到主密码",
    async (v, form) => {
      if (rotating || !exists) {
        check(v.pass === v.confirm, "两次输入不一致");
        newPassword(v.pass);
      }
      if (exists && v.old) await enter21(v.old);
      if (secured && !linked) await unlock(v.oldBook);
      for (const room of rooms)
        room.box = await decodeMail21(
          room.record,
          (room.admin ? v.adminKey : v.yanKey) || v.oldBook,
          room.admin,
        );
      let peer, peerBook;
      try {
        if (otherOld) {
          peer = await import("./storage.js?peer");
          const data = await peer.openOther21(!personalLedger);
          check(
            data.locked && !(await peer.linkedBook21()),
            "另一账套已变化，请重新打开",
          );
          peerBook = await peer.unlock(v.oldPeer || v.oldBook);
        }
        if (!form.isConnected) return;
        if (!exists) await begin21(v.pass, +v.minutes);
        // Each store changes atomically, only after the shared key is durable.
        // Interrupted enrolment can be resumed with the same key.
        if (!linked && (secured || lockBook)) book = await linkBook21(book);
        if (peer) await peer.linkBook21(peerBook);
        for (const room of rooms)
          await storeMail21(room.record, room.box, room.admin);
        if (rotating) await rotate21(v.old, v.pass, +v.minutes);
      } catch (error) {
        if (configured21() && !(error.message || "").includes("密码不正确")) {
          close();
          render();
          throw Error(
            "未全部完成，请重新打开密码与安全。已合并部分使用" +
              (exists ? "原主密码" : "新主密码") +
              "，未合并部分保留原密码。" +
              error.message,
          );
        }
        throw error;
      } finally {
        peer?.releasePeer21();
      }
      lastActivity = Date.now();
      finish(rotating ? "主密码已更新，请重新备份" : "已使用统一主密码");
    },
  );
}
async function download(blob, name) {
  check(blob, "生成失败，试试缩小日期范围");
  const url = URL.createObjectURL(blob);
  modal(
    "保存到文件",
    (name.endsWith(".png") ? '<img src="' + url + '" alt="预览">' : "") +
      '<p>导出文件未加密，请妥善保管。</p><a class="primary" download="' +
      esc(name) +
      '" href="' +
      url +
      '">下载 ' +
      esc(name) +
      "</a>",
  );
  dialog.addEventListener("close", () => URL.revokeObjectURL(url), {
    once: true,
  });
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    dialog.insertAdjacentHTML(
      "beforeend",
      btn("sendfile", "分享或存储到文件", "secondary"),
    );
    $("[data-a=sendfile]").onclick = () =>
      navigator
        .share({ files: [file] })
        .catch(() => toast("未分享，可直接下载"));
  }
}
function plans() {
  const upcoming = due(profile.plans, rows, today());
  modal(
    "模板与周期账目",
    "<p>每月到期后点模板确认，才会入账。月底不足指定日时按最后一天提醒。</p>" +
      profile.plans
        .map(
          (p, i) =>
            '<div class="pair">' +
            line(
              "use:" + i,
              "calendar-days",
              esc(p.item),
              money(p.fen) +
                " · " +
                (p.day ? "每月 " + p.day + " 日" : "常用") +
                (upcoming.includes(p) ? " · 待记" : ""),
            ) +
            icon("drop:" + i, "trash-2", "删除模板") +
            "</div>",
        )
        .join("") +
      btn("newplan", "新建模板", "primary") +
      "<p>也可以在一笔收入、支出或押金中选择「设为模板」。</p>",
  );
}
function planForm(r) {
  formPage(
    "保存模板",
    '<select name="type" aria-label="账目类型">' +
      Object.entries(kinds)
        .map(
          ([k, v]) =>
            '<option value="' +
            k +
            '" ' +
            (r?.type === k ? "selected" : "") +
            ">" +
            v +
            "</option>",
        )
        .join("") +
      "</select>" +
      field("事项", "item", r?.item, "text", "required") +
      field(
        "金额",
        "amount",
        r ? amount(r.fen) : "",
        "text",
        'required inputmode="decimal"',
      ) +
      field(
        "收付方式（单一方式）",
        "method",
        r?.split.length ? "" : r?.method || "微信",
        "text",
        "required",
      ) +
      field(
        "每月几号提醒（0 表示不提醒）",
        "day",
        0,
        "number",
        'min="0" max="31" required',
      ),
    "保存模板",
    (v) =>
      preferences({
        plans: [
          ...profile.plans,
          {
            id: crypto.randomUUID(),
            day: +v.day,
            item: v.item.trim(),
            type: v.type,
            method: v.method.trim(),
            fen: cents(v.amount),
          },
        ],
      }),
  );
}
function advanced() {
  formPage(
    "组合筛选",
    '<p>不指定日期时按当前月份筛选，也可选全部月份。</p><label><input type="checkbox" name="all" ' +
      (criteria.all ? "checked" : "") +
      '> 全部月份</label><div class="pair">' +
      field("开始", "from", criteria.from, "date") +
      field("结束", "to", criteria.to, "date") +
      '</div><div class="pair">' +
      field("最低金额", "min", criteria.min ? amount(criteria.min) : "") +
      field(
        "最高金额",
        "max",
        criteria.max != null ? amount(criteria.max) : "",
      ) +
      "</div>" +
      field("收付方式", "method", criteria.method) +
      btn("clear", "清空筛选", "text"),
    "应用筛选",
    (v) => {
      check(!v.from || !v.to || v.from <= v.to, "开始日期不能晚于结束日期");
      const min = v.min ? cents(v.min) : 0,
        max = v.max ? cents(v.max) : null;
      check(min >= 0 && (max == null || min <= max), "请检查金额范围");
      criteria = { ...v, min, max };
      selected.clear();
      limit = 60;
      close();
      render();
    },
  );
}
function applyBatch() {
  check(selected.size, "请点选要修改的账目");
  formPage(
    "修改 " + selected.size + " 笔",
    "<p>空白项保持原样，拆分账目不能批量改收付方式。</p>" +
      field("事项", "item") +
      field("收付方式", "method") +
      field("备注", "note") +
      field("日期", "date", "", "date"),
    "确认修改",
    async (v) => {
      const fields = Object.fromEntries(
        Object.entries(v).filter(([, s]) => s.trim()),
      );
      check(Object.keys(fields).length, "请填要修改的内容");
      const records = book.records.map((r) => {
        if (!selected.has(r.id)) return r;
        check(!fields.method || !r.split.length, "请取消选中有拆分的账目");
        return { ...r, ...fields, stamp: Date.now() };
      });
      await save({ records });
      resetFilters();
      finish("修改完成，可在历史快照撤销");
    },
  );
}
async function extra(a, v, r) {
  switch (a) {
    case "layout":
      classic = !classic;
      localStorage.setItem("xy12.layout", classic ? "11" : "12");
      page = 0;
      return finish("布局已切换");
    case "moreday":
      dayLimit += 50;
      return render();
    case "advanced":
      return advanced();
    case "paged15":
      paged = true;
      return results();
    case "more":
      limit += 60;
      return results();
    case "clear":
      resetFilters();
      close();
      return render();
    case "batch":
      batch = !batch;
      selected.clear();
      return render();
    case "applyBatch":
      return applyBatch();
    case "fold":
      if (folded.has(v)) folded.delete(v);
      else folded.add(v);
      return results();
    case "copy":
      return editor(r.type, null, null, {
        ...r,
        plan: undefined,
        date: today(),
      });
    case "change21":
      return security("change");
    case "enableQuick":
      return quickSettings(false);
    case "disableQuick":
      return quickSettings(true);
    case "idle21":
      return formPage("锁定时间", durationField21(), "保存时间", async (v) => {
        await rotate21(fileKey21(), fileKey21(), +v.minutes);
        finish("锁定时间已更新");
      });
    case "pair21":
      return formPage(
        "收信和礼物配对",
        "<p>两人约好一次配对码，以后收发信件、接收礼物可直接使用。配对码会随主密码一起保护，请勿把主密码发给对方。</p>" +
          field(
            pair21() ? "更换配对码（4 至 8 位）" : "配对码（4 至 8 位）",
            "code",
            "",
            "password",
            "required autocomplete=off",
          ),
        "记住配对",
        async (v) => {
          await rememberPair21(v.code);
          finish("已记住配对");
        },
      );
    case "security":
      check(!book.migrationPending, "请先备份并完成升级");
      return security();
    case "lock":
      return lockNow();
    case "verified15":
    case "backed":
      await save({
        ...(a === "verified15" ? { verified: today() } : {}),
        baselinePhotos: countPhotos(book.records),
        saved: today(),
        unbacked: false,
        baseline: book.records.map((r) => [r.id, r.stamp + ":" + r.deleted]),
      });
      return finish("已记录保存日期");
    case "health":
      validate(book.records);
      checkLinks(book.records, profile.ops || []);
      const space = await navigator.storage?.estimate?.().catch(() => null);
      const disk = await load();
      check(
        disk.revision === book.revision &&
          !compare(disk.records, book.records).length &&
          JSON.stringify(disk.profile) === JSON.stringify(book.profile),
        "存储内容已变化，请重新打开",
      );

      return modal(
        "备份检查",
        "<p>数据健康中心 · 已从磁盘回读账目与附件" +
          (space?.quota
            ? " · 此站点可用约 " +
              Math.floor((space.quota - space.usage) / 1048576) +
              " MB"
            : "") +
          "</p><p>" +
          health() +
          "</p><p>" +
          proofText(book) +
          "</p><p>当前 " +
          book.records.length +
          " 笔记录通过校验，含 " +
          countPhotos(book.records) +
          " 张票据，照片约 " +
          (
            (book.records.reduce(
              (n, r) =>
                n +
                (r.photo?.length || 0) +
                (r.morePhotos || []).reduce((a, x) => a + x.length, 0),
              0,
            ) *
              4) /
            3 /
            1048576
          ).toFixed(1) +
          " MB（按外部备份估算）。单份备份上限 50 MB。本机快照和账本共用存储空间，请另外保存文件。</p>" +
          line("hub:proof", "shield-check", "查看待验证的变动") +
          line("vault15", "shield-check", "分卷、增量备份与试恢复") +
          line("export", "download", "生成并验证备份") +
          line(
            "verify",
            "shield-check",
            "试读备份文件",
            "检查密码与账目，不改原账",
          ) +
          line("icloud", "smartphone", "如何存到 iCloud 云盘"),
      );
    case "icloud":
      return modal(
        "存到 iCloud 云盘",
        "<p>生成加密备份后点「分享或存储到文件」，选「存储到文件」和 iCloud 云盘，保存。没有分享按钮时先下载，在「文件」里移动。</p><p>也可在苹果「快捷指令」创建接收文件的共享表单，添加「存储文件」动作，选好云盘文件夹。每次仍需手动分享。使用现有免费空间即可。</p>" +
          btn("export", "备份", "primary"),
      );
    case "verify":
      return transfer(false, true);
    case "snapshots": {
      const days = await historyDays();
      return modal(
        "历史快照",
        "<p>每个记账日保留最后一次账目变动。较短的保留期会在下次记账清理过期副本。</p>" +
          tabs("keep", { 7: "7 天", 30: "30 天" }, String(book.keep || 30)) +
          line("rollback", "rotate-ccw", "撤销上一次账目变动") +
          ((await load("before14")).revision
            ? line("before14", "book-heart", "恢复 14.0 升级前的账目")
            : "") +
          line("upgrade", "book-heart", "恢复 11.0 升级前的账目") +
          ((await load("beforeUpdate")).revision
            ? line("prior", "book-heart", "最近一次手动更新前的账目")
            : "") +
          days.map((d) => line("snapshot:" + d, "clock-3", d)).join(""),
      );
    }
    case "keep":
      await save({ keep: +v });
      return finish("已调整保留期");
    case "snapshot":
      await hydrate(book.records);
      return restore(await restoreDay(v));
    case "rollback": {
      const prev = await load("undo");
      check(prev.revision || prev.initial, "没有可撤销的记录");
      return previewBook(prev.records, {
        ...profile,
        closes: prev.profile?.closes || {},
      });
    }
    case "prior":
      return restore(await load("beforeUpdate"));
    case "upgrade":
      return restore(await load("upgrade"));
    case "build": {
      check(!book.hide, "请先恢复金额显示");
      validate(book.records);
      const candidate = await builds("versions");
      if (candidate.latest !== false) {
        check(
          !configured21() || candidate.previousMaster,
          "旧版无法读取统一密码，请使用历史快照或备份恢复账目",
        );
        const limit = candidate.previousBillLimit || 50;
        check(
          (await requiredBillLimit()) <= limit,
          "这个旧版无法读取当前或另一账套的对账进度，请保留当前版本。恢复账目可使用历史快照或备份预览。",
        );
        check(
          !profile.ops?.some(
            (operation) =>
              operation.snapshot &&
              JSON.parse(operation.snapshot).length > limit,
          ),
          "这个旧版无法读取当前对账进度，请保留当前版本。恢复账目可使用历史快照或备份预览。",
        );
      }
      if (
        !confirm("切换兼容版本前请做好备份，且只保留一个账本窗口。确认继续？")
      )
        return;
      await save({ lastUpgrade: today() }, false, "beforeUpdate");
      await builds("switchBuild");
      location.reload();
      return;
    }
    case "changelog": {
      const state = await builds("versions");
      return modal(
        "版本记录",
        "<h3>" +
          version +
          " · 快速解锁</h3><p>已加密的账本可在「密码与安全」开启 Face ID 或通行密钥。主密码仍可备用。</p><h3>1.0.0 · 轻松记账</h3><p>主密码统一解锁，改一次就能更新本机已合并的保护。备份可一起带上小屋，旧文件仍用原密码。记账继续免费离线使用。</p><h3>20.0 · 小妍的手账</h3><p>工作页的收支报表和每个分类，都能看到微信、现金与合计。拆分收款按各自金额统计，其他渠道单独列出。</p><p>首页、流水、记账面板和工作中心换了新样子。</p>" +
          (profile.workMode || profile.hideCat
            ? ""
            : "<p>去彩蛋墙看看窗边明信片，换一枚邮戳，翻到背面读信。</p>") +
          "<h3>19.2 · 票据金额核对</h3><p>识别实付和实收金额时会提示核对货币符号前的杂字。页码、金额冲突和未支付票据请手动核实。</p><p>在收工检查或数据保险箱中查看自上次文件核对后变动的流水，含回收站和票据标记。仅记录保存日期不会清空清单。</p><p>先写了一半又来一笔收款？新账可直接保存，原草稿留在工作中心。多窗口续写、批量识票或改密码时，会核对草稿有没有变化。</p><p>多笔金额相同时，先核对编号、时间和事项，再处理只有金额的记录。候选冲突时请对照原账。</p><p>开启日结保护后，补记旧账或调整拆分渠道会提示哪些日结需要复核。更正原因可在操作历史查看。</p><p>在变更与关联里勾选要找回的字段。恢复旧备注可以保留现有金额、渠道和票据。</p><p>备份里有疑似重复时，可先补入其他独立流水。关联记录和同编号差异另行核对。</p><p>输入实点现金即可看到多出或短少的金额。改动结束时间后自动重算，手改实点不带入不符的点钞明细。</p><p>保存并继续时分开显示本轮收入、支出和暂收。可一键填入上笔金额，上一笔拆分收款后请重新选择渠道。</p><p>可翻页查看全部流水差异，跨页勾选押金和退款后一次恢复。关闭预览即清空选择。</p><p>批量识票失败，可以只重试这张或重新选图。票据仓库支持按事项、日期、方式、备注和交易编号组合查找。</p><p>账单分页核对，保留最多 500 笔选择。交班单保存当时待收、待付和未退押金摘要。信箱新密码可选 4 至 8 位，旧长密码仍可使用。</p>" +
          (profile.workMode
            ? ""
            : btn("world:why", "关于开发者 · 给小妍的一封信", "text")) +
          "<h3>18.0 · 随手记</h3><p>继续用原来的小猫图标。我的 → 数据保险箱可封账、检查文件验证进度。外观与使用习惯支持按时切换。工作中心可快速收款和查账。小屋单独备份。</p><h3>16.0 · 省心</h3><p>工作中心新增班次、点钞、组合收付、往来、普通退款、周期收款、草稿和回忆册。请使用新版备份。</p><h3>15.5 · 收工</h3><p>工作台可逐项查漏，打开待核对日期、异常原账与到期模板。</p><h3>15.4 · 换机</h3><p>整套加密分卷可打包成一个迁移文件，恢复前逐卷验证。</p><h3>15.3 · 长久</h3><p>大账本快速定位，回到前台时先检查版本变化。</p><h3>15.2 · 陪你</h3><p>小猫互动、合照放映、愿望和新的拆信条件。</p><h3>15.1 · 看见</h3><p>离线裁边纠偏、支付状态核对、原票对照、月度和年度经营分析、异常追溯与图文长报。</p><h3>15.0 · 懂你</h3><p>中文金额、日结差额线索、首页布局、经营分析、多图凭证、分卷试恢复和我们的小日子。更新后请用新版备份。</p><h3>14.0 · 偏爱</h3><p>彩蛋墙与礼物、工作模式、分区备份、操作历史、批量拍票、可搜索报表和分表存储。</p><h3>13.0 · 小妍的工作手账</h3><p>票据可在本机离线识别，每张生成一笔待核对账目。请确认金额、日期和收支方向后再保存。</p><p>现金结转与日结历史、押金管理、查错补记、票据附件、对账导入、工作报表、迁移助手、四季与年度回忆。</p><h3>历史版本</h3><p>11.1 加密、备份检查与历史快照<br>11.2 一句话、票据、模板和日结<br>11.3 六套主题与夜间配色<br>11.4 图表、Excel 和对账图片<br>11.5 装扮、纪念日与私信</p><p>原网页 11.0 的账目可从升级副本恢复。恢复前请先备份当前内容。</p>" +
          line(
            "layout",
            "rotate-ccw",
            classic ? "切回手账" : "回退到 11.0 经典布局",
            "保留当前数据与加密保护",
          ) +
          (state.previous
            ? line(
                "build",
                "rotate-ccw",
                state.latest ? "切回上一份兼容程序" : "回到最新程序",
              )
            : "") +
          line("snapshots", "clock-3", "查看恢复选项"),
      );
    }
    case "xlsx":
      return download(
        await excel(reportRows),
        "小妍账本-" + reportLabel + ".xlsx",
      );
    case "png":
      return download(
        await card(reportRows, reportLabel, money),
        reportLabel + ".png",
      );
    case "memory":
      return download(
        await card(
          idx.months.get(today().slice(0, 7)) || [],
          today().slice(0, 7),
          money,
          [],
          true,
        ),
        "月度纪念卡.png",
      );
    case "seasons":
      return preferences({ seasons: !profile.seasons });
    case "care":
      return preferences({ care: !profile.care });
    case "smart":
      return smart();
    case "parse":
    case "omit":
      return intake.handle(a, v);
    case "plans":
      return plans();
    case "use": {
      const p = profile.plans[+v];
      return editor(p.type, null, null, { ...p, plan: p.id });
    }
    case "drop":
      if (confirm("移除模板？已有账目保留。"))
        return preferences({ plans: profile.plans.filter((_, i) => i !== +v) });
      return;
    case "template":
      return planForm(r);
    case "newplan":
      return planForm();
    case "theme":
      return studioViews().themePicker();
    case "skin":
      return preferences({ theme: +v, seasons: false });
    case "weather":
      return preferences({
        weather: v,
        ...(profile.comfort ? { comfort: { ...profile.comfort, sky: 0 } } : {}),
      });
    case "studio":
      return studioViews().studio();
    case "looks":
      return studioViews().looks();
    case "pose":
    case "avatar":
      return preferences({ [a]: +v });
    case "disable":
      return preferences({ hideCat: !(profile.hideCat || profile.workMode) });
    case "quiet":
      return preferences({ quiet: !profile.quiet });
    case "letter":
      letterIndex = 0;
      return studioViews().mailbox();
    case "another":
      letterIndex++;
      return studioViews().mailbox();
    case "special":
      return studioViews().personal();
    case "forget":
      if (confirm("从当前信箱移除这封信？"))
        return preferences({ notes: profile.notes.filter((n, i) => i !== +v) });
      return;
  }
}
let swipe;
document.addEventListener(
  "touchstart",
  (e) => {
    const row = e.target.closest('[data-a^="row:"]');
    swipe =
      !dialog.open && row && !batch && !book.hide
        ? {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            key: row.dataset.a,
          }
        : null;
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!swipe) return;
    const t = e.changedTouches[0];
    if (
      !dialog.open &&
      swipe.x - t.clientX > 60 &&
      Math.abs(swipe.y - t.clientY) < 35
    ) {
      const id = swipe.key.slice(4);
      modal(
        "快捷操作",
        line("edit:" + id, "pencil", "编辑") +
          line("delete:" + id, "trash-2", "移到回收站"),
      );
    }
    swipe = null;
  },
  { passive: true },
);

async function builds(action) {
  if (!navigator.serviceWorker?.controller) return {};
  return new Promise((resolve) => {
    const port = new MessageChannel();
    const timer = setTimeout(() => {
      port.port1.close();
      resolve({});
    }, 1500);
    port.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data);
      port.port1.close();
    };
    navigator.serviceWorker.controller.postMessage(action, [port.port2]);
  });
}
