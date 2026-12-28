import {
  derive,
  ensure,
  gifts,
  kinds,
  letter,
  merge,
  newPassword,
  open,
  pack,
  roles,
  seal,
  unpack,
  visible,
  validateBox,
} from "./love17-core.js";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  dialog = $("dialog"),
  status = $("#notice");
const admin = document.body.hasAttribute("data-admin"),
  me = roles[+!admin],
  other = roles[+admin];
const backToBook =
  location.hash === "#personal"
    ? "./index.html?ledger=personal"
    : "./index.html";
if (!admin) document.querySelector("header a").href = backToBook;
let restoration;
const modes = [
  "想被抱抱",
  "有点委屈",
  "今天好累",
  "想涵哥了",
  "想要一个惊喜",
  "想听晚安",
];
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (action, label, style = "") =>
  `<button type="button" data-action="${action}" class="${style}">${esc(label)}</button>`;
const options = (list, value) =>
  list
    .map((x) => `<option ${x === value ? "selected" : ""}>${esc(x)}</option>`)
    .join("");
const password = (label, name = "secret", creating = false) =>
  `<label>${label}<input type="password" name="${name}" autocomplete="off" required maxlength="128" placeholder="${creating ? "新密码 4 至 8 位" : "输入原来的完整口令"}"></label>`;
const date = (t) => {
  const d = new Date(t);
  return new Date(t - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const sprite = (i) => `<span class="cat pose${i}" aria-hidden="true"></span>`;
let db,
  revision = 0,
  key,
  box,
  tab = "信箱",
  item,
  transfer,
  timer,
  edit,
  busy = false;
const empty = () => ({
  letters: [],
  cat: {
    name: "团子",
    birth: "",
    outfit: "原味毛衣",
    room: "小地毯",
    plays: 0,
    pose: 0,
  },
});
function notify(text) {
  clearTimeout(timer);
  status.textContent = text;
  timer = setTimeout(() => (status.textContent = ""), 5200);
}
function modal(title, content) {
  dialog.innerHTML = `<div class="line"><h2 id="heading">${title}</h2>${btn("close", "关闭")}</div>${content}`;
  if (!dialog.open) {
    dialog.showModal();
    if (curtain.open) {
      curtain.close();
      cover();
    }
  }
  dialog.scrollTop = 0;
}
const purpose = admin ? "desk" : "yan-desk";
const tabs =
  typeof BroadcastChannel === "function"
    ? new BroadcastChannel("xy-love17-lock-" + me)
    : null;
if (tabs)
  tabs.onmessage = () => {
    if (box) {
      cover();
      location.reload();
    }
  };
const curtain = document.createElement("dialog");
curtain.id = "curtain";
curtain.oncancel = (e) => e.preventDefault();
document.body.append(curtain);
function currentRecord() {
  return new Promise((resolve, reject) => {
    const r = db.transaction("box").objectStore("box").get(1);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
function cover() {
  if (!box) return;
  document.querySelectorAll("audio").forEach((audio) => audio.pause());
  document.body.classList.add("covered");
  curtain.innerHTML = `<form id="resume"><h2>信箱已遮挡</h2>${key ? password(admin ? "管理密码" : "信箱密码") : "<p>未开启本机加密，任何人均可继续查看。</p>"}<p role="alert"></p><button class="primary">${key ? "解锁信箱" : "继续查看"}</button></form>${admin ? "" : '<a href="' + backToBook + '">返回账本</a>'}`;
  if (!curtain.open) curtain.showModal();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cover();
});
window.addEventListener("pagehide", cover);
function fail(e) {
  const msg =
    e.name === "QuotaExceededError"
      ? "设备空间不足，未保存，请先腾出空间"
      : e.message;
  if (curtain.open) {
    curtain.querySelector("[role=alert]").textContent = msg;
    return;
  }
  if (dialog.open) {
    dialog.querySelector("[role=alert]")?.remove();
    const warning = document.createElement("p");
    warning.setAttribute("role", "alert");
    warning.textContent = msg;
    dialog.append(warning);
    warning.scrollIntoView();
  } else notify(msg);
}
async function start() {
  ensure(crypto.subtle, "请使用安全网址打开信箱");
  const record = await new Promise((resolve, reject) => {
    const req = indexedDB.open("xy-love17-" + (admin ? "admin" : "yan"), 1);
    req.onupgradeneeded = () => req.result.createObjectStore("box");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      db = req.result;
      const read = db.transaction("box").objectStore("box").get(1);
      read.onsuccess = () => resolve(read.result);
      read.onerror = () => reject(read.error);
    };
  });
  revision = record?.revision || 0;
  if (admin || record?.value instanceof ArrayBuffer) {
    app.innerHTML = `<section>${sprite(7)}<h1>${admin ? "涵哥的写信桌" : "小妍的信箱"}</h1><p>本机密码仅用于这台设备，忘记后无法找回。</p><form id="unlock">${password(admin ? (record ? "管理密码" : "设置管理密码") : "信箱密码", "secret", !record)}${record ? "" : password("再输入一次", "again", true)}<button class="primary">${record ? "解锁" : "创建写信桌"}</button></form></section>`;
    return;
  }
  box = record?.value || empty();
  render();
}
// Check revisions inside the write transaction to keep a stale tab from replacing another edit.
async function save(next, nextKey = key) {
  ensure(
    JSON.stringify(next).length <= 120e6,
    "小屋空间不足，请先备份，减少附件",
  );
  const value = nextKey
    ? await (await seal(next, nextKey, purpose)).arrayBuffer()
    : next;
  await new Promise((resolve, reject) => {
    const tx = db.transaction("box", "readwrite"),
      store = tx.objectStore("box"),
      req = store.get(1);
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error || Error("另一页已更新，请刷新后重试"));
    req.onsuccess = () => {
      if ((req.result?.revision || 0) !== revision) return tx.abort();
      store.put({ value, revision: revision + 1 }, 1);
    };
  });
  const changed = key !== nextKey;
  key = nextKey;
  revision++;
  box = next;
  render();
  if (changed && curtain.open) cover();
  if (changed) tabs?.postMessage("locked");
}
function card(x, preview = false) {
  const own = x.author === me;
  return `<article><div class="line"><strong>${x.author} · ${x.kind}</strong><small>${x.when > Date.now() ? "定时 " : ""}${date(x.when).replace("T", " ")}</small></div>
 ${x.reply ? "<small>回复信件 #" + x.reply.slice(0, 8) + "</small>" : ""}
 ${x.gift ? "<b>收到一份 " + x.gift + "</b>" : ""}${x.kind === "小猫留言" ? sprite(7) : ""}
 <p class="letter">${esc(x.text)}</p>${x.photo ? `<img src="${x.photo}" loading="lazy" alt="随信的照片">` : ""}${x.voice ? `<audio controls preload="none" src="${x.voice}"></audio>` : ""}
 ${x.kind === "共同愿望" ? "<b>" + (x.done ? "已实现" : "一起期待") + "</b>" : ""}
 ${preview ? "" : `<footer><small>#${x.id.slice(0, 8)}</small>${own ? btn("edit:" + x.id, "修改") + btn("send:" + x.id, "加密分享", "primary") : btn("reply:" + x.id, "回信", "primary")}</footer>`}</article>`;
}
function render() {
  const all = visible(box.letters, me),
    cat = box.cat;
  const future = box.letters.length - all.length;
  const active = tab === "信箱" ? all : all.filter((x) => x.kind === tab);
  const birthday =
    cat.birth && cat.birth.slice(5) === date(Date.now()).slice(5, 10);
  app.innerHTML = `${!admin && !key ? '<section class="warning"><strong>信箱尚未加密</strong><p>拿到设备的人可以读信。设置独立密码后，已有信件和猫窝一起加密。</p>' + btn("protect", "开启本机加密", "primary") + "</section>" : ""}<section class="hero">${sprite(tab === "猫窝" ? (birthday ? 8 : cat.pose) : 7)}<small>${admin ? "致小妍" : "来自涵哥和你"} · 私人收藏</small><h1>${admin ? "涵哥的写信桌" : "小妍的信箱"}</h1><p>只存在本机。分享加密文件给${other}，对方收信后才能看到。</p><div class="row">${btn("write", "写一封信", "primary")}${btn("receive", "收信")}${btn("archive", "小屋备份")}${key ? btn("settings", admin ? "管理密码" : "修改信箱密码") + btn("lock", "锁定") : ""}</div></section>
 ${!admin && tab === "信箱" ? `<section><h2>今天想被怎么爱？</h2><div class="modes">${modes.map((m, i) => btn("mode:" + i, m)).join("")}</div></section>` : ""}
 <nav>${["信箱", "共同愿望", "照片回忆", "猫窝"].map((x) => btn("tab:" + x, x, x === tab ? "active" : "")).join("")}</nav>
 ${future ? "<p>还有 " + future + " 份惊喜，到了约定时间就会出现。</p>" : ""}
 ${tab === "猫窝" ? room(cat, all, birthday) : `<div class="line"><h2>${tab} · ${active.length}</h2>${tab === "信箱" ? "" : btn("write", "添加" + tab)}</div>${active.map((x) => card(x)).join("") || '<section class="empty">' + sprite(0) + "<p>下一页，留给我们。</p></section>"}`}`;
}
function room(cat, all, birthday) {
  const giftsHere = all
    .filter((x) => x.gift && x.author !== me)
    .map((x) => x.gift);
  const choices = (defaults, extra, current) =>
    options(
      [
        ...new Set([
          ...defaults,
          ...extra.filter((x) => giftsHere.includes(x)),
          current,
        ]),
      ],
      current,
    );
  const message = all.find((x) => x.kind === "小猫留言" && x.author !== me);
  return `<section class="room"><h2>${esc(cat.name)}${birthday ? "，生日快乐！" : "的小窝"}</h2><div class="scene">${sprite(birthday ? 8 : cat.pose)}<b>${cat.room}</b></div><p>${message ? esc(message.text) : "喵，陪我玩一会儿吧。"}</p><small>已经一起玩了 ${cat.plays} 次 · 穿着${cat.outfit}</small>
 <div class="row">${btn("pet:2", "喂小鱼")}${btn("pet:0", "摸摸头")}${btn("pet:3", "逗猫")}${btn("pet:6", "撒花")}</div>
 <form id="cat"><label>名字<input name="nickname" required maxlength="16" value="${esc(cat.name)}"></label><label>生日<input type="date" name="birth" value="${cat.birth}" max="${date(Date.now()).slice(0, 10)}"></label>
 <label>衣服<select name="outfit">${choices(["原味毛衣", "邮差装"], gifts.slice(0, 3), cat.outfit)}</select></label>
 <label>家具<select name="room">${choices(["小地毯", "窗边软垫"], gifts.slice(3), cat.room)}</select></label><button class="primary">布置猫窝</button></form>
 <p>收下对方送的礼物，就能解锁新衣服和家具。</p>${btn("gift", "送小猫礼物")}${btn("note", "托小猫带话")}</section>`;
}
function compose(kind = "一封信", text = "", x, reply = "") {
  edit = x;
  item = null;
  modal(
    "写给" + other,
    `<form id="compose"><label>信件类型<select name="kind">${options(kinds, kind)}</select></label>
 <label id="gift" ${kind === "小猫礼物" ? "" : "hidden"}>礼物<select name="gift">${options(gifts, x?.gift)}</select></label>
 <label>想说的话<textarea name="text" rows="5" maxlength="3000" placeholder="今天也想你了…">${esc(text)}</textarea></label>
 <label>定时打开（可选）<input type="datetime-local" name="when" value="${x ? date(x.when) : ""}"></label>
 <small>按收件设备的时钟展示，调整时钟可提前看到。附件共约 9 MB，原文件可能含位置。</small>
 ${["photo", "voice"].map((n) => `<label>${n === "photo" ? "照片 · JPEG / PNG / WebP" : "语音 · 可选录音文件"}<input type="file" name="${n}" accept="${n === "photo" ? "image/jpeg,image/png,image/webp" : "audio/*"}"></label>${x?.[n] ? '<label><input type="checkbox" name="remove' + n + '">移除原附件</label>' : ""}`).join("")}
 <label id="done" ${kind === "共同愿望" ? "" : "hidden"}><input type="checkbox" name="done" ${x?.done ? "checked" : ""}>愿望已实现</label>
 <input type="hidden" name="reply" value="${x?.reply || reply}"><button class="primary">预览</button></form><div id="preview"></div>`,
  );
}
dialog.onchange = (e) => {
  if (e.target.name === "kind") {
    $("#gift").hidden = e.target.value !== "小猫礼物";
    $("#done").hidden = e.target.value !== "共同愿望";
  }
};
dialog.oninput = () => {
  if ($("#preview")) {
    $("#preview").innerHTML = "";
    item = null;
  }
};
function attachment(file, name, remove) {
  if (!file?.size) return remove ? "" : edit?.[name] || "";
  ensure(file.size <= 9e6, "附件太大，请选择 9 MB 以内的文件");
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
}
function exchange(x) {
  item = x;
  modal(
    x ? "分享给" + other : "收下" + other + "的信",
    `<form id="exchange">${x ? "" : '<label>信件文件<input name="file" type="file" accept=".xylove,application/octet-stream" required></label>'}${password("两人约好的收信口令", "secret", !!x)}<small>新口令 4 至 8 位。请单独告诉对方，别用管理密码或账本密码。打开旧文件时输入原来的完整口令。</small><button class="primary">${x ? "生成加密信件" : "打开并收下"}</button></form>`,
  );
}
async function action(a) {
  const [cmd, arg] = a.split(":");
  const x = box?.letters.find((x) => x.id === arg);
  switch (cmd) {
    case "close":
      return dialog.close();
    case "lock":
      return location.reload();
    case "tab":
      tab = arg;
      return render();
    case "protect":
      return modal(
        "开启本机加密",
        `<p>已有信件与猫窝会一起加密。忘记密码无法找回，请先单独备份。</p><form id="protect">${password("设置信箱密码", "secret", true)}${password("再输入一次", "again", true)}<button class="primary">确认加密</button></form>`,
      );
    case "settings":
      return modal(
        admin ? "更换管理密码" : "修改信箱密码",
        `<form id="change">${password("原密码", "old")}${password("新密码", "secret", true)}${password("再输入一次", "again", true)}<button class="primary">保存新密码</button></form>`,
      );
    case "write":
      return compose(["照片回忆", "共同愿望"].includes(tab) ? tab : "一封信");
    case "note":
      return compose("小猫留言");
    case "gift":
      return compose("小猫礼物");
    case "mode":
      return compose("今日心愿", modes[arg]);
    case "edit":
      return compose(x.kind, x.text, x);
    case "reply":
      return compose("回信", "", null, x.id);
    case "send":
      return exchange(x);
    case "receive":
      return exchange(null);
    case "save":
    case "saveSend": {
      ensure(item, "请重新预览");
      const saved = item;
      await save({ ...box, letters: merge(box.letters, item) });
      dialog.close();
      if (cmd === "saveSend") exchange(saved);
      else notify("已存入本机，可随时加密分享");
      return;
    }
    case "archive":
      return modal(
        "小屋备份",
        `<p>只包括${me}这边的信件和猫窝，含定时信。备份请自己保管，切勿当作信件发送。换设备时可以在同一角色下恢复。</p>
      <form id="backup">${password("设置独立备份口令", "secret", true)}${password("再输入一次", "again", true)}<button class="primary">加密备份</button></form>
      <hr><form id="restore"><label>已有备份<input name="archive" type="file" accept=".xyhouse,application/octet-stream" required></label>${password("原备份口令")}<button>检查备份</button></form>`,
      );
    case "confirmRestore":
      ensure(restoration, "请重新选择备份");
      await save({
        letters: restoration.letters,
        cat: $("#restoreCat").checked ? restoration.cat : box.cat,
      });
      dialog.close();
      notify("已恢复，原有信件已保留");
      return;
    case "share":
      try {
        await navigator.share({ files: [transfer] });
      } catch (e) {
        if (e.name !== "AbortError") notify("请改用保存文件，再手动发送");
      }
      return;
    case "download": {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(transfer);
      link.download = transfer.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      return;
    }
    case "pet":
      await save({
        ...box,
        cat: { ...box.cat, plays: box.cat.plays + 1, pose: Number(arg) },
      });
      notify(
        {
          0: "呼噜呼噜，最喜欢你啦",
          2: "小鱼真香！",
          3: "抓住蝴蝶啦",
          6: "送你一束小花",
        }[arg],
      );
      return;
  }
}
async function submit(form) {
  const values = new FormData(form),
    get = (n) => values.get(n),
    secret = get("secret");
  if (form.id === "resume") {
    const record = await currentRecord();
    ensure((record?.revision || 0) === revision, "信箱已更新，请刷新");
    if (key) {
      await open(new Blob([record.value]), secret, purpose);
    }
    curtain.close();
    curtain.innerHTML = "";
    document.body.classList.remove("covered");
    return;
  }
  if (form.id === "protect") {
    ensure(!admin && !key && box, "信箱已加密");
    ensure(secret === get("again"), "两次输入不一致");
    newPassword(secret);
    await save(box, await derive(secret));
    dialog.close();
    notify("已为本机信箱加密");
    return;
  }
  if (form.id === "unlock" || form.id === "change") {
    const record = revision ? await currentRecord() : null;
    ensure(record || !revision, "本机数据已改变，请刷新");
    if (record) {
      const { pair, value } = await open(
        new Blob([record.value]),
        get("old") || secret,
        purpose,
      );
      ensure(revision === record.revision, "信箱已更新，请刷新");
      if (form.id === "unlock") {
        box = value;
        key = pair;
        render();
        return;
      }
    }
    ensure(secret === get("again"), "两次输入不一致");
    newPassword(secret);
    await save(box || empty(), await derive(secret));
    dialog.close();
    return;
  }
  if (form.id === "backup") {
    ensure(secret === get("again"), "两次输入不一致");
    newPassword(secret);
    const backup = await seal(
      validateBox(box),
      await derive(secret),
      "xy-house-v1-" + me,
    );
    await open(backup, secret, "xy-house-v1-" + me);
    transfer = new File(
      [backup],
      me + "的小屋-" + date(Date.now()).slice(0, 10) + ".xyhouse",
      { type: "application/octet-stream" },
    );
    return modal("小屋已加密", btn("download", "保存备份", "primary"));
  }
  if (form.id === "restore") {
    const file = get("archive");
    ensure(
      file?.size > 44 && file.size <= 512 * 1024 * 1024,
      "备份无法读取，单个文件最大 512 MB",
    );
    const backup = validateBox(
      (await open(file, secret, "xy-house-v1-" + me)).value,
    );
    const existing = new Set(box.letters.map((x) => x.id));
    const fresh = backup.letters.filter((x) => !existing.has(x.id));
    restoration = { letters: [...box.letters, ...fresh], cat: backup.cat };
    return modal(
      "恢复小屋",
      `<p>备份有 ${backup.letters.length} 封信，将新增 ${fresh.length} 封。同一编号保留本机版本。</p><label><input type="checkbox" id="restoreCat" ${!box.letters.length && !box.cat.plays ? "checked" : ""}>用备份中的猫窝替换本机猫窝（${esc(backup.cat.name)}）</label>${btn("confirmRestore", "合并恢复", "primary")}`,
    );
  }
  if (form.id === "cat") {
    const name = get("nickname").trim(),
      outfit = get("outfit");
    ensure(name, "给小猫起个名字吧");
    await save({
      ...box,
      cat: {
        ...box.cat,
        name,
        birth: get("birth"),
        outfit,
        room: get("room"),
        pose: { 原味毛衣: 0, 邮差装: 7, 草莓帽: 1, 水手服: 4, 星星睡衣: 5 }[
          outfit
        ],
      },
    });
    notify("猫窝布置好了");
    return;
  }
  if (form.id === "compose") {
    const kind = get("kind");
    const draft = letter({
      id: edit?.id || crypto.randomUUID(),
      version: (edit?.version || 0) + 1,
      author: me,
      kind,
      text: get("text").trim(),
      when: get("when") ? +new Date(get("when")) : Date.now(),
      gift: kind === "小猫礼物" ? get("gift") : "",
      photo: await attachment(get("photo"), "photo", get("removephoto")),
      voice: await attachment(get("voice"), "voice", get("removevoice")),
      reply: get("reply"),
      done: kind === "共同愿望" && !!get("done"),
    });
    if (!form.isConnected) return;
    item = draft;
    $("#preview").innerHTML =
      card(item, true) +
      btn("save", "只存本机") +
      btn("saveSend", "保存并分享", "primary");
    $("#preview").scrollIntoView();
    return;
  }
  if (item) {
    transfer = await pack(item, secret);
    modal(
      "加密信件已备好",
      `<p>只含这封信。把文件发给${other}，请对方在信箱里点「收信」。</p>${navigator.canShare?.({ files: [transfer] }) ? btn("share", "系统分享", "primary") : ""}${btn("download", "保存文件")}`,
    );
  } else {
    const incoming = await unpack(get("file"), secret, me);
    await save({ ...box, letters: merge(box.letters, incoming) });
    dialog.close();
    tab = "信箱";
    render();
    notify(incoming.when > Date.now() ? "定时惊喜已收好" : "已收下新信");
  }
}
async function run(fn) {
  if (busy) return;
  busy = true;
  document.body.setAttribute("aria-busy", "true");
  try {
    await fn();
  } catch (e) {
    fail(e);
  } finally {
    busy = false;
    if (document.hidden && box && !curtain.open) cover();
    document.body.removeAttribute("aria-busy");
  }
}
document.onclick = (e) => {
  const a = e.target.closest("[data-action]")?.dataset.action;
  if (a) run(() => action(a));
};
document.onsubmit = (e) => {
  e.preventDefault();
  run(() => submit(e.target));
};
dialog.oncancel = (e) => {
  if (busy) e.preventDefault();
};
dialog.onclose = () => {
  if (!dialog.open) {
    dialog.innerHTML = "";
    item = edit = transfer = restoration = null;
  }
};
let last = Date.now();
setInterval(() => {
  const now = Date.now();
  if (!box || busy || dialog.open || tab === "猫窝") return;
  if (box.letters.some((x) => x.when > last && x.when <= now)) render();
  last = now;
}, 5000);
window.onpageshow = (e) => {
  if (e.persisted) cover();
};
start().catch((e) => (app.textContent = e.message));
