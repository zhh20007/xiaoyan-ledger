import { exchangeCode21, inspect21 } from "./love17-access.js";
import { mountMaker } from "./world.js";
import { receipt } from "./receipt.js";
import { backup, read, check, checkedProfile } from "./ledger.js";
mountMaker(document.querySelector("main"), {
  photo: receipt,
  hasMaster: await inspect21().catch(() => false),
  async seal(gifts, password, paired) {
    password = await exchangeCode21(password, paired);
    const p = checkedProfile({ gifts });
    const data = await backup([], password, p, "gift");
    check(data.length < 7000000, "礼物盒太大，请减少附件或拆成两份");
    const proof = await read(data, password, true, "gift");
    check(JSON.stringify(proof.profile) === JSON.stringify(p), "礼物核验失败");
    return data;
  },
});
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
