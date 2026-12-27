import { derive, validate, check } from "./ledger.js";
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
const signal =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel("xiaoyan-vault")
    : null;
if (signal) signal.onmessage = () => location.reload();
export const protectedBook = () => !!secret;
export const lock = () => {
  secret = null;
  location.reload();
};
// Keep immutable image bytes in separate buffers so editing one entry doesn't re-encode
// every receipt. Both the reference and image belong to the same transaction.
const imageCache = new WeakMap();
async function pack(value, key = secret, s = salt) {
  if (!value.records.some((r) => r.photo)) return seal(value, key, s);
  const images = [],
    records = [];
  for (const r of value.records) {
    if (!r.photo) {
      records.push(r);
      continue;
    }
    let image = imageCache.get(r);
    if (!image || image.key !== key || image.source !== r.photo) {
      const token = crypto.randomUUID(),
        iv = random(12);
      const bytes = key
        ? await crypto.subtle.encrypt(
            { name: "AES-GCM", iv, additionalData: utf.encode(token) },
            key,
            utf.encode(r.photo),
          )
        : utf.encode(r.photo).buffer;
      image = { key, source: r.photo, token, bytes, iv };
      imageCache.set(r, image);
    }
    records.push({ ...r, photo: { token: image.token, index: images.length } });
    images.push({ bytes: image.bytes, iv: image.iv });
  }
  return { ...(await seal({ ...value, records }, key, s)), images };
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
async function unpack(raw, key = secret) {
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
    imageCache.set(r, {
      key: payload.locked ? key : null,
      token,
      source,
      bytes,
      iv,
    });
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
export async function openLedger() {
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("xiaoyan-ledger", 3);
    req.onupgradeneeded = () => {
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
  const b = await load();
  if (!b.locked) {
    validate(b.records);
    if (b.revision && !b.version12)
      return commit({ ...b, version12: true }, false, "upgrade");
  }
  return b;
}
export async function load(key = "current") {
  return (await unpack(await get(key))) ?? empty();
}
export async function unlock(pass) {
  const raw = await get("current");
  check(raw?.locked, "请刷新后重试");
  const key = await derive(pass, raw.salt, 600000),
    b = await unpack(raw, key);
  validate(b.records);
  secret = key;
  salt = raw.salt;
  return b;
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
function transaction(rev, write) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["book", "history"], "readwrite"),
      s = tx.objectStore("book"),
      h = tx.objectStore("history"),
      req = s.get("current");
    tx.onabort = () =>
      reject(Error("未保存，请检查剩余空间，保留当前页面再试"));
    tx.oncomplete = () => resolve();
    req.onsuccess = () => {
      const before = req.result;
      if ((before?.revision ?? 0) !== rev || !!before?.locked !== !!secret) {
        reject(Error("另一页面已更新账本，请重新打开后再试"));
        tx.abort();
        return;
      }
      write(s, h, before);
    };
  });
}
export async function commit(next, snapshot = false, reason = "change") {
  validate(next.records);
  const b = { ...next, revision: next.revision + 1, version12: true };
  const raw = await pack(b);
  await transaction(next.revision, (s, h, before) => {
    if (snapshot && before) s.put(before, "previous");
    if (reason === "upgrade" && before) s.put(before, "upgrade");
    if (reason === "beforeUpdate" && before) s.put(before, "beforeUpdate");
    if (reason === "change" || reason === "upgrade" || reason === "closing") {
      if (reason !== "closing") {
        if (before) s.put(before, "undo");
        else s.put({ ...empty(), initial: true }, "undo");
      }
      const date = day(),
        cutoff = new Date(Date.parse(date) - ((next.keep || 30) - 1) * 86400000)
          .toISOString()
          .slice(0, 10);
      h.delete(IDBKeyRange.upperBound(cutoff, true));
      h.put({ day: date, book: raw });
    }
    s.put(raw, "current");
  });
  return b;
}
export async function protect(book, pass) {
  check(pass.length >= 8, "至少输入 8 位密码");
  const s = random(16),
    key = await derive(pass, s, 600000),
    next = { ...book, revision: book.revision + 1, version12: true };
  const now = await pack(next, key, s);
  validate((await unpack(now, key)).records);
  const others = [],
    past = [];
  for (const name of ["previous", "upgrade", "undo", "beforeUpdate"]) {
    const old = await get(name);
    if (old) others.push([name, await pack(await unpack(old), key, s)]);
  }
  for (const d of await historyDays())
    past.push({ day: d, book: await pack(await restoreDay(d), key, s) });
  await transaction(book.revision, (store, h) => {
    store.put(now, "current");
    for (const [name, value] of others) store.put(value, name);
    for (const entry of past) h.put(entry);
  });
  secret = key;
  salt = s;
  signal?.postMessage("lock");
  return next;
}
