// This module accepts one letter at a time. No ledger or account objects cross this boundary.
const utf = new TextEncoder();
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
export const kinds = [
  "一封信",
  "小猫留言",
  "小猫礼物",
  "共同愿望",
  "照片回忆",
  "今日心愿",
  "回信",
];
export const gifts = [
  "草莓帽",
  "水手服",
  "星星睡衣",
  "蝴蝶玩具",
  "柔软猫窝",
  "小鱼抱枕",
];
export const roles = ["涵哥", "小妍"];
export function ensure(ok, msg = "信件格式不对，请核对文件") {
  if (!ok) throw Error(msg);
}
export function newPassword(password) {
  const length = Array.from(password).length;
  ensure(length >= 4 && length <= 8, "新密码请输入 4 至 8 位");
  return password;
}
export async function derive(password, salt = random(16)) {
  ensure(
    Array.from(password).length >= 4 && password.length <= 128,
    "请输入完整口令",
  );
  const raw = await crypto.subtle.importKey(
    "raw",
    utf.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  return { salt, key };
}
export async function seal(value, { salt, key }, purpose) {
  const iv = random(12);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: utf.encode(purpose) },
    key,
    utf.encode(JSON.stringify(value)),
  );
  return new Blob([salt, iv, data]);
}
export async function open(blob, credentials, purpose) {
  const data = new Uint8Array(await blob.arrayBuffer());
  const pair = await derive(credentials, data.slice(0, 16));
  try {
    const bytes = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: data.slice(16, 28),
        additionalData: utf.encode(purpose),
      },
      pair.key,
      data.slice(28),
    );
    return { pair, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    throw Error("口令不对或文件损坏，原来的内容已保留");
  }
}
const uid = (id) =>
  typeof id === "string" &&
  /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
export function letter(input) {
  ensure(input && typeof input === "object");
  const {
    id,
    version,
    author,
    kind,
    text,
    when,
    gift,
    photo,
    voice,
    reply,
    done,
  } = input;
  ensure(
    uid(id) &&
      Number.isSafeInteger(version) &&
      version > 0 &&
      roles.includes(author) &&
      kinds.includes(kind),
  );
  ensure(
    typeof text === "string" &&
      text.length <= 3000 &&
      (text.trim() || photo || voice || gift),
  );
  ensure(Number.isSafeInteger(when) && when > 0 && when < 8640000000000000);
  ensure(
    (gift === "" && kind !== "小猫礼物") ||
      (kind === "小猫礼物" && gifts.includes(gift)),
  );
  ensure(reply === "" || uid(reply));
  ensure(typeof done === "boolean" && (kind === "共同愿望" || !done));
  ensure(
    typeof photo === "string" &&
      typeof voice === "string" &&
      photo.length + voice.length <= 12e6,
    "一封信的附件合计最多约 9 MB",
  );
  ensure(
    !photo ||
      /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(photo),
  );
  ensure(
    !voice ||
      /^data:audio\/(mp4|mpeg|ogg|webm|wav|x-m4a|x-wav|aac);base64,[a-zA-Z0-9+/]+=*$/.test(
        voice,
      ),
  );
  ensure(kind !== "照片回忆" || photo, "请先选一张照片");
  return {
    id,
    version,
    author,
    kind,
    text,
    when,
    gift,
    photo,
    voice,
    reply,
    done,
  };
}
export async function pack(item, password) {
  newPassword(password);
  const blob = await seal(letter(item), await derive(password), "xy-love-v1");
  return new File(
    [blob],
    "两个人的信-" + item.id.slice(0, 8) + "-" + item.version + ".xylove",
    { type: "application/octet-stream" },
  );
}
export async function unpack(file, password, me) {
  ensure(
    file && file.size >= 44 && file.size < 13e6,
    "请选择对方发来的 .xylove 文件",
  );
  const item = letter((await open(file, password, "xy-love-v1")).value);
  ensure(item.author !== me, "这是自己写的信，请在对方的信箱打开");
  return item;
}
export function merge(list, item) {
  const previous = list.find((x) => x.id === item.id);
  ensure(!previous || previous.author === item.author, "来信编号冲突");
  ensure(
    !previous || previous.version < item.version,
    "这封信已收下，或已有更新版本",
  );
  return [item, ...list.filter((x) => x.id !== item.id)];
}
export function visible(list, me, time = Date.now()) {
  return list
    .filter((x) => x.author === me || x.when <= time)
    .sort((a, b) => b.when - a.when);
}

export function validateBox(value) {
  ensure(
    value && Array.isArray(value.letters) && value.cat,
    "小屋备份格式错误",
  );
  const letters = value.letters.map(letter);
  ensure(new Set(letters.map((x) => x.id)).size === letters.length);
  const { name, birth, room, outfit, pose, plays } = value.cat;
  ensure(typeof name === "string" && name.trim() && name.length <= 16);
  ensure(
    typeof birth === "string" && (!birth || /^\d{4}-\d{2}-\d{2}$/.test(birth)),
  );
  ensure(["小地毯", "窗边软垫", ...gifts.slice(3)].includes(room));
  ensure(["原味毛衣", "邮差装", ...gifts.slice(0, 3)].includes(outfit));
  ensure(
    Number.isSafeInteger(pose) &&
      pose >= 0 &&
      pose <= 8 &&
      Number.isSafeInteger(plays) &&
      plays >= 0,
  );
  return { letters, cat: { name, birth, room, outfit, pose, plays } };
}
