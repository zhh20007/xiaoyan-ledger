import { enter21, local21, forget21 } from "./love17-access.js";
let peer21 = false;
export let personalLedger =
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).get("ledger") === "personal";
import {
  derive,
  validate,
  check,
  checkNewPassword,
  validPhoto,
} from "./ledger.js";
let db, secret, salt;
const utf = new TextEncoder();
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
const empty = () => ({ records: [], revision: 0 });
const day = () => {
  let d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
function channel21() {
  return typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(
        personalLedger ? "xiaoyan-vault-personal" : "xiaoyan-vault",
      )
    : null;
}
let signal = channel21();
if (signal) signal.onmessage = () => location.reload();
export async function openOther21(personal) {
  check(!db, "请重新打开后再合并");
  peer21 = true;
  signal?.close();
  personalLedger = personal;
  signal = channel21();
  return openLedger();
}
export const protectedBook = () => !!secret;
export const lock = () => {
  secret = null;
  forget21();
  location.reload();
};
// Snapshot manifests share immutable pages. Random references never contain row names.
let currentTokens = new Set();
const areas = ["entries", "receipts", "private", "gifts"];
const cache = areas.map(() => new WeakMap());
const stores = ["book", "history", ...areas];
function fetchParts(area, ids) {
  if (!ids.length) return Promise.resolve([]);
  const store = db.transaction(area).objectStore(area);
  return Promise.all(
    ids.map(
      (id) =>
        new Promise((resolve, reject) => {
          const req = store.get(id);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        }),
    ),
  );
}
async function encodeBook(value, key = secret, s = salt) {
  const parts = [],
    refs = areas.map(() => []),
    remember = [];
  const { records, profile, ...head } = value;
  async function part(i, payload, identity, rows) {
    const prior = cache[i].get(identity);
    let token =
      prior &&
      currentTokens.has(prior.token) &&
      prior.key === key &&
      prior.area === i &&
      prior.rows?.length === rows?.length &&
      (!rows || rows.every((v, j) => prior.rows[j] === v))
        ? prior.token
        : null;
    if (!token) {
      token = crypto.randomUUID();
      parts.push([areas[i], token, await seal({ token, payload }, key, s)]);
      remember.push(() =>
        cache[i].set(identity, { token, key, area: i, rows }),
      );
    }
    refs[i].push(token);
    return token;
  }
  const jobs = [];
  for (let j = 0; j < records.length; j += 128) {
    const group = records.slice(j, j + 128);
    jobs.push(
      part(
        0,
        group.map((r) => {
          if (!r.photo) return r;
          return {
            ...r,
            photo: null,
            ...(r.morePhotos
              ? { morePhotos: r.morePhotos.map(() => null) }
              : {}),
          };
        }),
        group[0],
        group,
      ),
    );
  }
  const photos = [];
  for (const [j, r] of records.entries())
    if (r.photo) {
      photos.push(j);
      jobs.push(
        part(1, r.morePhotos?.length ? [r.photo, ...r.morePhotos] : r.photo, r),
      );
    }
  if (profile) {
    const copy = profile.gifts?.length ? { ...profile, gifts: [] } : profile;
    jobs.push(part(2, copy, profile));
    for (const gift of profile.gifts || []) jobs.push(part(3, gift, gift));
  }
  // Keep reference order stable even when encryption finishes out of order.
  const ordered = await Promise.all(jobs),
    n = Math.ceil(records.length / 128);
  refs[0] = ordered.slice(0, n);
  refs[1] = ordered.slice(n, n + photos.length);
  refs[3] = ordered.slice(n + photos.length + 1);
  const root = await seal({ ...head, photos, refs }, key, s);
  const raw = {
    ...root,
    layout: 14,
    links: refs,
    billLimit: profile?.ops?.some(
      (operation) =>
        operation.snapshot && JSON.parse(operation.snapshot).length > 50,
    )
      ? 500
      : 50,
  };
  return { raw, parts, remember };
}
function persist(tx, batch) {
  for (const [area, id, data] of batch.parts)
    tx.objectStore(area).put(data, id);
}
// Preview handles never cross a storage, export or mutation boundary.
class PhotoRef {
  constructor(token) {
    this.token = token;
  }
  toJSON() {
    throw Error("请先读取票据");
  }
}
function validatePreview(rows) {
  validate(
    rows.map((r) =>
      r.photo instanceof PhotoRef
        ? { ...r, photo: undefined, morePhotos: undefined }
        : r,
    ),
  );
}
export async function hydrate(rows) {
  const pending = rows.filter((r) => r.photo instanceof PhotoRef);
  for (let i = 0; i < pending.length; i += 12) {
    const slice = pending
        .slice(i, i + 12)
        .filter((r) => r.photo instanceof PhotoRef),
      ids = slice.map((r) => r.photo.token);
    const pieces = await fetchParts("receipts", ids);
    const decoded = await Promise.all(
      pieces.map((piece) => unseal(piece, secret)),
    );
    for (const [j, r] of slice.entries()) {
      const part = decoded[j];
      check(part?.token === ids[j], "缺少票据，原账未改动，请检查备份");
      assignPhoto(r, part.payload);
    }
  }
}
function assignPhoto(row, payload) {
  const images = Array.isArray(payload) ? payload : [payload];
  check(
    images.length === 1 + (row.morePhotos?.length || 0) &&
      images.length <= 4 &&
      images.every(validPhoto),
    "票据附件格式无效",
  );
  row.photo = images[0];
  if (images.length > 1) row.morePhotos = images.slice(1);
}
async function unpack(
  raw,
  key = secret,
  staged = null,
  reuse = false,
  lazy = false,
) {
  if (raw?.layout !== 14) return legacy(raw, key);
  const { links, layout, billLimit, ...payload } = raw;
  const head = await unseal(payload, key);
  if (head.locked) return head;
  const { photos, refs, ...value } = head;
  check(
    JSON.stringify(links) === JSON.stringify(refs),
    "快照索引损坏，请保留网站数据",
  );
  const [pages, images, settings, gifts = []] = await Promise.all(
    refs.map(async (ids, i) => {
      if (lazy && i === 1) return ids.map((id) => new PhotoRef(id));
      const data = staged
        ? ids.map((id) => staged.get(id))
        : await fetchParts(areas[i], ids);
      return Promise.all(
        data.map(async (piece, j) => {
          const part = await unseal(piece, key);
          check(part && part.token === ids[j], "快照缺少数据，请从备份恢复");
          return part.payload;
        }),
      );
    }),
  );
  value.records = pages.flat();
  check(photos.length === images.length);
  photos.forEach((pos, i) => {
    const row = value.records[pos];
    check(row && row.photo === null, "票据索引异常");
    if (lazy) row.photo = images[i];
    else assignPhoto(row, images[i]);
  });
  if (reuse) {
    currentTokens = new Set(refs.flat());
    pages.forEach((rows, i) =>
      cache[0].set(rows[0], { rows, token: refs[0][i], key, area: 0 }),
    );
    photos.forEach((pos, i) =>
      cache[1].set(value.records[pos], { token: refs[1][i], key, area: 1 }),
    );
    gifts.forEach((gift, i) =>
      cache[3].set(gift, { token: refs[3][i], key, area: 3 }),
    );
  }
  if (settings.length) value.profile = settings[0];
  if (gifts.length) value.profile.gifts = gifts;
  return value;
}
async function seal(value, key, s) {
  if (!key) return value;
  const iv = random(12);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    utf.encode(JSON.stringify(value)),
  );
  return { iv, data, salt: s, revision: value.revision, locked: true };
}
async function legacy(raw, key = secret) {
  if (!raw?.images) return unseal(raw, key);
  const { images, ...payload } = raw;
  const value = await unseal(payload, key);
  if (value.locked) return value;
  for (const r of value.records) {
    if (!r.photo) continue;
    const { token, index } = r.photo;
    const { bytes, iv } = images[index];
    const source = new TextDecoder().decode(
      payload.locked
        ? await crypto.subtle.decrypt(
            { name: "AES-GCM", iv, additionalData: utf.encode(token) },
            key,
            bytes,
          )
        : bytes,
    );
    r.photo = source;
  }
  return value;
}
async function unseal(raw, key) {
  if (!raw?.locked) return raw;
  if (!key) return { locked: true };
  try {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: raw.iv },
      key,
      raw.data,
    );
    const b = JSON.parse(new TextDecoder().decode(plain));
    check(b.revision === raw.revision);
    return b;
  } catch {
    throw Error("密码不正确或本机数据损坏，请保留网站数据");
  }
}
function get(key) {
  return new Promise((resolve, reject) => {
    const req = db.transaction("book").objectStore("book").get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function requiredBillLimit() {
  if (!indexedDB.databases) return 500;
  const names = new Set(
    (await indexedDB.databases()).map((database) => database.name),
  );
  if (!names.has(personalLedger ? "xiaoyan-ledger-personal" : "xiaoyan-ledger"))
    return 500;
  const limits = await Promise.all(
    ["xiaoyan-ledger", "xiaoyan-ledger-personal"]
      .filter((name) => names.has(name))
      .map(
        (name) =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open(name);
            request.onupgradeneeded = () => {
              request.transaction.abort();
              resolve(50);
            };
            request.onerror = () =>
              reject(Error("暂时无法核对另一账套的程序兼容性，请保留当前版本"));
            request.onsuccess = () => {
              const database = request.result;
              if (!database.objectStoreNames.contains("book")) {
                database.close();
                return resolve(50);
              }
              const transaction = database.transaction("book");
              const current = transaction.objectStore("book").get("current");
              current.onsuccess = () => {
                const limit = current.result?.billLimit ?? 50;
                database.close();
                if (![50, 500].includes(limit))
                  return reject(Error("账套兼容性信息无效，请保留当前版本"));
                resolve(limit);
              };
              current.onerror = () => {
                database.close();
                reject(Error("另一账套暂时无法读取，请保留当前版本"));
              };
            };
          }),
      ),
  );
  return Math.max(50, ...limits);
}
export async function openLedger(lazy = false) {
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open(
      personalLedger ? "xiaoyan-ledger-personal" : "xiaoyan-ledger",
      7,
    );
    req.onupgradeneeded = () => {
      for (const area of areas)
        if (!req.result.objectStoreNames.contains(area))
          req.result.createObjectStore(area);

      if (!req.result.objectStoreNames.contains("book"))
        req.result.createObjectStore("book");
      if (req.result.objectStoreNames.contains("history")) return;
      const history = req.result.createObjectStore("history", {
        keyPath: "day",
      });
      history.createIndex("date", "day");
    };
    req.onblocked = () => {
      document.querySelector("main").textContent =
        "请关闭其他打开的小妍账本窗口，这里会自动继续升级。";
    };
    req.onsuccess = () => {
      req.result.onversionchange = () => req.result.close();
      resolve(req.result);
    };
    req.onerror = () => reject(Error("账本打开失败，请保留网站数据"));
  });
  const source = await get("current");
  const b = (await unpack(source, secret, null, true, lazy)) ?? empty();
  if (!b.locked) {
    if (lazy) validatePreview(b.records);
    else validate(b.records);
    if (b.revision && source.layout !== 14) return migrate(b);
  }
  return b;
}
export async function hasChanged(revision) {
  const raw = await get("current");
  return (raw?.revision ?? 0) !== revision || !!raw?.locked !== !!secret;
}
export async function load(key = "current") {
  return (await unpack(await get(key))) ?? empty();
}
export const linkedBook21 = async () => !!(await get("current"))?.access21;
export function releasePeer21() {
  if (!peer21) return;
  secret = null;
  db?.close();
  db = null;
  signal?.close();
}
export async function unlock(pass, lazy = false) {
  if (await linkedBook21()) pass = await enter21(pass);
  const raw = await get("current");
  check(raw?.locked, "请刷新后重试");
  const key = await derive(pass, raw.salt, 600000),
    b = await unpack(raw, key, null, true, lazy);
  if (lazy) validatePreview(b.records);
  else validate(b.records);
  secret = key;
  salt = raw.salt;
  try {
    return raw.layout === 14 ? b : await migrate(b);
  } catch (e) {
    secret = null;
    throw e;
  }
}
async function migrate(b) {
  const next = { ...b, revision: b.revision + 1, version12: true };
  const batch = await encodeBook(next);
  const staged = new Map(batch.parts.map(([, id, data]) => [id, data]));
  const copy = await unpack(
    structuredClone(batch.raw),
    secret,
    structuredClone(staged),
  );
  validate(copy.records);
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  check(
    equal(next.records, copy.records) &&
      equal(next.profile, copy.profile) &&
      Object.keys(next).every(
        (k) => k === "records" || k === "profile" || equal(next[k], copy[k]),
      ),
    "升级比对未通过，已保留原账",
  );
  try {
    await transaction(b.revision, (store, h, before, tx) => {
      persist(tx, batch);
      store.put(before, "before14");
      if (!b.version12) store.put(before, "upgrade");
      store.put(batch.raw, "current");
    });
  } catch (e) {
    if (e.name === "QuotaExceededError")
      return { ...b, migrationPending: true };
    throw e;
  }
  currentTokens = new Set(batch.raw.links.flat());
  batch.remember.forEach((f) => f());
  return next;
}
export function historyDays() {
  return new Promise((resolve, reject) => {
    const req = db
      .transaction("history")
      .objectStore("history")
      .index("date")
      .getAllKeys();
    req.onsuccess = () => resolve(req.result.reverse());
    req.onerror = () => reject(req.error);
  });
}
function historyRaw(day) {
  return new Promise((resolve, reject) => {
    const r = db.transaction("history").objectStore("history").get(day);
    r.onsuccess = () => resolve(r.result?.book);
    r.onerror = () => reject(r.error);
  });
}
export async function restoreDay(day) {
  const b = await unpack(await historyRaw(day));
  check(b && !b.locked, "快照暂不可用，请重新打开");
  validate(b.records);
  return b;
}
function sameDraft(old, expected) {
  if (!old || !expected) return !old && !expected;
  if (old.writeId || expected.writeId) return old.writeId === expected.writeId;
  // Before 19.0 ordinary drafts had no writeId, including encrypted drafts.
  if (old.locked || expected.locked)
    return (
      old.locked === expected.locked && String(old.iv) === String(expected.iv)
    );
  return JSON.stringify(old) === JSON.stringify(expected);
}
function transaction(rev, write, drafts = []) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, "readwrite"),
      s = tx.objectStore("book"),
      h = tx.objectStore("history"),
      req = s.get("current");
    tx.onabort = () =>
      reject(
        Object.assign(Error("未保存，请检查剩余空间，保留当前页面再试"), {
          name: tx.error?.name || "AbortError",
        }),
      );
    tx.oncomplete = () => resolve();
    req.onsuccess = () => {
      const before = req.result;
      if ((before?.revision ?? 0) !== rev || !!before?.locked !== !!secret) {
        reject(Error("另一页面已更新账本，请重新打开后再试"));
        tx.abort();
        return;
      }
      // Check and consume the exact draft in the same transaction as the ledger.
      let index = 0;
      function verify() {
        if (index === drafts.length) return write(s, h, before, tx);
        const [name, expected] = drafts[index++];
        const request = s.get(name);
        request.onsuccess = () => {
          if (sameDraft(request.result, expected)) return verify();
          reject(
            Object.assign(Error("草稿已变动，请重新打开核对，未覆盖原内容"), {
              name: "DraftConflict",
            }),
          );
          tx.abort();
        };
      }
      verify();
    };
  });
}
export async function commit(
  next,
  snapshot = false,
  reason = "change",
  draft = null,
) {
  if (draft)
    check(
      ["entryDraft", "scanDraft"].includes(draft[0]) && draft[1],
      "请重新打开草稿",
    );
  check(!next.migrationPending, "请先导出备份，腾出空间后重开账本");
  validate(next.records);
  const b = { ...next, revision: next.revision + 1, version12: true };
  const batch = await encodeBook(b),
    raw = batch.raw;
  await transaction(
    next.revision,
    (s, h, before, tx) => {
      if (before?.access21) raw.access21 = true;
      if (draft) s.delete(draft[0]);
      persist(tx, batch);
      if (snapshot && before) s.put(before, "previous");
      if (reason === "upgrade" && before) s.put(before, "upgrade");
      if (reason === "beforeUpdate" && before) s.put(before, "beforeUpdate");
      if (reason === "change" || reason === "upgrade" || reason === "closing") {
        if (reason !== "closing") {
          if (before) s.put(before, "undo");
          else s.put({ ...empty(), initial: true }, "undo");
        }
        const date = day(),
          cutoff = new Date(
            Date.parse(date) - ((next.keep || 30) - 1) * 86400000,
          )
            .toISOString()
            .slice(0, 10);
        h.delete(IDBKeyRange.upperBound(cutoff, true));
        h.put({ day: date, book: raw });
      }
      s.put(raw, "current");
    },
    draft ? [draft] : [],
  );
  currentTokens = new Set(batch.raw.links.flat());
  batch.remember.forEach((f) => f());
  if (batch.parts.length) scheduleCleanup();
  return b;
}
// Collect only unreachable pages, in a transaction excluding all writers.
let cleanup;
function scheduleCleanup() {
  clearTimeout(cleanup);
  cleanup = setTimeout(() => {
    try {
      const tx = db.transaction(stores, "readwrite");
      const used = new Set();
      let pending = 2;
      for (const name of ["book", "history"]) {
        const r = tx.objectStore(name).getAll();
        r.onsuccess = () => {
          for (const item of r.result)
            for (const id of (name === "book"
              ? item
              : item.book
            ).links?.flat() || [])
              used.add(id);
          if (--pending) return;
          for (const area of areas) {
            const store = tx.objectStore(area),
              keys = store.getAllKeys();
            keys.onsuccess = () => {
              for (const k of keys.result) if (!used.has(k)) store.delete(k);
            };
          }
        };
      }
    } catch {}
  }, 4000);
}
export async function protect(book, pass) {
  checkNewPassword(pass);
  check(!(await linkedBook21()), "请在密码与安全中修改主密码");
  return rekey21(book, pass, false);
}
export async function linkBook21(book) {
  check(!(await linkedBook21()), "此账套已合并，请重新打开");
  return rekey21(book, local21(), true);
}
async function rekey21(book, pass, link) {
  await hydrate(book.records);
  check(!book.migrationPending, "请先完成升级");
  const s = random(16),
    key = await derive(pass, s, 600000),
    next = { ...book, revision: book.revision + 1, version12: true };
  const batches = [];
  async function repack(b) {
    const batch = await encodeBook(b, key, s);
    batches.push(batch);
    return batch.raw;
  }
  const now = await repack(next);
  validate(
    (
      await unpack(
        now,
        key,
        new Map(batches[0].parts.map(([, id, v]) => [id, v])),
      )
    ).records,
  );
  const others = [],
    past = [];
  for (const name of [
    "previous",
    "upgrade",
    "undo",
    "beforeUpdate",
    "before14",
  ]) {
    const old = await get(name);
    if (old) others.push([name, await repack(await unpack(old))]);
  }
  for (const d of await historyDays())
    past.push({ day: d, book: await repack(await restoreDay(d)) });
  await pendingDraft.catch(() => {});
  const drafts = [],
    originals = [];
  for (const name of ["entryDraft", "scanDraft"]) {
    const raw = await get(name);
    originals.push([name, raw]);
    const draft = await unseal(raw, secret);
    if (draft) drafts.push([name, await seal(draft, key, s)]);
  }
  await transaction(
    book.revision,
    (store, h, before, tx) => {
      for (const k of ["entryDraft", "scanDraft"]) store.delete(k);
      for (const [name, payload] of drafts) store.put(payload, name);
      for (const area of areas) tx.objectStore(area).clear();
      for (const batch of batches) persist(tx, batch);
      if (link) now.access21 = true;
      store.put(now, "current");
      for (const [name, value] of others) store.put(value, name);
      for (const entry of past) h.put(entry);
    },
    originals,
  );
  currentTokens = new Set(now.links.flat());
  batches[0].remember.forEach((f) => f());
  secret = key;
  salt = s;
  signal?.postMessage("lock");
  return next;
}

// Drafts stay outside snapshots and are sealed with the ledger's active key.
let pendingDraft = Promise.resolve();
export function writeDraft(data, revision, name = "entryDraft", expected) {
  pendingDraft = pendingDraft
    .catch(() => {})
    .then(async () => {
      const payload = data && (await seal({ data, revision }, secret, salt));
      if (payload) payload.writeId = crypto.randomUUID();
      await transaction(
        revision,
        (s, h, before, tx) => {
          if (payload) s.put(payload, name);
          else s.delete(name);
        },
        expected === undefined ? [] : [[name, expected]],
      );
      return payload && { writeId: payload.writeId };
    });
  return pendingDraft;
}
export async function draftSnapshot(name = "entryDraft") {
  await pendingDraft.catch(() => {});
  const raw = await get(name);
  const data = (await unseal(raw, secret))?.data;
  // Callers edit the decoded queue in place. Keep legacy comparison data separate.
  return {
    data,
    raw:
      raw && !raw.locked && !raw.writeId ? structuredClone(raw) : raw || null,
  };
}
export async function scanForRetry(id, expected) {
  const { data, raw } = await draftSnapshot("scanDraft");
  check(data && data.id === id, "批量草稿已更换，请重新打开核对");
  if (expected)
    check(sameDraft(raw, expected), "批量草稿已变动，请重新打开核对");
  return { data, raw };
}
export async function readDraft(name = "entryDraft") {
  return (await draftSnapshot(name)).data;
}
