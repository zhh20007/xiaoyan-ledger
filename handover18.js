import { check, validDate } from "./ledger.js";

const groups = ["receive", "pay", "advance", "deposits", "dueDeposits"];
const validEnd = (value) =>
  typeof value === "string" &&
  validDate(value.slice(0, 10)) &&
  /^T([01]\d|2[0-3]):[0-5]\d$/.test(value.slice(10));
export function checkedHandover(text) {
  const value = JSON.parse(text);
  check(
    value && Object.keys(value).length === 6 && validEnd(value.at),
    "交班待办摘要无效",
  );
  for (const name of groups) {
    const part = value[name];
    check(
      part &&
        Object.keys(part).length === 2 &&
        [part.count, part.fen].every(
          (number) => Number.isSafeInteger(number) && number >= 0,
        ),
      "交班待办金额或笔数无效",
    );
  }
  return value;
}
export function handoverSummary(rows, operations, end) {
  check(validEnd(end), "交班结束时间无效");
  const present = rows.filter(
    (row) => !row.deleted && row.date + "T" + (row.time || "00:00") < end,
  );
  const result = { at: end };
  for (const name of groups) result[name] = { count: 0, fen: 0 };
  function add(name, fen) {
    result[name].count++;
    result[name].fen += fen;
    check(Number.isSafeInteger(result[name].fen), "待办合计金额超出范围");
  }
  const payments = new Map(),
    returns = new Map();
  for (const row of present) {
    if (row.obligation)
      payments.set(
        row.obligation,
        (payments.get(row.obligation) || 0) + row.fen,
      );
    if (row.type === "deposit" && row.parent)
      returns.set(row.parent, (returns.get(row.parent) || 0) + row.fen);
  }
  for (const operation of operations) {
    const name = { 应收: "receive", 应付: "pay", 垫付: "advance" }[
      operation.kind
    ];
    if (!name || operation.date > end.slice(0, 10)) continue;
    const remaining = operation.fen - (payments.get(operation.id) || 0);
    if (remaining > 0) add(name, remaining);
  }
  for (const row of present) {
    if (row.type !== "deposit" || row.fen <= 0) continue;
    const remaining = row.fen + (returns.get(row.id) || 0);
    if (remaining <= 0) continue;
    add("deposits", remaining);
    if (row.dueDate && row.dueDate <= end.slice(0, 10))
      add("dueDeposits", remaining);
  }
  return result;
}
export function handoverLines(summary, money) {
  return [
    "交班时待办 · 截至 " + summary.at,
    ...groups.map(
      (name, index) =>
        ["到期待收", "到期待付", "到期垫付待报销", "未退押金", "其中到期押金"][
          index
        ] +
        " " +
        summary[name].count +
        " 笔 · " +
        money(summary[name].fen),
    ),
  ];
}
