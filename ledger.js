import { validateBox } from "./love17-core.js";
import { checkedComfort } from "./comfort18.js";
import { checkLinks, verifyOps } from "./business.js";
export const kinds = { income: "收入", expense: "支出", deposit: "暂收" };
export function check(ok, msg = "备份内容不完整，请检查原文件") {
  if (!ok) throw Error(msg);
}
export function cents(s) {
  check(/^[+-]?\d{1,12}(\.\d{1,2})?$/.test(s), "请输入金额，最多两位小数");
  let [whole, f = ""] = String(s).replace(/^[+-]/, "").split(".");
  return (
    (String(s).startsWith("-") ? -1 : 1) *
    (Number(whole) * 100 + Number(f.padEnd(2, "0")))
  );
}
export function validDate(s) {
  if (typeof s !== "string") return false;
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().startsWith(s)
  );
}
export function totals(rows) {
  let t = { income: 0, expense: 0, deposit: 0 };
  for (const r of rows) {
    t[r.type] += r.fen;
    check(Number.isSafeInteger(t[r.type]), "合计超出范围");
  }
  t.net = t.income - t.expense;
  return t;
}
function string(s) {
  check(typeof s === "string" && s.trim().length > 0);
  return s;
}
const validatedPhoto = new WeakMap();
export function validate(rows) {
  check(Array.isArray(rows));
  const refunds = new Map();
  const ids = new Map(),
    used = new Map();
  let volume = 0;
  for (const r of rows) {
    check(!ids.has(string(r.id)), "存在重复记录编号");
    ids.set(r.id, r);
    check(
      Object.hasOwn(kinds, r.type) &&
        validDate(r.date) &&
        typeof r.time === "string" &&
        typeof r.note === "string" &&
        typeof r.parent === "string" &&
        typeof r.deleted === "boolean",
    );
    if (r.photo !== undefined && validatedPhoto.get(r) !== r.photo) {
      check(
        typeof r.photo === "string" &&
          r.photo.length <= 550000 &&
          /^data:image[/]jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(r.photo),
        "票据附件格式无效",
      );
      validatedPhoto.set(r, r.photo);
    }
    if (r.morePhotos !== undefined)
      check(
        r.photo &&
          Array.isArray(r.morePhotos) &&
          r.morePhotos.length >= 1 &&
          r.morePhotos.length <= 3 &&
          r.morePhotos.every(validPhoto),
        "附加票据格式无效",
      );
    string(r.item);
    string(r.method);
    check(
      Number.isSafeInteger(r.fen) &&
        r.fen !== 0 &&
        Math.abs(r.fen) < 1e14 &&
        (r.fen > 0 || r.type === "deposit"),
      "请核对金额和收支方向",
    );
    volume += Math.abs(r.fen);
    check(Number.isSafeInteger(volume), "累计金额超出安全范围");
    check(Array.isArray(r.split));
    if (r.split.length)
      check(
        r.split.every(
          (p) =>
            string(p.method) &&
            Number.isSafeInteger(p.fen) &&
            Math.sign(p.fen) === Math.sign(r.fen),
        ) && r.split.reduce((n, p) => n + p.fen, 0) === r.fen,
        "拆分金额与总额不一致",
      );
    if (r.print16 !== undefined)
      check(typeof r.print16 === "string" && /^[01]{256}$/.test(r.print16));
    for (const k of [
      "refundOf",
      "party",
      "dueDate",
      "reference",
      "group",
      "obligation",
      "cycle",
      "fieldName",
      "fieldValue",
    ])
      if (r[k] !== undefined)
        check(typeof r[k] === "string" && r[k].length <= 256, "业务字段无效");
    if (r.refundOf && !r.deleted) {
      check(r.type === "expense");
      refunds.set(r.refundOf, (refunds.get(r.refundOf) || 0) + r.fen);
    }
    if (r.parent) {
      check(r.fen < 0);
      if (!r.deleted) used.set(r.parent, (used.get(r.parent) || 0) - r.fen);
    }
  }
  for (const r of rows)
    if (r.parent && !r.deleted)
      check(ids.get(r.parent)?.date <= r.date, "退款日期不能早于收押金的日期");
  for (const [id, n] of refunds) {
    const original = ids.get(id);
    check(
      original &&
        !original.deleted &&
        original.type === "income" &&
        n <= original.fen,
      "退款超额或原收入不存在",
    );
  }
  for (const r of rows)
    if (r.refundOf && !r.deleted)
      check(ids.get(r.refundOf).date <= r.date, "退款不能早于原账");
  for (const [id, n] of used) {
    const p = ids.get(id);
    check(
      p && !p.deleted && p.type === "deposit" && p.fen >= n,
      "请核对押金和已退款金额，先处理关联退款",
    );
  }
  totals(rows.filter((r) => !r.deleted));
  return rows;
}
function old(r, deleted) {
  check(typeof r.id === "number" || typeof r.id === "string");
  return {
    id: "old-" + (deleted ? "trash" : "records") + "-" + r.id,
    date: r.date,
    time: r.time ?? "",
    item: r.item,
    type: r.type,
    method: r.method || "未标注",
    fen: cents(r.amount),
    note: r.note ?? "",
    parent: "",
    deleted,
    stamp: r.createdAt || 0,
    split: (r.splits ?? []).map((p) => ({
      method: p.method,
      fen: cents(p.amount),
    })),
  };
}
const utf = new TextEncoder();
const sizes = new WeakMap();
// Entries are replaced on edits. Count encoded bytes once per immutable row,
// including trash, to leave room for the encrypted envelope and base64.
export function ensureBackupFits(records, profile, volumes = false) {
  const gifts = profile?.gifts || [];
  let size =
    utf.encode(
      JSON.stringify(gifts.length ? { ...profile, gifts: [] } : profile),
    ).length +
    records.length +
    gifts.length +
    256;
  for (const gift of gifts) {
    if (!sizes.has(gift))
      sizes.set(gift, utf.encode(JSON.stringify(gift)).length);
    size += sizes.get(gift);
  }
  for (const r of records) {
    if (!sizes.has(r)) sizes.set(r, utf.encode(JSON.stringify(r)).length);
    size += sizes.get(r);
  }
  check(
    size < (volumes ? 128000000 : 39_300_000),
    volumes
      ? "已达分卷容量上限，请先备份，再整理附件"
      : "将超出 50 MB 备份上限。请先备份，再整理不需要的票据或礼物。",
  );
}
const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function encode(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
export async function derive(pass, salt, iterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    utf.encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
// Only new passwords have length limits. Existing files must accept the original password.
export function checkNewPassword(pass) {
  const length = Array.from(pass).length;
  check(length >= 4 && length <= 8, "新密码请输入 4 至 8 位");
}
export async function backup(
  records,
  pass,
  profile,
  scope = "full",
  house = null,
) {
  check(!house || scope === "full");
  checkNewPassword(pass);
  const sixteen =
    profile &&
    (profile.comfort ||
      profile.sealed18 ||
      profile.wallOpened?.length ||
      profile.shelf ||
      profile.ops?.length ||
      profile.memories?.length ||
      records.some(
        (r) =>
          r.fieldName ||
          r.fieldValue ||
          r.party ||
          r.reference ||
          r.dueDate ||
          r.refundOf ||
          r.group ||
          r.obligation ||
          r.cycle,
      ));
  const modern =
    profile &&
    (profile.ops?.length ||
      profile.memories?.length ||
      profile.album?.length ||
      profile.wishes?.length ||
      (profile.petName && profile.petName !== "小猫") ||
      Object.keys(profile.layouts || {}).length ||
      records.some((r) => r.morePhotos));
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await derive(pass, salt, 600000),
    utf.encode(
      JSON.stringify({
        ...(house ? { house: validateBox(house) } : {}),
        version: house ? 21 : sixteen ? 16 : modern ? 15 : profile ? 14 : 11,
        scope,
        records: validate(records),
        profile,
      }),
    ),
  );
  return JSON.stringify({
    format: house
      ? "XYHouse1"
      : sixteen
        ? "XY16"
        : modern
          ? "XY15"
          : profile
            ? "XY14"
            : "XY11",
    salt: encode(salt),
    iv: encode(iv),
    data: encode(new Uint8Array(data)),
  });
}
export async function read(text, pass, full = false, scope = "full") {
  let o = JSON.parse(text.replace(/^\uFEFF/, ""));
  const unified = o.format === "XYHouse1";
  const sealed16 = o.format === "XY16";
  const sealed15 = o.format === "XY15";
  const sealed14 = o.format === "XY14";
  const legacy = o.__encrypted === true;
  if (
    unified ||
    legacy ||
    ["XY10", "XY11", "XY12", "XY13", "XY14", "XY15", "XY16"].includes(o.format)
  ) {
    try {
      let key = await derive(
        pass,
        legacy ? utf.encode("xiaoyan-backup-salt-v1") : decode(o.salt),
        legacy ? 120000 : 600000,
      );
      let bytes = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: legacy ? new Uint8Array(o.iv) : decode(o.iv) },
        key,
        legacy ? new Uint8Array(o.data) : decode(o.data),
      );
      o = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      throw Error("密码不正确或备份损坏，原账未改动");
    }
  }
  check(
    (o.version === 21
      ? unified && scope === "full" && o.scope === scope
      : o.version === 16
        ? sealed16 && o.scope === scope
        : o.version === 15
          ? sealed15 && o.scope === scope
          : o.version === 14
            ? sealed14 && o.scope === scope
            : scope === "full") &&
      [3, 10, 11, 12, 13, 14, 15, 16, 21].includes(o.version) &&
      Array.isArray(o.records),
    "文件用途不符，请检查是否选择了完整备份、分区备份或礼物",
  );
  const records = validate(
    o.version === 3
      ? [
          ...o.records.map((r) => old(r, false)),
          ...(o.trash ?? []).map((r) => old(r, true)),
        ]
      : o.records,
  );

  const profile = o.version >= 12 ? checkedProfile(o.profile) : null;
  if (
    o.version === 21
      ? unified && scope === "full" && o.scope === scope
      : o.version === 16
  )
    checkLinks(records, profile?.ops || []);
  const house = o.version === 21 ? validateBox(o.house) : null;
  return full ? { records, profile, ...(house ? { house } : {}) } : records;
}
export function validPhoto(x) {
  return (
    typeof x === "string" &&
    x.length <= 550000 &&
    /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(x)
  );
}
export function checkedMonths(value) {
  check(
    Array.isArray(value) &&
      value.length <= 2400 &&
      value.every((m) => typeof m === "string" && validDate(m + "-01")),
    "封账月份无效",
  );
  return [...new Set(value)].sort();
}

export function checkedProfile(p) {
  const { petName = "小猫", wishes = [], album = [], layouts = {} } = p;
  check(
    typeof petName === "string" &&
      petName.length <= 12 &&
      Array.isArray(wishes) &&
      wishes.length <= 100 &&
      wishes.every(
        (w) =>
          typeof w.text === "string" &&
          w.text.length <= 100 &&
          typeof w.done === "boolean",
      ) &&
      Array.isArray(album) &&
      album.length <= 24 &&
      album.every(validPhoto),
    "私人空间数据有误",
  );
  check(
    layouts &&
      typeof layouts === "object" &&
      !Array.isArray(layouts) &&
      Object.entries(layouts).every(
        ([k, v]) =>
          ["home", "work"].includes(k) &&
          Array.isArray(v) &&
          new Set(v).size === v.length &&
          v.every((x) =>
            [
              "quick",
              "launch",
              "tasks14",
              "quick13",
              "backup13",
              "paper",
            ].includes(x),
          ),
      ),
    "首页布局有误",
  );

  const {
    gifts = [],
    opened = [],
    room = -1,
    decor = 0,
    large = false,
    workMode = false,
    plans = [],
    birthday = "",
    anniversary = "",
    notes = [],
    theme = 0,
    pose = -1,
    quiet = false,
    weather = "auto",
    avatar = 0,
    hideCat = false,
    closes = {},
    seasons = false,
    care = true,
  } = p;
  const ids = new Set();
  check(Array.isArray(gifts) && gifts.length <= 500);
  for (const g of gifts) {
    check(
      g &&
        typeof g.id === "string" &&
        /^[a-f0-9-]{36}$/i.test(g.id) &&
        !ids.has(g.id) &&
        typeof g.title === "string" &&
        g.title.length <= 50 &&
        typeof g.text === "string" &&
        g.text.length <= 4000 &&
        (g.date === "" || validDate(g.date)) &&
        typeof g.when === "string" &&
        g.when.length <= 20 &&
        Number.isInteger(g.cover) &&
        g.cover >= 0 &&
        g.cover < 6 &&
        Number.isInteger(g.pose) &&
        g.pose >= 0 &&
        g.pose < 10 &&
        typeof g.photo === "string" &&
        g.photo.length <= 550000 &&
        (!g.photo ||
          /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(g.photo)) &&
        typeof g.audio === "string" &&
        g.audio.length <= 4000100 &&
        (!g.audio ||
          /^data:audio\/(mpeg|mp4|webm|wav|x-wav|ogg|aac|x-m4a);base64,[a-zA-Z0-9+/]+={0,2}$/.test(
            g.audio,
          )),
      "礼物格式有误",
    );
    ids.add(g.id);
  }
  check(
    Array.isArray(opened) &&
      opened.every((id) => ids.has(id)) &&
      Number.isInteger(room) &&
      room >= -1 &&
      room < 6 &&
      Number.isInteger(decor) &&
      decor >= 0 &&
      decor < 6,
  );
  check(closes && typeof closes === "object" && !Array.isArray(closes));
  for (const [d, c] of Object.entries(closes)) {
    check(
      validDate(d) &&
        Number.isSafeInteger(c.opening) &&
        c.opening >= 0 &&
        typeof c.stale === "boolean" &&
        Array.isArray(c.lines) &&
        c.lines.length > 0,
    );
    const methods = new Set();
    for (const l of c.lines) {
      check(
        string(l.method) &&
          !methods.has(l.method) &&
          [l.actual, l.expected, l.actual - l.expected].every(
            Number.isSafeInteger,
          ),
      );
      methods.add(l.method);
    }
  }
  check([birthday, anniversary].every((s) => s === "" || validDate(s)));
  check(
    Array.isArray(plans) &&
      plans.every(
        (t) =>
          Object.hasOwn(kinds, t.type) &&
          Number.isSafeInteger(t.fen) &&
          t.fen > 0 &&
          Number.isInteger(t.day) &&
          t.day >= 0 &&
          t.day <= 31 &&
          string(t.method) &&
          string(t.item) &&
          string(t.id),
      ),
  );
  check(
    Array.isArray(notes) &&
      notes.every(
        (n) =>
          typeof n.text === "string" &&
          (!n.when || ["close", "holiday"].includes(n.when)) &&
          (!n.date || validDate(n.date)),
      ),
  );
  check(
    [theme, pose, avatar].every(Number.isInteger) &&
      theme >= 0 &&
      theme < 6 &&
      pose >= -1 &&
      pose <= 9 &&
      avatar >= 0 &&
      avatar <= 9 &&
      ["auto", "sun", "rain", "snow"].includes(weather),
  );
  check(
    !p.shelf || (typeof p.shelf === "string" && /^[0-5]{3}$/.test(p.shelf)),
    "小屋摆设无效",
  );
  const wallOpened = p.wallOpened ?? [];
  check(
    Array.isArray(wallOpened) &&
      wallOpened.length <= 500 &&
      wallOpened.every(
        (id) => typeof id === "string" && /^[a-f0-9-]{36}$/.test(id),
      ),
    "拆信记录格式错误",
  );
  const ops = verifyOps(p.ops),
    memories = p.memories ?? [];
  check(
    Array.isArray(memories) &&
      memories.length <= 5000 &&
      memories.every(
        (x) =>
          x &&
          validDate(x.date) &&
          typeof x.text === "string" &&
          x.text.length <= 500,
      ),
    "回忆格式错误",
  );
  return {
    ...(p.comfort != null ? { comfort: checkedComfort(p.comfort) } : {}),
    ...(p.sealed18 != null ? { sealed18: checkedMonths(p.sealed18) } : {}),
    ...(wallOpened.length ? { wallOpened: [...new Set(wallOpened)] } : {}),
    ...(p.shelf ? { shelf: p.shelf } : {}),
    ...(ops.length ? { ops } : {}),
    ...(memories.length ? { memories } : {}),
    petName,
    wishes,
    album,
    layouts,
    gifts,
    opened,
    room,
    decor,
    large: !!large,
    workMode: !!workMode,
    plans,
    birthday,
    anniversary,
    notes,
    theme,
    pose,
    quiet: !!quiet,
    weather,
    avatar,
    hideCat: !!hideCat,
    closes,
    seasons: !!seasons,
    care: !!care,
  };
}
export { openLedger, load, commit } from "./storage.js";
