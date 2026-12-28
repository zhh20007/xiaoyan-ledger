import { check, checkedMonths, validate } from "./ledger.js";
import { btn, esc, field, line, today } from "./ui.js";
import { compare } from "./work.js";
import { checkLinks } from "./business.js";

// Keep verified evidence independent of the user's download acknowledgement.
export function markChanges(book, change, replacing) {
  if (replacing)
    return {
      verified: null,
      proof18: null,
      dirty18: null,
      settings18: false,
      baseline: null,
      saved: null,
      baselinePhotos: null,
    };
  if (change.verified)
    return { proof18: Date.now(), dirty18: [], settings18: false };
  if (!book.proof18) return {};
  const patch = {};
  if (change.profile) patch.settings18 = true;
  if (change.records) {
    const prior = new Map(book.records.map((r) => [r.id, r]));
    const dirty = new Set(book.dirty18);
    for (const row of change.records) {
      if (prior.get(row.id) !== row) dirty.add(row.id);
      prior.delete(row.id);
    }
    for (const id of prior.keys()) dirty.add(id);
    patch.dirty18 = [...dirty];
  }
  return patch;
}
export function proofText(b) {
  return b.proof18
    ? "最近逐笔验证通过 " +
        new Date(b.proof18).toLocaleString("zh-CN") +
        " · 此后变动 " +
        b.dirty18.length +
        " 笔" +
        (b.settings18 ? "，设置或日结也有更新" : "")
    : b.verified
      ? "旧版曾于 " + esc(b.verified) + " 验证，请再选一次文件建立变更计数"
      : "尚未从文件比对确认 · 当前 " + b.records.length + " 笔待验证";
}

export function protectedMonths(book, p, change) {
  const locks = new Set(p.sealed18 || []);
  if (!locks.size) return [];
  const touched = new Set();
  const add = (d) => {
    const m = d?.slice(0, 7);
    if (locks.has(m)) touched.add(m);
  };
  if (change.records) {
    const prior = new Map(book.records.map((r) => [r.id, r]));
    for (const r of change.records) {
      const old = prior.get(r.id);
      if (old !== r && (!old || JSON.stringify(old) !== JSON.stringify(r))) {
        add(old?.date);
        add(r.date);
      }
      prior.delete(r.id);
    }
    prior.forEach((r) => add(r.date));
  }
  if (change.profile) {
    const next = change.profile;
    for (const m of locks) if (!next.sealed18?.includes(m)) touched.add(m);
    for (const d of new Set([
      ...Object.keys(p.closes),
      ...Object.keys(next.closes || {}),
    ]))
      if (JSON.stringify(p.closes[d]) !== JSON.stringify(next.closes?.[d]))
        add(d);
    const ops = new Map((p.ops || []).map((o) => [o.id, o]));
    for (const o of next.ops || []) {
      const old = ops.get(o.id);
      if (JSON.stringify(old) !== JSON.stringify(o)) {
        add(old?.date);
        add(o.date);
      }
      ops.delete(o.id);
    }
    ops.forEach((o) => add(o.date));
  }
  return [...touched].sort();
}
export function authorizeMonths(book, p, change) {
  const affected = protectedMonths(book, p, change);
  if (!affected.length) return;
  const title = affected.join("、") + " 已封账";
  check(
    confirm(title + "。此次操作会影响封账内容或解除封账。仍要继续吗？"),
    "已取消，原账未变",
  );
  const reason = prompt(
    "请填写更正原因，确认后写入本机操作历史（最多 120 字）",
  )?.trim();
  check(reason && reason.length <= 120, "需填写 1 到 120 字的原因，未修改账本");
  change.reason16 = reason;
  return { at: Date.now(), label: title + " · 更正", item: reason };
}
export function monthPage({ profile, book, formPage, save, finish }) {
  const locked = profile.sealed18 || [];
  formPage(
    "月度封账",
    "<p>保护该月流水、日结和往来。更正需再次确认并记录原因。全量备份保留封账月份，操作历史仅在本机。</p>" +
      field("选择月份", "month", today().slice(0, 7), "month", "required") +
      "<p>已封账 · " +
      (locked.join("、") || "暂无") +
      "</p>" +
      line("journal", "clock-3", "查看操作历史"),
    "封账或解除",
    async ({ month }) => {
      checkedMonths([month]);
      const remove = locked.includes(month);
      if (!remove) {
        const entries = book.records.filter(
          (r) => !r.deleted && r.date.startsWith(month),
        );
        const open = new Set(
          entries
            .filter(
              (r) => !profile.closes[r.date] || profile.closes[r.date].stale,
            )
            .map((r) => r.date),
        );
        if (
          !confirm(
            month +
              " 共 " +
              entries.length +
              " 笔，" +
              open.size +
              " 天未日结或需复核。封账不会代替日结，确认封账？",
          )
        )
          return;
      }
      const sealed18 = remove
        ? locked.filter((m) => m !== month)
        : [...locked, month];
      await save({
        profile: { ...profile, sealed18 },
        ...(!remove
          ? {
              log: [
                { at: Date.now(), label: "封账", item: month },
                ...(book.log || []),
              ].slice(0, 2000),
            }
          : {}),
      });
      finish(remove ? "已解除本月封账" : "本月已封账");
    },
  );
}
export function pickRows(
  { book, profile, preview, modal, money, save, finish },
  offset = 0,
) {
  check(preview, "请重新选择快照");
  const delta = compare(book.records, preview).filter(([, , b]) => b);
  const part = delta.slice(offset, offset + 25);
  const describe = (r) =>
    r
      ? esc(
          [
            r.deleted ? "回收站" : "",
            r.date,
            r.time,
            r.item,
            r.method,
            money(r.fen),
            r.note,
          ]
            .filter(Boolean)
            .join(" · "),
        )
      : "本机没有";
  modal(
    "选择要恢复的流水",
    "<p>只替换所选编号及其票据，其他流水和设置保留。关联不完整时会取消整次操作。共 " +
      delta.length +
      " 笔可选，每页单独保存。</p>" +
      '<form id="restore18">' +
      part
        .map(
          ([, a, b], i) =>
            '<label><input type="checkbox" name="pick" value="' +
            i +
            '">当前 · ' +
            describe(a) +
            "<br>恢复为 · " +
            describe(b) +
            "</label>",
        )
        .join("") +
      (offset ? btn("pick18:" + (offset - 25), "上一页", "secondary") : "") +
      (offset + 25 < delta.length
        ? btn("pick18:" + (offset + 25), "下一页", "secondary")
        : "") +
      '<button class="primary">恢复本页选中项</button></form>',
  );
  return async (form) => {
    const selected = new Map(
      new FormData(form).getAll("pick").map((i) => {
        const r = part[+i][2];
        return [r.id, { ...r, stamp: Date.now() }];
      }),
    );
    check(selected.size, "请先选择流水");
    const records = book.records.map((r) => {
      const next = selected.get(r.id);
      selected.delete(r.id);
      return next || r;
    });
    records.push(...selected.values());
    validate(records);
    checkLinks(records, profile.ops || []);
    if (
      !confirm(
        "确认恢复选中的 " +
          form.querySelectorAll(":checked").length +
          " 笔？受影响的日结需复核。",
      )
    )
      return;
    await save({ records });
    finish("已恢复所选流水，其他流水保留");
  };
}

export async function checkSpace() {
  const estimate = await navigator.storage?.estimate?.().catch(() => null);
  if (!estimate?.quota || !Number.isFinite(estimate.usage)) return "";
  const mb = (estimate.quota - estimate.usage) / 1048576;
  return mb < 50 || estimate.usage > estimate.quota * 0.9
    ? "可用空间约 " + Math.max(0, Math.floor(mb)) + " MB，建议先做外部备份。"
    : "";
}
