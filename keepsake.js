import { esc, today } from "./ui.js";
// A self-contained offline keepsake, without ledger fields, remote resources or scripts.
export function keepsake(p) {
  const day = today(),
    year = day.slice(0, 4);
  const lines = (p.memories || [])
    .filter((x) => x.date <= day && x.date.startsWith(year))
    .sort((a, b) => a.date.localeCompare(b.date));
  const gifts = p.gifts.filter((g) => p.opened.includes(g.id));
  const photos = [...p.album, ...gifts.map((g) => g.photo).filter(Boolean)];
  const html =
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src data:; style-src &#39;unsafe-inline&#39;"><title>' +
    year +
    " 的小日子</title><style>body{margin:auto;max-width:620px;padding:6vw;background:#fff8f1;color:#56363a;font:18px/1.75 system-ui}h1{font:600 2.2em serif}article{border-left:3px solid #e6988b;padding:1em;margin:1em 0;background:white;white-space:pre-wrap;overflow-wrap:anywhere}img{width:100%;border-radius:18px}small{color:#a34e5a}</style><h1>" +
    year +
    " · 我们的小日子</h1><p>" +
    esc(p.petName) +
    " 陪你收好了 " +
    lines.length +
    " 条回忆</p>" +
    lines
      .map(
        (x) =>
          "<article><small>" +
          x.date +
          "</small><br>" +
          esc(x.text) +
          "</article>",
      )
      .join("") +
    "<h2>一起实现的愿望</h2>" +
    p.wishes
      .filter((w) => w.done)
      .map((w) => "<p>♡ " + esc(w.text) + "</p>")
      .join("") +
    "<h2>已拆的礼物</h2>" +
    gifts
      .map(
        (g) => "<article>" + esc(g.title) + "<br>" + esc(g.text) + "</article>",
      )
      .join("") +
    "<h2>相册精选 · 全部年份</h2>" +
    photos
      .map((x) => '<img alt="合照" loading="lazy" src="' + esc(x) + '">')
      .join("") +
    "</html>";
  return new Blob([html], { type: "text/html;charset=utf-8" });
}
