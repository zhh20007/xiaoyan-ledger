import { check, checkedMonths, kinds, validate } from "./ledger.js";
import { btn, esc, field, line, today } from "./ui.js";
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
function changedFields(a, b) {
  if (!a || !b) return "";
  const fields = [
    ["金额", "fen"],
    ["方向", "type"],
    ["日期", "date"],
    ["时间", "time"],
    ["事项", "item"],
    ["方式", "method", "split"],
    ["备注", "note"],
    ["交易编号", "reference"],
    ["对象", "party"],
    ["附件", "photo", "morePhotos"],
    ["关联", "parent", "refundOf", "obligation", "group", "cycle"],
    ["到期日", "dueDate"],
    ["自定义字段", "fieldName", "fieldValue"],
    ["回收站状态", "deleted"],
  ];
  const names = fields
    .filter(([, ...keys]) =>
      keys.some(
        (k) => a[k] !== b[k] && JSON.stringify(a[k]) !== JSON.stringify(b[k]),
      ),
    )
    .map(([label]) => label);
  return " · 差异：" + (names.join("、") || "修改时间或其他信息");
}
export function renderDifferences(delta, describe) {
  const panel = document.querySelector("#restoreDiff"),
    prev = document.querySelector("#diffPrev"),
    next = document.querySelector("#diffNext");
  function show(offset) {
    const page = delta.slice(offset, offset + 50);
    panel.innerHTML =
      (delta.length
        ? "<p>第 " +
          (offset + 1) +
          " 至 " +
          (offset + page.length) +
          " 项，共 " +
          delta.length +
          " 项</p>"
        : "") +
      page
        .map(
          ([kind, a, b]) =>
            "<p>" +
            kind +
            " · " +
            esc(describe(a)) +
            " → " +
            esc(describe(b)) +
            changedFields(a, b) +
            "</p>",
        )
        .join("");
    prev.hidden = offset === 0;
    next.hidden = offset + page.length >= delta.length;
    prev.onclick = () => turn(offset - 50);
    next.onclick = () => turn(offset + 50);
  }
  function turn(offset) {
    show(offset);
    panel.tabIndex = -1;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start" });
  }
  show(0);
}
// Only standalone, unambiguous rows may be appended in bulk. Related
// records stay together for the existing selective restore workflow.
export function mergePlan(local, incoming, delta) {
  const signature = (r) =>
    JSON.stringify([r.date, r.type, r.fen, r.method, r.item]);
  const existing = new Set();
  for (const r of local) if (!r.deleted) existing.add(signature(r));
  const counts = new Map(),
    sources = new Set();
  for (const r of incoming) {
    if (r.deleted) continue;
    const key = signature(r);
    counts.set(key, (counts.get(key) || 0) + 1);
    if (r.parent) sources.add(r.parent);
    if (r.refundOf) sources.add(r.refundOf);
  }
  const ready = [],
    repeats = [],
    related = [];
  let conflicts = 0;
  for (const [, old, r] of delta) {
    if (!r) continue;
    if (old) {
      conflicts++;
      continue;
    }
    if (r.deleted) continue;
    const key = signature(r);
    if (existing.has(key) || counts.get(key) > 1) repeats.push(r);
    else if (
      sources.has(r.id) ||
      r.parent ||
      r.refundOf ||
      r.obligation ||
      r.group ||
      r.cycle ||
      r.plan
    )
      related.push(r);
    else ready.push(r);
  }
  return { ready, repeats, related, conflicts };
}

export function reviewMerge(plan, modal, money) {
  const { ready, repeats, related, conflicts } = plan;
  modal(
    "核对补入范围",
    '<section id="mergeReview"><p>可补入 ' +
      ready.length +
      " 笔 · 疑似重复 " +
      repeats.length +
      " 笔 · 关联待核 " +
      related.length +
      " 笔 · 同编号差异 " +
      conflicts +
      " 笔</p><p>仅补入下方标明“可补入”的新流水和票据。保留本机原账、回收站和设置。请先备份。</p>" +
      "<p>与本机或文件内其他流水同日、同方向、同额、同渠道、同事项的，整组留待核对。关联流水也请单独勾选恢复。</p>" +
      '<div id="mergeRows"></div><button type="button" id="mergePrev" class="text">上一页</button><button type="button" id="mergeNext" class="text">下一页</button></section>' +
      '<button id="confirmMerge" class="primary" type="button" ' +
      (ready.length ? "" : "disabled") +
      ">仅补入 " +
      ready.length +
      " 笔</button>" +
      btn("pick18:0", "改为手动选择恢复", "secondary") +
      btn("close", "取消", "secondary"),
  );
  const target = document.querySelector("#mergeRows"),
    prev = document.querySelector("#mergePrev"),
    next = document.querySelector("#mergeNext");
  const length = ready.length + repeats.length + related.length;
  function show(start) {
    let html =
      length > 25
        ? "<p>第 " +
          (start / 25 + 1) +
          " / " +
          Math.ceil(length / 25) +
          " 页</p>"
        : "";
    for (let i = start; i < Math.min(start + 25, length); i++) {
      const j = i - ready.length;
      const [label, r] =
        j < 0
          ? ["可补入", ready[i]]
          : j < repeats.length
            ? ["疑似重复", repeats[j]]
            : ["关联待核", related[j - repeats.length]];
      html +=
        "<p><b>" +
        label +
        "</b> · " +
        esc(
          [r.date, r.time, kinds[r.type], r.item, r.method, money(r.fen)].join(
            " · ",
          ),
        ) +
        "</p>";
    }
    target.innerHTML = html;
    prev.hidden = start === 0;
    next.hidden = start + 25 >= length;
    prev.onclick = () => show(start - 25);
    next.onclick = () => show(start + 25);
    target.closest("dialog").scrollTop = 0;
  }
  show(0);
}
export function pickRows(
  { book, profile, delta, modal, money, save, finish, restoreIds },
  offset = 0,
) {
  check(
    Number.isInteger(offset) &&
      offset >= 0 &&
      offset % 25 === 0 &&
      offset < delta.length,
    "请重新选择快照",
  );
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
      " 笔可选，翻页保留勾选。关闭后清空选择。</p><p id='pickedCount' role='status'></p>" +
      '<form id="restore18">' +
      part
        .map(
          ([, a, b], i) =>
            '<label><input type="checkbox" name="pick" value="' +
            i +
            '"' +
            (restoreIds.has(b.id) ? " checked" : "") +
            ">当前 · " +
            describe(a) +
            "<br>恢复为 · " +
            describe(b) +
            changedFields(a, b) +
            "</label>",
        )
        .join("") +
      (offset ? btn("pick18:" + (offset - 25), "上一页", "secondary") : "") +
      (offset + 25 < delta.length
        ? btn("pick18:" + (offset + 25), "下一页", "secondary")
        : "") +
      '<button type="button" class="text" id="clearRestore">清空所有页勾选</button><button class="primary">恢复所有页选中项</button></form>',
  );
  const form = document.querySelector("#restore18");
  const inputs = [...form.querySelectorAll("input[name=pick]")];
  function update() {
    document.querySelector("#pickedCount").textContent =
      "第 " +
      (offset / 25 + 1) +
      " / " +
      Math.ceil(delta.length / 25) +
      " 页 · 全部已选 " +
      restoreIds.size +
      " 笔";
  }
  for (const input of inputs)
    input.onchange = () => {
      const id = part[+input.value][2].id;
      if (input.checked) restoreIds.add(id);
      else restoreIds.delete(id);
      update();
    };
  document.querySelector("#clearRestore").onclick = () => {
    restoreIds.clear();
    for (const input of inputs) input.checked = false;
    update();
  };
  update();
  return async () => {
    const selected = new Map();
    for (const [, , r] of delta)
      if (restoreIds.has(r.id)) selected.set(r.id, { ...r, stamp: Date.now() });
    const count = selected.size;
    check(count, "请先选择流水");
    check(count === restoreIds.size, "差异已经变化，请重新选择备份");
    const records = book.records.map((r) => {
      const next = selected.get(r.id);
      selected.delete(r.id);
      return next || r;
    });
    for (const row of selected.values()) records.push(row);
    validate(records);
    checkLinks(records, profile.ops || []);
    if (!confirm("确认恢复选中的 " + count + " 笔？受影响的日结需复核。"))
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
