import { hydrate } from "./storage.js";
import { countPhotos } from "./vault.js";
import { line, btn, esc, today } from "./ui.js";
import { balanced, state, deposits, warnings } from "./work.js";
import { due } from "./tools.js";
import { kinds } from "./ledger.js";
// Keep the viewer limited to visible thumbnails. Full photos stay behind the detail action.
export function gallery(rows, page, modal, money) {
  const photos = rows.filter((r) => r.photo);
  modal(
    "票据仓库",
    '<label>查找凭证<input type="search" autocomplete="off" maxlength="100" id="photoSearch" placeholder="事项、日期、方式、备注或编号"></label><p id="photoCount" role="status"></p><div class="gallery14"></div><button type="button" class="text" id="photoPrev">上一页</button><button type="button" class="text" id="photoNext">下一页</button>',
  );
  const search = document.querySelector("#photoSearch"),
    grid = document.querySelector(".gallery14"),
    prev = document.querySelector("#photoPrev"),
    next = document.querySelector("#photoNext");
  let matches = photos;
  function show(index) {
    observer.disconnect();
    const pages = Math.ceil(matches.length / 12);
    page = Math.max(0, Math.min(index, pages - 1));
    const subset = matches.slice(page * 12, page * 12 + 12);
    document.querySelector("#photoCount").textContent = pages
      ? matches.length +
        " 笔 · " +
        countPhotos(matches) +
        " 张 · 第 " +
        (page + 1) +
        " / " +
        pages +
        " 页 · 点开可核对原账"
      : "没有找到凭证，试试缩短关键词";
    grid.innerHTML = subset
      .map((r, i) =>
        btn(
          "row:" + r.id,
          '<canvas width="240" height="180" data-thumb="' +
            i +
            '" aria-hidden="true"></canvas><b>' +
            esc(r.item) +
            "</b><small>" +
            esc(r.date) +
            " · " +
            kinds[r.type] +
            " " +
            money(r.fen) +
            "</small>",
        ),
      )
      .join("");
    prev.hidden = !page;
    next.hidden = page + 1 >= pages;
    for (const c of grid.querySelectorAll("canvas")) {
      sources.set(c, subset[+c.dataset.thumb]);
      observer.observe(c);
    }
  }
  const sources = new WeakMap();
  search.oninput = () => {
    const terms = search.value
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    matches = terms.length
      ? photos.filter((r) => {
          const text = [
            r.item,
            r.date,
            r.method,
            r.note,
            r.reference,
            kinds[r.type],
            ...(r.split || []).map((part) => part.method),
          ]
            .join(" ")
            .toLowerCase();
          return terms.every((term) => text.includes(term));
        })
      : photos;
    show(0);
  };
  function turn(delta) {
    show(page + delta);
    grid.closest("dialog").scrollTop = 0;
    grid.querySelector("button")?.focus({ preventScroll: true });
  }
  prev.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  async function draw(c) {
    if (!c.isConnected) return;
    const img = new Image();
    try {
      const row = sources.get(c);
      await hydrate([row]);
      img.src = row.photo;
      await img.decode();
      if (!c.isConnected) return;
      const scale = Math.min(c.width / img.width, c.height / img.height);
      const w = img.width * scale,
        h = img.height * scale;
      c.getContext("2d").drawImage(
        img,
        (c.width - w) / 2,
        (c.height - h) / 2,
        w,
        h,
      );
    } catch {
      if (c.isConnected) c.replaceWith("无法预览，请核对票据");
    }
  }
  let queue = Promise.resolve();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          observer.unobserve(e.target);
          queue = queue.then(() => draw(e.target));
        }
    },
    { root: document.querySelector("dialog"), rootMargin: "100px" },
  );
  show(page);
  return () => observer.disconnect();
}
export function workday({ rows, profile, idx, date, summary, modal, totals }) {
  const day = idx.days.get(date) || [];
  const holds = deposits(rows, today()).list.filter((v) => v.left > 0);
  const alerts = warnings(rows).filter(([r]) => r.date === date);
  const reviews = Object.values(profile.closes).filter((c) => !balanced(c));
  const plans = due(profile.plans, rows, today());
  modal(
    "工作台 · " + date,
    summary(totals(day)) +
      line(
        "queue155",
        "shield-check",
        "待办清单",
        "跨日查错、漏日结、押金与模板",
      ) +
      line(
        "daily",
        "calendar-check",
        "核对当天收款",
        state(profile.closes[date]) + " · " + day.length + " 笔",
      ) +
      line(
        "deskHistory",
        "clock-3",
        "历史日结",
        reviews.length + " 天待复核或存在差额",
      ) +
      line(
        "deskAudit",
        "shield-check",
        "查错补记",
        alerts.length + " 个当日提示",
      ) +
      line("deskDeposit", "hand-coins", "未退押金", holds.length + " 笔") +
      line("plans", "calendar-days", "周期模板", plans.length + " 项待记") +
      line("gallery", "receipt-text", "票据仓库", countPhotos(rows) + " 张") +
      line("deskBills", "file-spreadsheet", "导入账单核对"),
  );
}
export function queue155({ rows, profile, idx, modal, money }, value) {
  const now = today();
  const days = [
    ...new Set([...Object.keys(profile.closes), ...idx.days.keys()]),
  ]
    .filter((d) => d <= now && !balanced(profile.closes[d]))
    .sort()
    .reverse();
  const alerts = warnings(rows);
  const holds = deposits(rows, now).list.filter((h) => h.left > 0);
  const plans = due(profile.plans, rows, now);
  const groups = [days, alerts, holds];
  const [key, offset] = value.split(":").map(Number);
  const tab = groups[key] ? key : 0,
    items = groups[tab];
  const last = Math.max(0, Math.ceil(items.length / 20) - 1);
  const page = Math.max(0, Math.min(last, offset || 0));
  const links = items
    .slice(page * 20, page * 20 + 20)
    .map((item) => {
      if (tab === 0)
        return line(
          "deskDay:" + item,
          "calendar-check",
          esc(item),
          state(profile.closes[item]) +
            " · " +
            (idx.days.get(item)?.length || 0) +
            " 笔",
        );
      const r = tab === 1 ? item[0] : item.r;
      return line(
        "row:" + r.id,
        tab === 1 ? "shield-check" : "hand-coins",
        esc(r.item || kinds[r.type]),
        r.date +
          " · " +
          (tab === 1
            ? item[1] + " · " + money(r.fen)
            : "待退 " +
              money(item.left) +
              " · 已收 " +
              Math.max(0, item.days) +
              " 天"),
      );
    })
    .join("");
  modal(
    "待办清单",
    '<div class="launch155">' +
      ["日结", "查错", "押金"]
        .map((name, i) =>
          btn(
            "queue155:" + i,
            name + " " + groups[i].length,
            i === tab ? "selected" : "",
          ),
        )
        .join("") +
      "</div><p>" +
      [
        "有流水但未日结，或结算后有改动、差额。点日期核对。",
        "提示仅供核对，点开原账确认后再修改。",
        "按收取日期排列，点开原账办理退款。",
      ][tab] +
      "</p>" +
      (links || '<p class="center">这一项都处理好啦</p>') +
      (last
        ? '<div class="launch155">' +
          (page ? btn("queue155:" + tab + ":" + (page - 1), "上一页") : "") +
          (page + 1) +
          " / " +
          (last + 1) +
          (page < last
            ? btn("queue155:" + tab + ":" + (page + 1), "下一页")
            : "") +
          "</div>"
        : "") +
      line("plans", "calendar-days", "周期模板", plans.length + " 项待记") +
      btn("workday", "返回工作台", "secondary"),
  );
}
