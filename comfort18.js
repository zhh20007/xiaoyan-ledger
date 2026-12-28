// This module is imported by the backup validator, including in Node.
const choices = {
  sky: ["跟随换装", "傍晚"],
  night: ["沿用主题", "暖色夜间", "每天 20:00 至次日 06:00"],
  size: ["沿用原设置", "舒适", "加大", "特大"],
};
const icons = ["收入", "支出", "暂收", "日结"];
const defaults = {
  sky: 0,
  night: 0,
  amount: 0,
  text: 0,
  button: 0,
  auto: false,
  start: "09:00",
  end: "18:00",
  until: 0,
  order: "0123",
};
const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
export function checkedComfort(c) {
  if (
    c &&
    typeof c === "object" &&
    !Array.isArray(c) &&
    Object.keys(c).every((k) => Object.hasOwn(defaults, k)) &&
    ["sky", "night", "amount", "text", "button"].every(
      (k) =>
        Number.isInteger(c[k]) &&
        c[k] >= 0 &&
        c[k] < (choices[k] || choices.size).length,
    ) &&
    typeof c.auto === "boolean" &&
    [c.start, c.end].every((t) => typeof t === "string" && time.test(t)) &&
    c.start !== c.end &&
    Number.isSafeInteger(c.until) &&
    c.until >= 0 &&
    c.until <= 8640000000000000 &&
    typeof c.order === "string" &&
    [...c.order].sort().join("") === "0123"
  )
    return { ...c };
  throw Error("外观与时段设置有误");
}
const pad = (n) => String(n).padStart(2, "0");
const clock = (d) => pad(d.getHours()) + ":" + pad(d.getMinutes());
export function effectiveMode(p, now = new Date()) {
  const c = p.comfort;
  if (!c?.auto || now.getTime() < c.until) return p.workMode;
  const t = clock(now);
  return c.start < c.end
    ? t >= c.start && t < c.end
    : t >= c.start || t < c.end;
}
export function manualMode(p, now = new Date()) {
  const patch = { workMode: !effectiveMode(p, now) };
  if (p.comfort?.auto) {
    const c = p.comfort;
    const next = [c.start, c.end].map((t) => {
      const d = new Date(now);
      const [h, m] = t.split(":").map(Number);
      d.setHours(h, m, 0, 0);
      if (d <= now) d.setDate(d.getDate() + 1);
      return d.getTime();
    });
    patch.comfort = { ...c, until: Math.min(...next) };
  }
  return patch;
}
function select(name, title, options, index) {
  return (
    "<label>" +
    title +
    '<select name="' +
    name +
    '">' +
    options
      .map(
        (value, i) =>
          '<option value="' +
          i +
          '"' +
          (index === i ? " selected" : "") +
          ">" +
          value +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
const toggle = (name, label, on) =>
  '<label class="toggle18"><input type="checkbox" name="' +
  name +
  '"' +
  (on ? " checked" : "") +
  ">" +
  label +
  "</label>";
const weather = ["auto", "sun", "rain", "snow"];
export function comfortPage(p, formPage, preferences) {
  const c = p.comfort || defaults;
  const hand = p.ops?.find((x) => x.kind === "设置");
  const override = c.auto && c.until > Date.now();
  formPage(
    "外观与使用习惯",
    '<div class="comfort18"><h3>窗边的风景</h3>' +
      select(
        "sky",
        "生活模式天气",
        ["跟随主题", "晴天", "雨天", "雪天", "傍晚"],
        c.sky ? 4 : weather.indexOf(p.weather),
      ) +
      select("night", "夜间配色", choices.night, c.night) +
      (p.workMode
        ? "<p>工作模式下暂时收起猫咪和天气。</p>"
        : toggle("dynamic", "让小猫随时间换姿态", p.pose < 0) +
          "<p>早起伸懒腰、午间吃饭、夜里道晚安。节日和对平时有特别动作。</p>") +
      toggle("quiet", "关闭动画与记账震动", p.quiet) +
      "<h3>字号</h3><p>沿用原设置会跟随「我的」里的大字号开关。长金额会自动适配。</p>" +
      select("amount", "金额", choices.size, c.amount) +
      select("text", "正文", choices.size, c.text) +
      select("button", "按钮", choices.size, c.button) +
      "<h3>单手与快捷记账</h3>" +
      select("hand", "常用手", ["右手", "左手"], +(hand?.name === "左手")) +
      "<p>计算键和保存键靠近常用手。下方调整四个快捷入口，其他模块在「我的 → 首页布局」排序。</p>" +
      '<div id="order18">' +
      [...c.order]
        .map(
          (i) =>
            '<div data-index="' +
            i +
            '"><span>' +
            icons[i] +
            '</span><button type="button" aria-label="上移' +
            icons[i] +
            '">↑</button><button type="button" aria-label="下移' +
            icons[i] +
            '">↓</button></div>',
        )
        .join("") +
      "</div>" +
      "<h3>按时切换</h3>" +
      toggle("auto", "每天按时进入和退出工作模式", c.auto) +
      '<div class="times18"><label>上班<input required type="time" name="start" value="' +
      c.start +
      '"></label><label>下班<input required type="time" name="end" value="' +
      c.end +
      '"></label></div>' +
      "<p>支持跨夜。下班后会显示生活模式的私人入口，账套保持不变。在「我的」手动切换可维持到下个上下班时间。编辑时延后切换。</p>" +
      (override
        ? toggle(
            "resume",
            "立即恢复自动切换（当前手动至 " + clock(new Date(c.until)) + "）",
            false,
          )
        : "") +
      "</div>",
    "保存使用习惯",
    (v) => {
      if (v.start === v.end) throw Error("上下班时间不能相同");
      const comfort = checkedComfort({
        sky: +(+v.sky === 4),
        night: +v.night,
        amount: +v.amount,
        text: +v.text,
        button: +v.button,
        order: [...order.children].map((x) => x.dataset.index).join(""),
        auto: !!v.auto,
        start: v.start,
        end: v.end,
        until:
          override &&
          v.auto &&
          !v.resume &&
          c.start === v.start &&
          c.end === v.end
            ? c.until
            : 0,
      });
      const patch = {
        comfort,
        quiet: !!v.quiet,
        weather: weather[v.sky] || "sun",
      };
      if (!p.workMode) patch.pose = v.dynamic ? -1 : p.pose < 0 ? 9 : p.pose;
      const name = +v.hand ? "左手" : "右手";
      if ((hand?.name || "右手") !== name) {
        const date = new Date();
        const setting = hand || {
          kind: "设置",
          fen: 0,
          id: crypto.randomUUID(),
          date: [
            date.getFullYear(),
            pad(date.getMonth() + 1),
            pad(date.getDate()),
          ].join("-"),
        };
        patch.ops = [
          { ...setting, name },
          ...(p.ops || []).filter((x) => x.kind !== "设置"),
        ];
      }
      return preferences(patch);
    },
  );
  const order = document.querySelector("#order18");
  function arrows() {
    for (const row of order.children) {
      const [up, down] = row.querySelectorAll("button");
      up.disabled = !row.previousElementSibling;
      down.disabled = !row.nextElementSibling;
      up.onclick = () => {
        row.previousElementSibling.before(row);
        arrows();
        (up.disabled ? down : up).focus();
      };
      down.onclick = () => {
        row.nextElementSibling.after(row);
        arrows();
        (down.disabled ? up : down).focus();
      };
    }
  }
  arrows();
}
let current, last;
const stamp = (p, d) =>
  [d.toDateString(), d.getHours(), effectiveMode(p, d)].join("/");
export function watchComfort(refresh) {
  function check() {
    if (
      !current ||
      document.hidden ||
      document.activeElement?.matches("input,textarea,select,[contenteditable]")
    )
      return;
    if (stamp(current, new Date()) !== last) refresh();
  }
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", check);
  window.addEventListener("focus", check);
  setInterval(check, 15000);
}
export function applyComfort(p) {
  current = { comfort: p.comfort, workMode: p.workMode };
  const now = new Date(),
    h = now.getHours();
  last = stamp(current, now);
  const c = p.comfort || defaults,
    body = document.body;
  body.dataset.sky18 =
    p.workMode || p.hideCat ? "" : c.sky ? "dusk" : body.dataset.weather;
  body.dataset.cat18 = h < 6 || h >= 21 ? "sleep" : h < 11 ? "stretch" : "play";
  body.classList.toggle(
    "warm18",
    c.night === 1 || (c.night === 2 && (h >= 20 || h < 6)),
  );
  for (const k of ["amount", "text", "button"]) body.dataset[k + "18"] = c[k];
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(
    body,
  )
    .getPropertyValue("--paper")
    .trim();
  const quick = document.querySelector("main.home .quick");
  if (quick && quick.children.length === 4) {
    const buttons = [...quick.children];
    for (const i of c.order) quick.append(buttons[i]);
  }
  const sum = document.querySelector(".balance strong");
  if (sum && c.amount) {
    const len = sum.textContent.length - 1;
    const size = [11, 12, 13, 14][c.amount];
    sum.style.fontSize =
      "clamp(17px," +
      Math.min(size, 78 / Math.max(1, len)) +
      "cqw," +
      size * 4.5 +
      "px)";
  }
}
export function savedComfort(p) {
  if (p.quiet || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.querySelector(".balance strong");
  el?.animate(
    [
      { transform: "translateY(8px)", opacity: 0.35 },
      { transform: "translateY(-2px)", opacity: 1, offset: 0.65 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    { duration: 460, easing: "ease-out" },
  );
}
