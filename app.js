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
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const btn = (a, label, c = "", aria = "") =>
  '<button type="button" data-a="' +
  esc(a) +
  '" class="' +
  c +
  '" ' +
  (aria ? 'aria-label="' + esc(aria) + '"' : "") +
  ">" +
  label +
  "</button>";
const icon = (a, i, l, c = "circle") => btn(a, I[i], c, l);
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const today = () => iso(new Date());
const dt = (s) => new Date(s + "T12:00:00");
const shift = (s, n) => {
  let d = dt(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
const categories = {
  income: ["物业费", "停车费", "租金", "工资", "其他"],
  expense: ["采购", "维修", "水电", "餐饮", "交通", "其他"],
  deposit: ["押金", "保证金", "暂收"],
};
const methods = ["微信", "现金", "支付宝", "银行转账", "其他"];
const pages = ["首页", "明细", "报表", "我的"],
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
const amount = (n) => (Math.abs(n) / 100).toFixed(2);
function toast(s) {
  let el = $("output");
  (dialog.open ? dialog : document.body).append(el);
  el.textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (el.textContent = ""), 3400);
}
function close() {
  document.body.append($("output"));
  dialog.close();
  dialog.innerHTML = "";
  preview = null;
}
function modal(title, body) {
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
function heading(title, more = "") {
  return "<header><h2>" + title + "</h2>" + more + "</header>";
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
const glyph = (i, c = "") => '<i class="' + c + '">' + I[i] + "</i>";
function list(rs) {
  if (!rs.length)
    return (
      '<div class="empty">' +
      glyph("book-heart") +
      "<strong>这里还没有记录</strong>" +
      btn("new", "记一笔 " + I["arrow-right"], "text") +
      "</div>"
    );
  return rs
    .map((r) =>
      btn(
        "row:" + r.id,
        glyph(itemIcon(r), r.type) +
          "<span>" +
          esc(r.fen < 0 ? "退还 · " + r.item : r.item) +
          "<small>" +
          esc(
            (r.time || "").slice(0, 5) +
              " · " +
              r.method +
              (r.note ? " · " + r.note : ""),
          ) +
          '</small></span><b class="' +
          r.type +
          '">' +
          (book.hide ? "" : r.type === "expense" || r.fen < 0 ? "−" : "+") +
          money(Math.abs(r.fen)) +
          "</b>",
        "row",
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
function hero(t) {
  return (
    '<section class="hero"><div class="balance"><div>本月结余 ' +
    icon(
      "hide",
      book.hide ? "eye-off" : "eye",
      book.hide ? "显示金额" : "隐藏金额",
      "",
    ) +
    '</div><strong style="font-size:clamp(17px,' +
    Math.min(11, 64 / money(t.net).length) +
    'cqw,46px)"><em>¥</em>' +
    money(t.net) +
    "</strong></div>" +
    btn("letter", '<img src="./momo.webp" alt="给小妍的信">', "kitty") +
    '<div class="stats">' +
    Object.keys(kinds)
      .map((k, j) =>
        btn(
          "filter:" + k,
          "<span>" +
            I[["arrow-down-left", "arrow-up-right", "wallet"][j]] +
            kinds[k] +
            (j === 2 ? "净额" : "") +
            "</span><b>" +
            money(t[k]) +
            "</b>",
          k,
        ),
      )
      .join("") +
    "</div></section>"
  );
}
function home() {
  const m = rows.filter((r) => r.date.startsWith(month())),
    day = rows.filter((r) => r.date === date);
  const start = shift(date, -((dt(date).getDay() + 6) % 7));
  const week = [..."一二三四五六日"]
    .map((s, i) => {
      let d = shift(start, i);
      return btn(
        "day:" + d,
        s + "<b>" + Number(d.slice(-2)) + "</b><u></u>",
        (d === date ? "selected " : "") +
          (rows.some((r) => r.date === d) ? "dot" : ""),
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
    hero(totals(m)) +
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
    list(day) +
    "</div>"
  );
}
const tabs = (a, opts, val) =>
  '<div class="tabs">' +
  Object.entries(opts)
    .map(([k, v]) => btn(a + ":" + k, v, k === val ? "active" : ""))
    .join("") +
  "</div>";
function records() {
  return (
    heading("账目明细", picker()) +
    "<section>" +
    tabs("filter", { "": "全部", ...kinds }, filter) +
    '<label class="search">' +
    I.search +
    '<input type="search" placeholder="搜本月事项、备注或方式" value="' +
    esc(query) +
    '"></label><div id="results"></div></section>'
  );
}
function results() {
  let rs = rows.filter(
    (r) =>
      r.date.startsWith(month()) &&
      (!filter || r.type === filter) &&
      [r.item, r.method, r.note].some((s) => s.includes(query)),
  );
  $("#results").innerHTML = dated(rs);
}
function report() {
  const start = shift(date, -((dt(date).getDay() + 6) % 7));
  const rs = rows.filter((r) =>
    period === "周"
      ? r.date >= start && r.date <= shift(start, 6)
      : r.date.startsWith(date.slice(0, { 日: 10, 月: 7, 年: 4 }[period])),
  );
  const t = totals(rs);
  const group = new Map();
  for (const r of rs) {
    const key = kinds[r.type] + " · " + r.item;
    group.set(key, (group.get(key) || 0) + r.fen);
  }
  const sorted = [...group].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  return (
    heading("收支报表", btn("date", date + " " + I["calendar-days"], "text")) +
    "<section>" +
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
    summary(t) +
    "</section><section><h2>分类汇总</h2>" +
    (sorted
      .map(
        ([k, n]) =>
          '<p class="spread">' +
          esc(k) +
          "<b>" +
          money(n) +
          '</b></p><div class="track"><div class="' +
          (k.startsWith("收入")
            ? "income"
            : k.startsWith("支出")
              ? "expense"
              : "deposit") +
          '" style="width:' +
          (book.hide ? 100 : Math.abs(n / (sorted[0][1] || 1)) * 100) +
          '%"></div></div>',
      )
      .join("") || "<p>记下第一笔，就能看到分类占比啦。</p>") +
    "</section>"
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
function line(a, i, l, sub = "") {
  return btn(
    a,
    glyph(i) +
      "<span>" +
      l +
      (sub ? "<small>" + esc(sub) + "</small>" : "") +
      "</span>" +
      I["chevron-right"],
    "row",
  );
}
function mine() {
  return (
    heading("我的账本", btn("letter", I.mail + " 小妍收", "text")) +
    "<section>" +
    line(
      "export",
      "download",
      "加密备份",
      book.saved ? "上次生成于 " + book.saved : "建议每周保存到 iCloud 云盘",
    ) +
    line("import", "upload", "导入账本", "支持小妍账本 9、10 和 11") +
    (book.previous ? line("undo", "rotate-ccw", "找回导入前的账本") : "") +
    line(
      "trash",
      "trash-2",
      "回收站",
      book.records.length - rows.length + " 笔",
    ) +
    "</section><section>" +
    line("theme", "palette", "主题配色", book.mint ? "薄荷奶绿" : "蜜桃奶油") +
    line(
      "hide",
      book.hide ? "eye-off" : "eye",
      book.hide ? "显示金额" : "隐藏金额",
    ) +
    line("help", "smartphone", "添加到手机桌面") +
    line(
      "storage",
      "shield-check",
      "本机存储与离线使用",
      ready ? "离线资源已就绪" : "离线资源尚未就绪",
    ) +
    (waiting ? line("update", "download", "安装新版本") : "") +
    '</section><p class="center">小妍账本 · 11.0</p>'
  );
}
function render() {
  rows = live(book.records).sort(
    (a, b) =>
      (b.date + b.time).localeCompare(a.date + a.time) || b.stamp - a.stamp,
  );
  document.body.classList.toggle("mint", !!book.mint);
  main.className = page === 0 ? "home" : "";
  main.innerHTML = [home, records, report, mine][page]();
  if (page === 1) results();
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
    shift(book.saved || book.started || today(), 7) <= today()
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
}
function editor(type = "income", r = null, parent = null) {
  let locked = !!(parent || r?.parent || r?.fen < 0);
  const part = r?.split || [];
  let limit = parent ? remaining(parent) : 0;
  let initialDate = parent && parent.date > date ? parent.date : date;
  modal(
    parent
      ? "退还押金"
      : r
        ? "编辑账目"
        : initialDate === today()
          ? "记一笔"
          : "记一笔 · " + initialDate,
    '<form id="editor">' +
      (locked ? "<p>退款会从暂收中扣除</p>" : tabs("kind", kinds, type)) +
      '<label class="cash">金额（元）<input aria-label="金额" required name="amount" inputmode="decimal" placeholder="0.00" value="' +
      (r ? amount(r.fen) : parent ? amount(limit) : "") +
      '"></label><label>事项<input required name="item" maxlength="100" placeholder="选择或输入事项" value="' +
      esc(r?.item || parent?.item || "") +
      '"></label><div class="chips" id="items"></div><label>收付方式<input name="method" required maxlength="60" value="' +
      esc(r?.method || parent?.method || methods[0]) +
      '"></label><div class="chips">' +
      methods.map((m) => btn("method:" + m, m)).join("") +
      "</div><details " +
      (part.length ? "open" : "") +
      '><summary>拆分收付方式</summary><div id="parts"></div>' +
      btn("part", "＋ 添加拆分", "text") +
      '</details><div class="pair"><label>日期<input type="date" required name="date" value="' +
      (r?.date || initialDate) +
      '"></label><label>时间<input type="time" name="time" value="' +
      esc(r ? r.time.slice(0, 5) : new Date().toTimeString().slice(0, 5)) +
      '"></label></div><label>备注<input name="note" placeholder="选填" value="' +
      esc(r?.note || "") +
      '"></label><footer><button class="primary">保存</button>' +
      (!r && !parent
        ? '<button value="more" class="secondary">保存并继续</button>'
        : "") +
      "</footer></form>",
  );
  const f = $("#editor");
  function change(k) {
    type = k;
    $("#items").innerHTML = categories[k]
      .map((s) => btn("item:" + s, s))
      .join("");
    f.querySelectorAll(".tabs button").forEach((b) =>
      b.classList.toggle("active", b.dataset.a === "kind:" + k),
    );
  }
  change(type);
  function add(p) {
    $("#parts").insertAdjacentHTML(
      "beforeend",
      '<div class="pair"><input aria-label="拆分方式" required placeholder="方式" value="' +
        esc(p?.method || "") +
        '"><input aria-label="拆分金额" required inputmode="decimal" placeholder="金额" value="' +
        (p ? amount(p.fen) : "") +
        '">' +
        icon("remove", "x", "移除拆分") +
        "</div>",
    );
  }
  part.forEach(add);
  f.onclick = (e) => {
    let b = e.target.closest("button");
    if (!b?.dataset.a) return;
    let [a, v] = b.dataset.a.split(":");
    if (a === "kind") {
      change(v);
      f.elements.namedItem("item").value = "";
    }
    if (["item", "method"].includes(a)) f.elements.namedItem(a).value = v;
    if (a === "part") add();
    if (a === "remove") b.parentNode.remove();
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    run(async () => {
      const v = Object.fromEntries(new FormData(f)),
        sign = locked ? -1 : 1;
      const split = Array.from(f.querySelectorAll("#parts .pair"), (el) => ({
        method: el.children[0].value.trim(),
        fen: sign * cents(el.children[1].value),
      }));
      let fen = cents(v.amount);
      check(fen > 0, "金额要大于 0");
      const entry = {
        id: r?.id || crypto.randomUUID(),
        type,
        item: v.item.trim(),
        date: v.date,
        time: v.time,
        note: v.note.trim(),
        method: split.length
          ? split.map((p) => p.method).join(" + ")
          : v.method.trim(),
        fen: sign * fen,
        deleted: false,
        parent: parent?.id || r?.parent || "",
        stamp: Date.now(),
        split,
      };
      await save({
        records: r
          ? book.records.map((x) => (x.id === r.id ? entry : x))
          : [...book.records, entry],
      });
      date = v.date;
      filter = "";
      query = "";
      finish("已保存");
      if (e.submitter?.value === "more") editor(type);
    });
  };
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
          line("edit:" + r.id, "pencil", "编辑") +
          line("delete:" + r.id, "trash-2", "移到回收站")),
  );
}
async function save(change, snapshot = false) {
  book = await commit({ started: today(), ...book, ...change }, snapshot);
  if (change.records && book.records.length === 1)
    navigator.storage
      ?.persist?.()
      .then((ok) => (persisted = ok))
      .catch(() => {});
}
function finish(msg) {
  close();
  render();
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
function previewBook(data) {
  validate(data);
  preview = data;
  const active = live(data);
  modal(
    "核对导入内容",
    "<p>有效账目 " +
      active.length +
      " 笔，回收站 " +
      (data.length - active.length) +
      " 笔。</p>" +
      summary(totals(active)) +
      "<p>将替换现有的 " +
      rows.length +
      " 笔账目，保留最近一次导入前的副本。只导入账目和回收站，不导入旧设置和模板。</p>" +
      btn("replace", "确认替换账本", "primary") +
      btn("close", "取消", "secondary"),
  );
}
function transfer(out) {
  modal(
    out ? "加密备份" : "导入账本",
    '<form id="transfer">' +
      (out
        ? "<p>包含所有账目和回收站。请记住密码，遗忘后无法找回。生成后请存到「文件」或 iCloud 云盘。</p>"
        : '<p>选择小妍账本的 .xybak 或 JSON 文件，文件只在本机读取。</p><input type="file" aria-label="选择备份" required>') +
      '<label>备份密码<input type="password" autocomplete="off" placeholder="' +
      (out ? "至少 8 位" : "未加密可留空") +
      '"></label><button class="primary">' +
      (out ? "生成加密文件" : "预览账本") +
      "</button></form>",
  );
  const form = $("#transfer");
  form.onsubmit = (e) => {
    e.preventDefault();
    run(async () => {
      const pass = form.querySelector("[type=password]").value;
      if (out) {
        const file = new File(
          [await backup(book.records, pass)],
          "小妍账本-" + today() + ".xybak",
          { type: "application/octet-stream" },
        );
        if (!form.isConnected) return;
        const url = URL.createObjectURL(file);
        modal(
          "请保存备份",
          '<p>文件已生成，还需下载或分享并保存。请在「文件」中确认能找到它。</p><a class="primary" download="' +
            file.name +
            '" href="' +
            url +
            '">下载加密备份</a>' +
            (navigator.canShare?.({ files: [file] })
              ? btn("share", "分享或存储到文件", "secondary")
              : ""),
        );
        dialog.addEventListener("close", () => URL.revokeObjectURL(url), {
          once: true,
        });
        if ($("[data-a=share]"))
          $("[data-a=share]").onclick = () =>
            navigator
              .share({ files: [file] })
              .catch(() => toast("未完成分享，请重试或下载"));
        await save({ saved: today() });
        render();
      } else {
        const file = form.querySelector("[type=file]").files[0];
        check(
          file.size <= 50 * 1024 * 1024,
          "文件超过 50 MB，请分批整理后再导入",
        );
        let data = await read(await file.text(), pass);
        if (form.isConnected) previewBook(data);
      }
    });
  };
}
async function action(key) {
  let [a, ...rest] = key.split(":"),
    v = rest.join(":"),
    r = book.records.find((x) => x.id === v);
  if (
    book.hide &&
    ["row", "export", "import", "undo", "daily", "trash"].includes(a)
  )
    return toast("请先恢复金额显示");
  switch (a) {
    case "page":
      page = Number(v);
      query = filter = "";
      scrollTo(0, 0);
      break;
    case "today":
      date = today();
      break;
    case "prev":
    case "next": {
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
      break;
    case "day":
      date = v;
      break;
    case "filter":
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
      return finish(a === "delete" ? "已移入回收站" : "已恢复");
    case "trash":
      return modal("回收站", dated(book.records.filter((x) => x.deleted)));
    case "theme":
      await save({ mint: !book.mint });
      break;
    case "hide":
      await save({ hide: !book.hide });
      break;
    case "letter":
      return modal(
        "写给小妍",
        '<img class="letter" alt="" src="./momo.webp"><p>小妍，今天也辛苦啦。</p><p>账可以一笔一笔慢慢算，喜欢你这件事，我一直都很确定。</p>',
      );
    case "daily": {
      const day = rows.filter((x) => x.date === date),
        sums = new Map();
      for (const r of day)
        for (const p of r.split.length ? r.split : [r])
          sums.set(
            p.method,
            (sums.get(p.method) || 0) + (r.type === "expense" ? -1 : 1) * p.fen,
          );
      return modal(
        "日结 · " + date,
        summary(totals(day)) +
          "<h3>各方式净流入</h3>" +
          ([...sums]
            .map(
              ([k, n]) =>
                '<p class="spread">' + esc(k) + "<b>" + money(n) + "</b></p>",
            )
            .join("") || "<p>当天没有流水</p>"),
      );
    }
    case "export":
    case "import":
      return transfer(a === "export");
    case "replace":
      check(preview, "请重新选择文件");
      await save(
        { records: preview, previous: book.revision > 0, saved: null },
        true,
      );
      date =
        live(preview)
          .map((r) => r.date)
          .sort()
          .at(-1) || today();
      page = 0;
      return finish("导入完成");
    case "undo":
      return previewBook((await load("previous")).records);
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
      waiting.postMessage("activate");
      return;
    default:
      return;
  }
  close();
  render();
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button[data-a]");
  if (b) run(() => action(b.dataset.a));
});
document.addEventListener("input", (e) => {
  if (e.target.type === "search") {
    query = e.target.value.trim();
    results();
  }
});
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
async function start() {
  book = await openLedger();
  validate(book.records);
  render();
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
    reg.onupdatefound = () => (reg.installing.onstatechange = update);
    let initial = navigator.serviceWorker.controller;
    navigator.serviceWorker.oncontrollerchange = () => {
      if (initial && waiting && !dialog.open) location.reload();
    };
    await navigator.serviceWorker.ready;
    ready = true;
    if (page === 3) render();
  }
  persisted = !!(await navigator.storage?.persisted?.());
}
start().catch(() => {
  if (!main.querySelector("section"))
    main.textContent =
      "无法打开本地账本。请检查浏览器存储权限，保留网站数据后重试。";
  else toast("离线存储初始化失败，请联网重试");
});

function refreshDay() {
  if (!book || dialog.open || busy || document.hidden || today() === lastDay)
    return;
  if (date === lastDay) {
    date = today();
    render();
  }
  lastDay = today();
}
setInterval(refreshDay, 30000);
document.addEventListener("visibilitychange", async () => {
  refreshDay();
  if (document.hidden || !book || busy || dialog.open) return;
  try {
    let current = await load();
    if (current.revision !== book.revision) {
      validate(current.records);
      book = current;
      render();
    }
  } catch {
    toast("刷新失败，请保留网站数据并重新打开");
  }
});
