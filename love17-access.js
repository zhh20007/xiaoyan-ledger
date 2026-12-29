// One password wraps a random local key. Linked stores keep separate salts and
// transactions. Rotating the wrapper never rewrites ledgers, photos or mail.
import {
  derive,
  ensure,
  newPassword,
  open,
  seal,
  validateBox,
} from "./love17-core.js";
const purpose21 = "xiaoyan-local-access-v21";
let live21,
  revision21,
  known21 = false;
const changed21 =
  typeof window !== "undefined" && typeof BroadcastChannel === "function"
    ? new BroadcastChannel("xiaoyan-access-21")
    : null;
if (changed21)
  changed21.onmessage = () => {
    const wasOpen = !!live21;
    live21 = null;
    known21 = true;
    if (wasOpen) location.reload();
  };
export function forget21() {
  live21 = null;
}
export function active21() {
  return !!live21;
}
export function configured21() {
  return known21;
}
export function minutes21() {
  return live21?.minutes || 2;
}
export function local21() {
  ensure(live21, "请先用主密码解锁");
  return live21.material;
}
export function fileKey21() {
  return live21?.pass || "";
}
export function pair21() {
  return live21?.exchange || "";
}
export function touch21() {
  if (live21) live21.last = Date.now();
}
export function expired21() {
  return !!live21 && Date.now() - live21.last >= minutes21() * 60000;
}
export function readStore21(name, store, key, update) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name);
    // Probing for legacy data must not create an empty legacy database.
    req.onupgradeneeded = () => {
      if (update) req.result.createObjectStore(store);
      else {
        req.transaction.abort();
        resolve(undefined);
      }
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      try {
        ensure(
          db.objectStoreNames.contains(store),
          "旧数据结构暂不支持，请保留原数据",
        );
        const tx = db.transaction(store, update ? "readwrite" : "readonly");
        const table = tx.objectStore(store);
        const r = table.get(key);
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () =>
          reject(tx.error || Error("其他窗口已更新，请重新打开"));
        r.onsuccess = () => {
          try {
            result = update ? update(r.result) : r.result;
            if (update) table.put(result, key);
          } catch (e) {
            tx.abort();
            reject(e);
          }
        };
      } catch (e) {
        reject(e);
      } finally {
        db.close();
      }
    };
  });
}
const vault21 = (update) =>
  readStore21("xy-access-21", "access", "local", update);
export async function inspect21() {
  const row = await vault21();
  known21 = !!row;
  if (live21 && revision21 !== row?.revision) {
    const prior = live21;
    forget21();
    if (row)
      try {
        await enter21(prior.pass);
      } catch {}
  }
  return known21;
}
async function verify21(pass) {
  const row = await vault21();
  ensure(row, "没有找到主密码记录，请保留网站数据");
  let value;
  try {
    value = (await open(new Blob([row.value]), pass, purpose21)).value;
  } catch {
    throw Error("主密码不正确，口令不对或数据损坏，请保留本机数据");
  }
  ensure(
    typeof value?.material === "string" &&
      value.material.length === 72 &&
      [2, 15, 60].includes(value.minutes),
    "主密码记录损坏",
  );
  return { ...value, pass, revision: row.revision, last: Date.now() };
}
export async function enter21(pass) {
  const next = await verify21(pass);
  live21 = next;
  revision21 = next.revision;
  known21 = true;
  return next.material;
}
async function write21(value, pass, expected, notify) {
  newPassword(pass);
  const encrypted = await seal(value, await derive(pass), purpose21);
  const proof = await open(encrypted, pass, purpose21);
  ensure(
    JSON.stringify(proof.value) === JSON.stringify(value),
    "主密码未能验证",
  );
  const data = await encrypted.arrayBuffer(),
    revision = crypto.randomUUID();
  await vault21((row) => {
    ensure(
      row?.revision === expected && !!row === !!expected,
      "另一页已更改主密码，请重新打开",
    );
    return { revision, value: data };
  });
  revision21 = revision;
  known21 = true;
  live21 = { ...value, pass, revision, last: Date.now() };
  if (notify) changed21?.postMessage("changed");
  return value.material;
}
export async function begin21(pass, minutes = 2) {
  ensure([2, 15, 60].includes(minutes));
  return write21(
    { material: crypto.randomUUID() + crypto.randomUUID(), minutes },
    pass,
    undefined,
    true,
  );
}
export async function rotate21(old, pass, minutes) {
  const current = await verify21(old);
  ensure(
    !current.exchange || pass !== current.exchange,
    "主密码不能和分享给对方的配对码相同",
  );
  const duration = minutes ?? current.minutes;
  ensure([2, 15, 60].includes(duration));
  return write21(
    {
      material: current.material,
      minutes: duration,
      exchange: current.exchange,
    },
    pass,
    current.revision,
    true,
  );
}
export async function rememberPair21(exchange) {
  newPassword(exchange);
  ensure(
    live21 && exchange !== live21.pass,
    "请使用与主密码不同的配对码，不要将主密码告诉对方",
  );
  const { material, minutes, pass, revision } = live21;
  await write21({ material, minutes, exchange }, pass, revision, false);
}
export async function outputKey21(input, confirm) {
  const pass = input || fileKey21();
  newPassword(pass);
  if (await inspect21()) {
    if (!active21()) await enter21(pass);
    ensure(pass === fileKey21(), "新文件请使用主密码");
  } else {
    ensure(confirm === pass, "两次输入不一致，尚未设置主密码");
    await begin21(pass);
  }
  return pass;
}
export function mailRecord21(admin = false) {
  return readStore21("xy-love17-" + (admin ? "admin" : "yan"), "box", 1);
}
export async function decodeMail21(record, credential, admin = false) {
  if (!record) return null;
  if (!(record.value instanceof ArrayBuffer)) return validateBox(record.value);
  const pass = record.linked21 ? local21() : credential;
  ensure(pass, "请先在密码与安全中合并原信箱密码");
  const data = await open(
    new Blob([record.value]),
    pass,
    admin ? "desk" : "yan-desk",
  );
  return validateBox(data.value);
}
export async function storeMail21(record, value, admin = false) {
  const purpose = admin ? "desk" : "yan-desk";
  const encrypted = await seal(
    validateBox(value),
    await derive(local21()),
    purpose,
  );
  const proof = await open(encrypted, local21(), purpose);
  ensure(
    JSON.stringify(proof.value) === JSON.stringify(validateBox(value)),
    "小屋核对失败",
  );
  const data = await encrypted.arrayBuffer();
  await readStore21(
    "xy-love17-" + (admin ? "admin" : "yan"),
    "box",
    1,
    (current) => {
      ensure(
        current?.revision === record?.revision,
        "小屋已有新内容，请重新核对",
      );
      return {
        value: data,
        revision: (record?.revision || 0) + 1,
        linked21: true,
      };
    },
  );
  if (typeof BroadcastChannel === "function") {
    const notify = new BroadcastChannel(
      "xy-love17-lock-" + (admin ? "涵哥" : "小妍"),
    );
    notify.postMessage("locked");
    notify.close();
  }
}
// A shared file must never be sealed with the owner's local master password.
export async function exchangeCode21(input, useMaster = false) {
  if (useMaster) {
    const candidate = await verify21(input);
    ensure(
      candidate.exchange,
      "请在密码与安全中配对，或直接输入配对码。请勿分享主密码",
    );
    return candidate.exchange;
  }
  newPassword(input);
  if (await inspect21()) {
    const same = await verify21(input).then(
      () => true,
      () => false,
    );
    ensure(!same, "请勿用主密码分享。请选择已配对，或输入单独的配对码");
  }
  return input;
}
