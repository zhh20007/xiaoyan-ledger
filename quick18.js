import { line, field, today } from "./ui.js";
import { check } from "./ledger.js";
export const shortcuts = {
  income: "new:income",
  expense: "new:expense",
  receipt: "smart",
  busy: "hub:busy",
  end: "hub:end",
  check: "health",
};
export function quickPage(modal) {
  modal(
    "随手记",
    line("new:income", "plus", "记收入") +
      line("new:expense", "plus", "记支出") +
      line("smart", "receipt-text", "选截图或拍票") +
      line("hub:busy", "sparkles", "忙碌收款") +
      line("hub:end", "clock-3", "收工核对") +
      line(
        "remind18",
        "clock-3",
        "添加每日收工提醒",
        "生成日历文件，提醒里不含账目",
      ) +
      line("health", "shield-check", "检查备份") +
      "<p>继续从原来的桌面图标进入。网页不会在后台自动读相册、发送通知或同步账本。</p>",
  );
}
export function calendar(time) {
  check(/^([01]\d|2[0-3]):[0-5]\d$/.test(time), "请选择提醒时间");
  const start =
    today().replaceAll("-", "") + "T" + time.replace(":", "") + "00";
  const utc = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//XY//Ledger 18//ZH",
    "BEGIN:VEVENT",
    "UID:close-" + time.replace(":", "") + "@xy.local",
    "DTSTAMP:" + utc,
    "DTSTART:" + start,
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:收工啦，核对一下今天的小账本",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:收工提醒",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
export function reminder(formPage, download) {
  formPage(
    "每日收工提醒",
    field("本地时间", "time", "18:00", "time", "required") +
      "<p>下载后用支持导入的日历打开并确认添加。提醒由日历管理，重复导入可能重复提醒。</p>",
    "生成日历文件",
    ({ time }) =>
      download(
        new Blob([calendar(time)], { type: "text/calendar;charset=utf-8" }),
        "收工提醒.ics",
      ),
  );
}
