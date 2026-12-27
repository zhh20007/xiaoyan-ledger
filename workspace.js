import { hydrate } from "./storage.js";
import { countPhotos } from "./vault.js";
import { line, btn, esc, today } from "./ui.js";
import { balanced, state, deposits, warnings } from "./work.js";
import { due } from "./tools.js";
import { kinds } from "./ledger.js";
// Keep the viewer limited to visible thumbnails. Full photos stay behind the detail action.
export function gallery(rows, page, modal, money) {
  const photos = rows.filter((r) => r.photo);
  const subset = photos.slice(page * 12, page * 12 + 12);
  modal(
    "票据仓库",
    "<p>共 " +
      photos.length +
      " 张 · 点开可核对原账</p>" +
      '<div class="gallery14">' +
      subset
        .map((r, i) =>
          btn(
            "row:" + r.id,
            '<canvas width="240" height="180" data-thumb="' +
              i +
              '" aria-hidden="true"></canvas><b>' +
              esc(r.item) +
              "</b><small>" +
              r.date +
              " · " +
              kinds[r.type] +
              " " +
              money(r.fen) +
              "</small>",
          ),
        )
        .join("") +
      "</div>" +
      (page ? btn("gallery:" + (page - 1), "上一页", "text") : "") +
      (photos.length > (page + 1) * 12
        ? btn("gallery:" + (page + 1), "下一页", "text")
        : ""),
  );
  const canvases = [...document.querySelectorAll("canvas[data-thumb]")];
  async function draw(c) {
    if (!c.isConnected) return;
    const img = new Image();
    try {
      const row = subset[+c.dataset.thumb];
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
  for (const c of canvases) observer.observe(c);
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
