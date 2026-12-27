import { btn, esc, field, today } from "./ui.js";
import { dates } from "./companion.js";
import { receipt } from "./receipt.js";
import { check } from "./ledger.js";
const names = {
  quick: "收支与日结",
  launch: "一句话和拍票",
  tasks14: "工作台",
  quick13: "常用项目",
  backup13: "备份提醒",
  paper: "每日流水",
};
const key = (p) => (p.workMode ? "work" : "home");
const order = (p) => p.layouts[key(p)] || Object.keys(names);
export function arrange(main, p) {
  const container = main.firstElementChild;
  const nodes = new Map(
    Object.keys(names).map((name) => [name, main.querySelector("." + name)]),
  );
  for (const el of nodes.values()) el?.remove();
  for (const name of order(p))
    if (nodes.get(name)) container.append(nodes.get(name));
}
export function layout(p, formPage, preferences) {
  const visible = [...order(p)];
  const all = [
    ...visible,
    ...Object.keys(names).filter((k) => !visible.includes(k)),
  ];
  function draw() {
    formPage(
      (p.workMode ? "工作" : "生活") + "首页布局",
      "<p>点箭头排序，取消勾选即可隐藏。余额卡固定在顶部，点标题切换日、月。宽屏的流水单独显示在右侧。</p>" +
        all
          .map(
            (k, i) =>
              '<div class="move15"><label><input type="checkbox" name="' +
              k +
              '" ' +
              (visible.includes(k) ? "checked" : "") +
              ">" +
              names[k] +
              "</label>" +
              [
                [-1, "↑", "上移"],
                [1, "↓", "下移"],
              ]
                .map(
                  ([n, s, label]) =>
                    '<button type="button" aria-label="' +
                    label +
                    names[k] +
                    '" data-move="' +
                    n +
                    '" ' +
                    (!all[i + n] ? "disabled" : "") +
                    ">" +
                    s +
                    "</button>",
                )
                .join("") +
              "</div>",
          )
          .join(""),
      "保存布局",
      (v) =>
        preferences({
          layouts: { ...p.layouts, [key(p)]: all.filter((k) => v[k]) },
        }),
    );
    const form = document.querySelector("#sheet");
    form.querySelectorAll(".move15").forEach((row, i) =>
      row.querySelectorAll("button").forEach(
        (b) =>
          (b.onclick = () => {
            const v = new FormData(form);
            visible.splice(0, visible.length, ...all.filter((k) => v.has(k)));
            const j = i + Number(b.dataset.move);
            [all[i], all[j]] = [all[j], all[i]];
            draw();
          }),
      ),
    );
  }
  draw();
}
const pet =
  '<svg viewBox="0 0 180 140" class="pet15" aria-hidden="true"><ellipse cx="91" cy="126" rx="61" ry="7" fill="#77412a22"/><g stroke="#683f3a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="#fff5df"><path class="tail15" d="M112 111Q147 105 143 78Q138 58 154 65C179 109 136 128 108 121Z" fill="#efac76"/><path d="M60 69Q32 119 64 124H113Q140 117 115 70Z"/><path d="M55 122q13-24 24 0m16 0q13-24 24 0"/><path fill="var(--pink)" d="M54 77Q86 104 120 77L112 93L85 111L61 93Z"/><circle cx="86" cy="96" r="5" fill="#ffd368"/><g class="head15"><path d="M38 45L40 12Q42 5 67 26Q87 21 104 26Q125 5 129 13L133 48C157 105 14 106 38 45Z"/><path fill="#f3ae7c" stroke="none" d="M43 41L44 15L64 30L57 51ZM125 40L125 15L106 30L113 51Z"/><g class="eyes15" fill="#623b36"><ellipse cx="64" cy="57" rx="3" ry="4"/><ellipse cx="106" cy="57" rx="3" ry="4"/></g><path fill="none" d="M78 67q4 5 7-1q4 6 8 1m-9-5h3"/><path stroke="#f5ada4" stroke-width="6" d="M50 67h7m57 0h7"/></g></g></svg>';
export function together(p, formPage, preferences) {
  formPage(
    "我们的小日子",
    '<div class="scene15">' +
      pet +
      "<h3>" +
      esc(p.petName) +
      " · " +
      (dates(p, today()).join(" · ") || "今天也在一起") +
      "</h3></div>" +
      btn("special", "纪念日与信件", "text") +
      btn("world:gifts", "礼物抽屉", "text") +
      btn("looks", "换装", "text") +
      field("小猫的名字", "pet", p.petName, "text", 'required maxlength="12"') +
      "<h3>想一起做的事</h3>" +
      p.wishes
        .map(
          (w, i) =>
            '<label class="wish15"><input type="checkbox" name="done' +
            i +
            '" ' +
            (w.done ? "checked" : "") +
            ">" +
            esc(w.text) +
            "</label>" +
            btnRemove(i, "移除愿望"),
        )
        .join("") +
      field("新愿望", "wish", "", "text", 'maxlength="100"') +
      '<h3>我们的照片墙</h3><div class="album15">' +
      p.album
        .map(
          (src, i) =>
            '<div><img loading="lazy" alt="纪念照 ' +
            (i + 1) +
            '" src="' +
            esc(src) +
            '">' +
            btnRemove("photo" + i, "移除照片") +
            "</div>",
        )
        .join("") +
      '</div><label>添加合照 · 最多 24 张<input name="photos" type="file" multiple accept="image/*"></label>',
    "保存小日子",
    async (v, f) => {
      const wishes = p.wishes
        .map((w, i) => ({ ...w, done: !!v["done" + i] }))
        .filter((_, i) => !v["remove" + i]);
      if (v.wish.trim()) wishes.push({ text: v.wish.trim(), done: false });
      const album = p.album.filter((_, i) => !v["removephoto" + i]);
      check(
        album.length + f.elements.photos.files.length <= 24,
        "最多 24 张合照",
      );
      for (const file of f.elements.photos.files)
        album.push(await receipt(file));
      if (f.isConnected)
        await preferences({ petName: v.pet.trim() || "小猫", wishes, album });
    },
  );
}
function btnRemove(id, text) {
  return (
    '<label class="wish15"><input type="checkbox" name="remove' +
    id +
    '">' +
    text +
    "</label>"
  );
}
