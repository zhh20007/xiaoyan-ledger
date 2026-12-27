import { mountMaker } from "./world.js";
import { receipt } from "./receipt.js";
import { backup, read, check, checkedProfile } from "./ledger.js";
mountMaker(document.querySelector("main"), {
  photo: receipt,
  async seal(g, password) {
    const p = checkedProfile({ gifts: [g] });
    const data = await backup([], password, p, "gift");
    const proof = await read(data, password, true, "gift");
    check(JSON.stringify(proof.profile) === JSON.stringify(p), "礼物核验失败");
    return data;
  },
});
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
