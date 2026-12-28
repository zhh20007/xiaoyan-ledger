import { derive, check } from "./ledger.js";
import { wallDigest } from "./wall-version.js";
let sessionKey;
let persistedKey = false;

// A device grant is independent of both books. Never export it with ledger data.
function grant(operation) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("xiaoyan-wall-grant", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("device");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction(
          "device",
          operation ? "readwrite" : "readonly",
        );
        tx.onabort = () => reject(tx.error);
        const request = operation
          ? operation(tx.objectStore("device"))
          : tx.objectStore("device").get("key");
        tx.oncomplete = () => resolve(request.result);
      } catch (e) {
        reject(e);
      } finally {
        db.close();
      }
    };
  });
}
const digest = async (bytes) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
async function loadWall() {
  const response = await fetch("./wall.bin", {
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("资源不可用");
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Only the exact release artifact may be used as a module, never an imported file.
  check((await digest(bytes)) === wallDigest);
  return bytes;
}
async function decrypt(bytes, key) {
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.slice(48, 60) },
    key,
    bytes.subarray(60),
  );
  return JSON.parse(new TextDecoder().decode(data));
}
export function enterWall(el, mount) {
  let active = true,
    unmount,
    channel,
    rememberedOnDevice = false;
  const live = () => active && el.isConnected;
  function clear() {
    unmount?.();
    unmount = undefined;
    el.replaceChildren();
  }
  function prompt(message = "") {
    if (!live()) return;
    clear();
    el.innerHTML =
      '<form id="wallGate"><div class="scene" data-room="0"><span class="cat"></span></div><h3>涵哥给小妍的二十封信</h3><p>在自己的设备上输入一次，以后打开彩蛋墙就不用再输啦。使用这个浏览器的人也能进入。</p><label>彩蛋墙专属密码<input type="password" name="wallKey" required autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="涵哥告诉你的密码"></label><p role="alert"></p><button class="primary">验证并记住这台设备</button></form>';
    const form = el.querySelector("form");
    const alert = form.querySelector("[role=alert]");
    alert.textContent = message;
    form.onsubmit = async (event) => {
      event.preventDefault();
      const input = form.elements.wallKey,
        button = form.querySelector("button");
      if (button.disabled) return;
      button.disabled = true;
      alert.textContent = "正在本机验证…";
      try {
        const bytes = await loadWall();
        const key = await derive(input.value, bytes.slice(32, 48), 600000);
        input.value = "";
        let data;
        try {
          data = await decrypt(bytes, key);
        } catch {
          alert.textContent = "彩蛋墙密码不对，请核对大小写后重试。";
          input.focus();
          return;
        }
        if (!form.isConnected) return;
        sessionKey = key;
        let remembered = false;
        try {
          await grant((store) => store.put(key, "key"));
          persistedKey = true;
          const stored = await grant();
          remembered = stored?.extractable === false;
        } catch {}
        if (form.isConnected) await show(data, remembered);
      } catch {
        if (live())
          prompt("彩蛋墙暂时打不开，请联网更新后重试。账本不受影响。");
      } finally {
        button.disabled = false;
      }
    };
  }
  async function revoke() {
    if (
      !confirm(
        "取消本浏览器的彩蛋墙授权？下次进入需要再次输入专属密码，不会清除旧账或拆信记录。",
      )
    )
      return;
    sessionKey = undefined;
    channel?.postMessage("forget");
    if (rememberedOnDevice) await grant((store) => store.delete("key"));
    else await grant((store) => store.delete("key")).catch(() => {});
    persistedKey = false;
    prompt("已取消本机授权。");
  }
  async function show({ code, gifts }, remembered) {
    rememberedOnDevice = remembered || persistedKey;
    const url = URL.createObjectURL(
      new Blob([code], { type: "text/javascript" }),
    );
    try {
      const { mountWorld } = await import(url);
      if (!live()) return;
      clear();
      unmount = mount(mountWorld, gifts, revoke, remembered);
      if (!remembered) {
        const status = el.querySelector('[role="status"]');
        if (status)
          status.textContent =
            "当前浏览器没能保存授权。本次打开内无需重复验证，刷新或重开后需再次输入密码。";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "text";
        button.textContent = "取消本机授权";
        button.onclick = () =>
          revoke().catch(() => prompt("取消未完成，请关闭页面后重开。"));
        el.append(button);
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  try {
    channel = new BroadcastChannel("xy-wall-grant");
    channel.onmessage = () => {
      sessionKey = undefined;
      prompt("本机授权已取消。");
    };
  } catch {}
  el.textContent = "小猫正在开门…";
  (async () => {
    const stored = await grant().catch(() => null);
    if (stored) persistedKey = true;
    const key = stored || sessionKey;
    if (!key) return prompt();
    const bytes = await loadWall();
    const data = await decrypt(bytes, key).catch(() => null);
    if (!data) return prompt("请重新验证这台设备。");
    await show(data, !!stored);
  })().catch(() => prompt("彩蛋墙暂时打不开，请联网更新后重试。"));
  return () => {
    active = false;
    channel?.close();
    clear();
  };
}
