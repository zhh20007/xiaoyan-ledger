import { balanced } from "./work.js";
export const themes = [
  "奶油蜜桃",
  "草莓牛奶",
  "薄荷奶绿",
  "香芋奶昔",
  "海盐汽水",
  "午夜星河",
];
export const names = [
  "伸个懒腰",
  "草莓帽",
  "午餐时间",
  "追蝴蝶",
  "小水手",
  "晚安星星",
  "撒花啦",
  "小邮差",
  "生日快乐",
  "记账搭子",
];
export const cat = (n, c = "") =>
  '<span role="img" aria-label="' +
  names[n] +
  '" class="cat ' +
  c +
  '" style="' +
  (n === 9
    ? "background-image:url(./momo.webp);background-size:contain"
    : "background-position:" +
      (n % 3) * 50 +
      "% " +
      Math.floor(n / 3) * 50 +
      "%") +
  '"></span>';
export function occasion(p, s) {
  const md = s.slice(5);
  if (p.birthday?.endsWith(md)) return "小妍生日快乐";
  if (p.anniversary?.endsWith(md)) return "纪念日快乐";
  return (
    {
      "01-01": "新年快乐",
      "02-14": "情人节快乐",
      "05-20": "今天也喜欢你",
      "06-01": "童心万岁",
      "12-24": "平安夜快乐",
      "12-25": "圣诞快乐",
    }[md] || ""
  );
}
export function greeting(hour) {
  return hour < 5
    ? "夜深啦，小妍"
    : hour < 11
      ? "早安，小妍"
      : hour < 14
        ? "中午好，小妍"
        : hour < 18
          ? "下午好，小妍"
          : "晚上好，小妍";
}
export function mood(p, s, h) {
  if (p.pose >= 0) return p.pose;
  const o = occasion(p, s);
  if (o)
    return o.includes("生日")
      ? 8
      : o.includes("节") || o.includes("纪念")
        ? 7
        : 6;
  if (h < 6 || h >= 21) return 5;
  if (h < 9) return 0;
  if (h >= 11 && h < 14) return 2;
  if (h >= 14 && h < 17) return 5;
  if (p.weather === "rain") return 7;
  if (h >= 19) return 9;
  return p.theme || 9;
}
export function dates(p, s) {
  const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const left = (d) => {
    let y = +s.slice(0, 4),
      next = y + d.slice(4);
    if (next < s) next = y + 1 + d.slice(4);
    return days(s, next);
  };
  let lines = [];
  if (p.anniversary) {
    const n = days(p.anniversary, s);
    if (n >= 0) lines.push("在一起的第 " + (n + 1) + " 天");
    lines.push(
      "纪念日" +
        (left(p.anniversary)
          ? "还有 " + left(p.anniversary) + " 天"
          : "就是今天"),
    );
  }
  if (p.birthday)
    lines.push(
      "生日" +
        (left(p.birthday) ? "还有 " + left(p.birthday) + " 天" : "就是今天"),
    );
  return lines;
}
const first = [
  "今天有没有好好吃饭呀？",
  "你认真低头的样子，真的很可爱。",
  "猫咪说它想你了。好吧，其实是我。",
  "要是今天有点难，就先把肩膀放松。",
  "我把一个小小的拥抱藏在这里。",
  "忙完这一笔，喝口水吧。",
  "想和你一起慢慢走过好多条街。",
  "如果今天有好事，记得分我一点快乐。",
  "我最喜欢听你讲那些细碎的小事。",
  "今天也辛苦啦，小妍。",
  "给你留了一个靠窗的位置。",
  "很高兴，你又翻到了这一页。",
];
const last = [
  "今晚的月亮归你，我也归你。",
  "等见面了，再补一个真的抱抱。",
  "愿你明早醒来，有一整天的好心情。",
  "在我这里，做你自己就够啦。",
  "我会一直给你留着最后一口甜的。",
  "不管今天剩下多少事，我都站在你这边。",
];
export function note(p, s, i) {
  const letters = p.notes
    .filter(
      (n) =>
        (!n.date || n.date <= s) &&
        (!n.when ||
          (n.when === "holiday" && occasion(p, s)) ||
          (n.when === "close" && balanced(p.closes?.[s]))),
    )
    .reverse();
  if (i < letters.length) return letters[i].text;
  const day = Math.floor(Date.parse(s) / 86400000) + i - letters.length;
  return first[day % 12] + "\n" + last[Math.floor(day / 12) % 6];
}
export function decorate(p, s) {
  const body = document.body;
  const season = Math.floor((Number(s.slice(5, 7)) % 12) / 3);
  body.dataset.season = p.seasons
    ? ["winter", "spring", "summer", "autumn"][season]
    : "";
  body.dataset.theme = p.seasons ? [5, 1, 4, 0][season] : p.theme;
  body.classList.toggle("still", p.quiet);
  body.dataset.weather =
    p.weather === "auto"
      ? ["sun", "sun", "rain", "snow", "rain", "snow"][body.dataset.theme]
      : p.weather;
  body.classList.toggle("holiday", !!occasion(p, s) && !p.hideCat);
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(
    body,
  )
    .getPropertyValue("--paper")
    .trim();
}
export function celebrate(p) {
  if (
    p.quiet ||
    p.hideCat ||
    p.workMode ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const el = document.createElement("div");
  el.className = "yay";
  el.innerHTML =
    cat(6) +
    Array.from(
      { length: 12 },
      (_, i) => '<i style="--a:' + i * 30 + 'deg"></i>',
    ).join("");
  document.body.append(el);
  setTimeout(() => el.remove(), 1300);
}
