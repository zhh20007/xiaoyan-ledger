import {
  active21,
  outputKey21,
  fileKey21,
  configured21,
  mailRecord21,
  decodeMail21,
} from "./love17-access.js";
import { validateBox } from "./love17-core.js";
export async function houseOption21(profile) {
  if (profile.workMode) return "";
  const room = await mailRecord21();
  if (!room) return "";
  if (room.value instanceof ArrayBuffer && !room.linked21)
    return "<p>小屋仍用旧密码。本次不含小屋，请先单独备份，或到密码与安全合并。</p>";
  return '<label><input name="house21" type="checkbox" checked>一起备份小妍的小屋（信件和猫窝）</label>';
}
export async function includeHouse21(form) {
  if (!form.elements.house21?.checked) return null;
  const room = await mailRecord21();
  check(room, "小屋状态有变化，请重新打开");
  return decodeMail21(room);
}
export function passwordField21(out) {
  return out && active21()
    ? "<p>本次自动使用主密码加密。</p>"
    : "<label>" +
        (out
          ? configured21()
            ? "主密码"
            : "首次设置主密码（4 至 8 位，请记好）"
          : active21()
            ? "旧文件原密码（留空用主密码）"
            : "文件原密码") +
        '<input type="password" name="password" autocomplete="off" ' +
        (out ? "required" : "") +
        "></label>" +
        (out && !configured21()
          ? '<label>再输入一次主密码<input name="repeat21" type="password" autocomplete="new-password"></label><p>主密码用于新备份。记账仍可免密，原有锁定设置不变。</p>'
          : "");
}
import { checkLinks } from "./business.js";
import {
  derive,
  validate,
  checkedProfile,
  checkNewPassword,
  check,
  ensureBackupFits,
} from "./ledger.js";
import { btn, esc, today } from "./ui.js";
import { compare } from "./work.js";
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
const utf = new TextEncoder();
const digest = async (bytes) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
const bytes = (x) => utf.encode(JSON.stringify(x));
async function seal(key, data) {
  const iv = random(12);
  return new Blob([
    iv,
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data),
  ]);
}
async function open(key, file) {
  const a = new Uint8Array(await file.arrayBuffer());
  try {
    return new Uint8Array(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: a.subarray(0, 12) },
        key,
        a.subarray(12),
      ),
    );
  } catch {
    throw Error("密码错误或文件损坏，请保留原件");
  }
}
async function index(file, pass) {
  check(file.size < 1048576, "索引过大");
  const salt = await file.slice(0, 16).arrayBuffer(),
    key = await derive(pass, salt, 600000);
  const meta = JSON.parse(
    new TextDecoder().decode(await open(key, file.slice(16))),
  );
  check(
    ["XY15", "XY16", "XYHouse1"].includes(meta.version) &&
      Array.isArray(meta.parts) &&
      meta.parts.length <= 1024,
    "索引无效",
  );
  return {
    salt,
    key,
    parts: meta.parts,
    withHouse: meta.version === "XYHouse1",
  };
}
// Keep whole rows together so appending entries only replaces the last volume.
function* groups(records, profile, house) {
  if (house) yield { house: validateBox(house) };
  let rows = [],
    size = 0;
  for (const r of records) {
    const n = bytes(r).length;
    if (rows.length && size + n > 4e6) {
      yield { rows };
      rows = [];
      size = 0;
    }
    rows.push(r);
    size += n;
  }
  if (rows.length) yield { rows };
  const { gifts, ...preferences } = profile;
  let batch = [];
  size = 0;
  for (const g of gifts) {
    const n = bytes(g).length;
    if (batch.length && size + n > 4e6) {
      yield { gifts: batch };
      batch = [];
      size = 0;
    }
    batch.push(g);
    size += n;
  }
  if (batch.length) yield { gifts: batch };
  yield { preferences };
}
export async function pack(records, profile, pass, base, house = null) {
  if (!base) checkNewPassword(pass);
  validate(records);
  profile = checkedProfile(profile);
  ensureBackupFits(records, profile, true);
  const salt = random(16),
    prior = base
      ? await index(base, pass)
      : { salt, key: await derive(pass, salt, 600000), parts: [] };
  const parts = [],
    files = [];
  const known = new Map(prior.parts.map((p) => [p.hash, p]));
  let packedBytes = 0;
  for (const group of groups(records, profile, house)) {
    const data = bytes(group);
    packedBytes += data.length;
    check(packedBytes < 140e6, "合并包太大，请取消勾选小屋，再到小屋单独备份");
    for (let i = 0; i < data.length; i += 5e6) {
      const piece = data.subarray(i, i + 5e6),
        hash = await digest(piece);
      let ref = known.get(hash);
      if (!ref) {
        const blob = await seal(prior.key, piece);
        check(
          (await digest(await open(prior.key, blob))) === hash,
          "分卷回读失败",
        );
        ref = { hash, id: crypto.randomUUID() };
        files.push(new File([blob], ref.id + ".xypart"));
        known.set(hash, ref);
      }
      parts.push({ ...ref, end: i + 5e6 >= data.length });
    }
  }
  const name = today() + "-" + crypto.randomUUID().slice(0, 8) + ".xyindex";
  const manifest = new File(
    [
      prior.salt,
      await seal(
        prior.key,
        bytes({ version: house ? "XYHouse1" : "XY16", parts }),
      ),
    ],
    name,
  );
  check(
    JSON.stringify((await index(manifest, pass)).parts) ===
      JSON.stringify(parts),
    "索引回读失败",
  );
  return [manifest, ...files];
}
export async function unpack(files, pass) {
  if (files.length === 1 && files[0].name.toLowerCase().endsWith(".xymove"))
    files = await splitMove(files[0]);
  const indices = files.filter((f) => f.name.endsWith(".xyindex"));
  check(indices.length === 1, "请只选一个索引及其全部分卷");
  let house;
  const { key, parts, withHouse } = await index(indices[0], pass);
  const map = new Map(files.map((f) => [f.name, f]));
  let records = [],
    gifts = [],
    profile,
    total = 0,
    group = [];
  for (const p of parts) {
    const file = map.get(p.id + ".xypart");
    check(file && file.size <= 5000028, "缺少或损坏分卷 " + p.id + ".xypart");
    const data = await open(key, file);
    check((await digest(data)) === p.hash, "分卷不匹配");
    total += data.length;
    check(total < 140e6, "文件过大");
    group.push(data);
    if (!p.end) continue;
    const value = JSON.parse(await new Blob(group).text());
    group = [];
    if (value.rows) for (const row of value.rows) records.push(row);
    else if (value.gifts) gifts.push(...value.gifts);
    else if (value.house) {
      check(!house && withHouse);
      house = validateBox(value.house);
    } else profile = value.preferences;
  }
  check(!!house === withHouse && !group.length && profile, "备份不完整");
  validate(records);
  profile = checkedProfile({ ...profile, gifts });
  checkLinks(records, profile.ops || []);
  ensureBackupFits(records, profile, true);
  return { records, profile, ...(house ? { house } : {}) };
}
export const countPhotos = (records) =>
  records.reduce(
    (n, r) => n + (r.photo ? 1 : 0) + (r.morePhotos?.length || 0),
    0,
  );
export function differences(
  book,
  profile,
  data,
  diff = compare(book.records, data.records),
) {
  const fields = [
    ...new Set([...Object.keys(profile), ...Object.keys(data.profile || {})]),
  ].filter(
    (k) => JSON.stringify(profile[k]) !== JSON.stringify(data.profile?.[k]),
  );
  return {
    same: !diff.length && !fields.length,
    text:
      "与本机相比，流水差异 " +
      diff.length +
      " 笔，设置及私人数据差异 " +
      fields.length +
      " 项。含 " +
      countPhotos(data.records) +
      " 张票据，" +
      Object.keys(data.profile?.closes || {}).length +
      " 天日结。",
  };
}
export async function vault(
  { book, profile, modal, formPage, previewBook, save, finish },
  mode,
) {
  const move = mode === "move155",
    out = move || mode === "pack";
  const extra = out ? await houseOption21(profile) : "";
  formPage(
    move ? "加密换机单包" : out ? "加密分卷备份" : "分卷试恢复",
    move
      ? "<p>将流水、票据、日结和私人空间一起加密。请另存密码，丢失无法找回。新手机选择「试恢复」核对后再替换，确认前保留旧手机账本。</p>"
      : out
        ? '<p>首次留空，保存全部文件。增量时选择上次的索引，沿用密码，保留所有旧分卷。新索引需要与新旧分卷放在同一文件夹，不能单独恢复。请勿改名。</p><label>上次索引（可选）<input name="base" type="file" accept=".xyindex"></label>'
        : '<p>选择一个 .xymove 换机包，或一个索引和全部相关分卷。先在内存中还原并检查，确认替换前不会改动账本。</p><input name="bundle" type="file" multiple required>',
    out ? "生成并检查" : "试恢复并比对",
    async (v, f) => {
      if (out) {
        const pass = v.base?.size
          ? v.password || fileKey21()
          : await outputKey21(v.password || fileKey21(), v.repeat21);
        const house = await includeHouse21(f);
        let files = await pack(
          book.records,
          profile,
          pass,
          v.base?.size ? v.base : null,
          house,
        );
        if (!f.isConnected) return;
        if (move) {
          const file = bundleMove(files);
          const proof = await unpack([file], pass);
          check(
            differences(book, profile, proof).same &&
              JSON.stringify(proof.house || null) === JSON.stringify(house),
            "换机包回读不一致，请重新生成",
          );
          if (!f.isConnected) return;
          files = [file];
        }
        const links = files.map((file) => URL.createObjectURL(file));
        modal(
          move ? "换机包回读通过" : "保存 " + files.length + " 个文件",
          (move
            ? "<p>已核对 " +
              book.records.length +
              " 笔流水（含回收站）、" +
              countPhotos(book.records) +
              " 张票据及私人数据。请下载后重新选取文件试恢复。</p>"
            : "<p>已回读新生成的文件。请逐个下载，保存后用「分卷试恢复」确认完整性。" +
              (v.base?.size ? "已复用未变动的旧分卷，请保留旧文件。" : "") +
              "</p>") +
            files
              .map(
                (file, i) =>
                  '<a class="secondary" download="' +
                  file.name +
                  '" href="' +
                  links[i] +
                  '">' +
                  (i
                    ? "分卷 " +
                      i +
                      " · " +
                      (file.size / 1048576).toFixed(2) +
                      " MB"
                    : (move ? "下载 " : "本次索引 ") + esc(file.name)) +
                  "</a>",
              )
              .join("") +
            btn("unpack", "分卷试恢复", "primary"),
        );
        document
          .querySelector("dialog")
          .addEventListener(
            "close",
            () => links.forEach((l) => URL.revokeObjectURL(l)),
            { once: true },
          );
      } else {
        const data = await unpack(
          [...f.elements.bundle.files],
          v.password || fileKey21(),
        );
        if (!f.isConnected) return;
        const diff = differences(book, profile, data);
        if (diff.same && !data.house) {
          await save({
            baselinePhotos: countPhotos(book.records),
            verified: today(),
            saved: today(),
            unbacked: false,
            baseline: book.records.map((r) => [
              r.id,
              r.stamp + ":" + r.deleted,
            ]),
          });
          return finish("分卷试恢复通过，内容与本机一致");
        }
        previewBook(data.records, data.profile, true, data.house);
      }
    },
  );
  const f = document.querySelector("#sheet");
  f.lastElementChild.insertAdjacentHTML(
    "beforebegin",
    passwordField21(out) +
      extra +
      (out && !move && active21()
        ? '<details><summary>沿用改密前的增量索引</summary><label>原索引密码<input name="password" type="password" autocomplete="off"></label>旧分卷沿用原密码，要使用新密码请重新生成全套。</details>'
        : ""),
  );
}

// A transport envelope only. The original encrypted index authenticates the parts.
export function bundleMove(files) {
  const header = bytes({
    magic: "XYMove1",
    files: files.map((f) => [f.name, f.size]),
  });
  const size = new DataView(new ArrayBuffer(4));
  size.setUint32(0, header.length);
  return new File(
    [size.buffer, header, ...files],
    "小妍换机-" + today() + ".xymove",
  );
}
export async function splitMove(file) {
  const valid = (ok) => check(ok, "换机包不完整或格式错误");
  valid(file.size >= 5 && file.size <= 141e6);
  const n = new DataView(await file.slice(0, 4).arrayBuffer()).getUint32(0);
  valid(n > 0 && n <= 131072 && n + 4 < file.size);
  const h = JSON.parse(await file.slice(4, n + 4).text());
  valid(
    h?.magic === "XYMove1" &&
      Array.isArray(h.files) &&
      h.files.length > 1 &&
      h.files.length <= 1025,
  );
  let start = 4 + n;
  const names = new Set();
  const files = h.files.map((entry, i) => {
    valid(Array.isArray(entry) && entry.length === 2);
    const [name, size] = entry;
    valid(
      typeof name === "string" &&
        (i
          ? /^[a-f0-9-]{36}\.xypart$/
          : /^[0-9-]{10}-[a-f0-9]{8}\.xyindex$/
        ).test(name) &&
        !names.has(name),
    );
    names.add(name);
    valid(
      Number.isSafeInteger(size) &&
        size > 0 &&
        size <= 5000028 &&
        start + size <= file.size,
    );
    const part = new File([file.slice(start, start + size)], name);
    start += size;
    return part;
  });
  valid(start === file.size);
  return files;
}
