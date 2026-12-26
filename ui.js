import I from "./icons.js";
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
const amount = (n) => (Math.abs(n) / 100).toFixed(2);
function heading(title, more = "") {
  return "<header><h2>" + title + "</h2>" + more + "</header>";
}
const glyph = (i, c = "") => '<i class="' + c + '">' + I[i] + "</i>";
const tabs = (a, opts, val) =>
  '<div class="tabs">' +
  Object.entries(opts)
    .map(([k, v]) => btn(a + ":" + k, v, k === val ? "active" : ""))
    .join("") +
  "</div>";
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
const field = (label, n, value = "", type = "text", attr = "") =>
  "<label>" +
  esc(label) +
  '<input name="' +
  n +
  '" type="' +
  type +
  '" value="' +
  esc(value) +
  '" ' +
  attr +
  "></label>";

export {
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
};
