import { esc } from "./ui.js";
export function recordChanges(book, change, reason, replacing) {
  const log = book.log || [];
  const at = Date.now();
  if (reason === "closing" || replacing)
    return [{ at, label: replacing ? "恢复或导入" : "保存日结" }, ...log].slice(
      0,
      2000,
    );
  const old = new Map(book.records.map((r) => [r.id, r]));
  const changes = [];
  for (const r of change.records) {
    const before = old.get(r.id);
    old.delete(r.id);
    if (before === r) continue;
    const label = !before
      ? "新增"
      : r.deleted
        ? "移入回收站"
        : before.deleted
          ? "恢复"
          : "编辑";
    const fields = ({
      item,
      fen,
      method,
      date,
      time,
      type,
      note,
      split,
      deleted,
      party,
      fieldName,
      fieldValue,
      reference,
      dueDate,
    }) => ({
      item,
      fen,
      method,
      date,
      time,
      type,
      note,
      split,
      deleted,
      party,
      fieldName,
      fieldValue,
      reference,
      dueDate,
    });
    changes.push({
      label,
      item: r.item,
      at,
      id: r.id,
      before: before && fields(before),
      after: fields(r),
      reason: change.reason16 || "",
    });
  }
  for (const r of old.values())
    changes.push({ label: "清理记录", at, reason: change.reason16 || "" });
  return [...changes, ...log].slice(0, 2000);
}
export function logView(log = []) {
  return (
    log
      .map(
        (e) =>
          "<p>" +
          esc(new Date(e.at).toLocaleString()) +
          "<br><b>" +
          esc(e.label) +
          "</b> " +
          esc(e.item || "") +
          (e.reason ? "<br>更正原因 · " + esc(e.reason) : "") +
          "</p>",
      )
      .join("") || "<p>从 14.0 开始记录操作。</p>"
  );
}

// Only fields present in the historical schema can be recovered. A payment
// and its split lines must change together to keep the sum consistent.
export function fieldChoices(row, log, money) {
  const groups = [
    ["payment", "金额与渠道", ["fen", "method", "split"]],
    ["date", "日期与时间", ["date", "time"]],
    ["item", "事项", ["item"]],
    ["note", "备注", ["note"]],
    ["party", "业务对象", ["party"]],
    ["reference", "编号", ["reference"]],
    ["dueDate", "跟进日期", ["dueDate"]],
    ["custom", "自定义字段", ["fieldName", "fieldValue"]],
  ];
  const describe = (entry, keys) =>
    keys
      .map((key) => {
        if (key === "fen") return money(entry.fen);
        if (key === "split")
          return entry.split
            ?.map((x) => x.method + " " + money(x.fen))
            .join(" + ");
        return entry[key];
      })
      .filter(Boolean)
      .join(" · ") || "空";
  const options = [];
  for (const [name, title, keys] of groups) {
    if (
      !keys.some(
        (key) =>
          Object.hasOwn(log.before, key) || Object.hasOwn(log.after || {}, key),
      )
    )
      continue;
    if (
      !keys.some(
        (key) =>
          JSON.stringify(row[key] ?? "") !==
          JSON.stringify(log.before[key] ?? ""),
      )
    )
      continue;
    if (
      name === "payment" &&
      (!Array.isArray(log.before.split) || log.before.type !== row.type)
    )
      continue;
    options.push({
      name,
      title,
      keys,
      html:
        '<label><input type="checkbox" name="' +
        name +
        '">' +
        title +
        " · 当前 " +
        esc(describe(row, keys)) +
        "<br>恢复为 " +
        esc(describe(log.before, keys)) +
        "</label>",
    });
  }
  return options;
}
export function gestures(main, action) {
  let timer,
    start,
    suppress = false;
  const cancel = () => {
    clearTimeout(timer);
    start = null;
  };
  main.addEventListener("pointerdown", (e) => {
    cancel();
    suppress = false;
    const row = e.target.closest('[data-a^="row:"]');
    start = { x: e.clientX, y: e.clientY, id: row?.dataset.a.slice(4) };
    if (e.target.closest(".kitty"))
      timer = setTimeout(() => {
        suppress = true;
        action("world:room");
      }, 600);
  });
  main.addEventListener("pointermove", (e) => {
    if (!start) return;
    if (Math.abs(e.clientY - start.y) > 25) cancel();
    else if (Math.abs(e.clientX - start.x) > 10) clearTimeout(timer);
  });
  main.addEventListener("pointercancel", cancel);
  main.addEventListener("pointerup", (e) => {
    if (start?.id && start.x - e.clientX > 62) {
      suppress = true;
      action("swipe:" + start.id);
    }
    cancel();
  });
  main.addEventListener(
    "click",
    (e) => {
      if (suppress && e.detail) {
        e.stopImmediatePropagation();
        suppress = false;
      }
    },
    true,
  );
}
