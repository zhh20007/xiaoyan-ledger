import { passwordField21 } from "./vault.js";
import { outputKey21, fileKey21, pair21 } from "./love17-access.js";
import { enterWall } from "./wall-lock.js";
import { occasion, dates, mood } from "./companion.js";
import { balanced } from "./work.js";
import {
  read,
  backup,
  check,
  checkedProfile,
  ensureBackupFits,
} from "./ledger.js";
import { protectedBook } from "./storage.js";
import { today, btn, esc, field, $ } from "./ui.js";
export function conditions(p, started, now = new Date()) {
  const d = today(),
    list = [],
    closes = Object.values(p.closes).filter(balanced);
  if (balanced(p.closes[d])) list.push("日结对平");
  if (closes.length) list.push("第一次日结");
  if (p.birthday.endsWith(d.slice(5))) list.push("生日");
  if (p.anniversary.endsWith(d.slice(5))) list.push("纪念日");
  if (now.getHours() >= 22 || now.getHours() < 5) list.push("深夜");
  if (Date.parse(d) - Date.parse(started) >= 30 * 86400000)
    list.push("满一个月");
  if (now.getDay() === 3) list.push("星期三");
  if (d.endsWith("12-31") && now.getHours() >= 20) list.push("跨年夜");
  if (d.endsWith("01-01") && now.getHours() === 0) list.push("新年零点");
  const counts = new Map();
  for (const [date, c] of Object.entries(p.closes))
    if (date <= d && balanced(c)) {
      const m = date.slice(0, 7);
      counts.set(m, (counts.get(m) || 0) + 1);
      if (
        counts.get(m) === new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()
      ) {
        list.push("整月日结对平");
        break;
      }
    }
  if (now.getDay() === 2) list.push("星期二");
  if (now.getHours() === 13 && now.getMinutes() === 14) list.push("13:14");
  if (p.wishes?.some((w) => w.done)) list.push("心愿达成");
  if (p.album?.length) list.push("有了合照");
  if (
    p.anniversary &&
    d >= p.anniversary &&
    Date.parse(d) - Date.parse(p.anniversary) >= 99 * 86400000
  )
    list.push("相伴百天");
  if (closes.length >= 30) list.push("三十次对平");
  if ((p.memories || []).some((x) => x.date === d)) list.push("写下心情");
  if (returning) list.push("久别重逢");
  return list;
}
let returning = false;
export function visit() {
  try {
    const prev = localStorage.getItem("xy14.visit");
    returning = Date.parse(today()) - Date.parse(prev) >= 7 * 86400000;
    localStorage.setItem("xy14.visit", today());
  } catch {}
}
export function world({ p, book, idx, modal, save, render, start }) {
  const day = today(),
    special = occasion(p, day),
    conditionsNow = conditions(p, book.started);
  modal("小妍的彩蛋墙", '<div id="world"></div>');
  const el = $("#world");
  const letters = p.notes
    .filter(
      (n) =>
        (!n.date || n.date <= day) &&
        (!n.when ||
          (n.when === "holiday" && special) ||
          (n.when === "close" && balanced(p.closes[day]))),
    )
    .reverse()
    .map((n) => n.text);
  return enterWall(el, (mountWorld, builtIn, revoke, remembered) => {
    const ids = new Set(builtIn.map((g) => g.id));
    const original = new Set(p.gifts.map((g) => g.id));
    return mountWorld(el, {
      builtIn: [...ids],
      revoke,
      remembered,
      start: start || "wall",
      today: day,
      occasion:
        special ||
        (conditionsNow.includes("13:14")
          ? "13:14 · 今天也偏爱你"
          : returning
            ? "好久不见，窗边的位置还在"
            : ""),
      theme: Number(document.body.dataset.theme),
      pose: mood(p, day, new Date().getHours()),
      room: p.room,
      decor: p.decor,
      shelf: p.shelf,
      days: idx.days.size,
      dates: dates(p, day).join(" · "),
      conditions: conditionsNow,
      letters,
      gifts: [...p.gifts, ...builtIn.filter((g) => !original.has(g.id))],
      opened: [
        ...new Set([
          ...p.opened,
          ...(p.wallOpened || []).filter((id) => ids.has(id)),
        ]),
      ],
      secure: protectedBook(),
      paired: !!pair21(),
      months: [...new Set([day.slice(0, 7), ...idx.months.keys()])]
        .sort()
        .reverse(),
      async save(patch) {
        check(el.isConnected, "请重新打开彩蛋墙");
        // Built-in letters stay encrypted in the release, never in a plain book.
        if (patch.gifts)
          patch.gifts = patch.gifts.filter(
            (g) => !ids.has(g.id) || original.has(g.id),
          );
        if (patch.opened) {
          patch.wallOpened = patch.opened.filter((id) => ids.has(id));
          patch.opened = patch.opened.filter(
            (id) => !ids.has(id) || original.has(id),
          );
        }
        const next = checkedProfile({ ...p, ...patch });
        check(!next.gifts.length || protectedBook(), "请先开启本机加密");
        await save({ profile: next });
        p = next;
        render();
      },
      async receive(file, password) {
        check(file.size < 7000000, "礼物过大");
        const data = await read(
          await file.text(),
          password || pair21(),
          true,
          "gift",
        );
        check(
          !data.records.length &&
            data.profile.gifts.length >= 1 &&
            data.profile.gifts.length <= 24,
          "请选择含 1 到 24 封信的礼物文件",
        );
        return data.profile.gifts;
      },
    });
  });
}
export function partition({
  scope,
  out,
  p,
  book,
  modal,
  formPage,
  save,
  finish,
}) {
  const work = scope === "work",
    name = work ? "工作账本" : "私人空间";
  check(work || protectedBook(), "请先开启本机加密");
  const select = ({ plans, closes, ops, sealed18, workMode, ...personal }) =>
    work ? { plans, closes, ops, sealed18 } : personal;
  formPage(
    (out ? "备份" : "恢复") + name,
    "<p>" +
      (work
        ? "含流水、回收站、票据、日结、封账月份和模板。保留现有私人空间。"
        : "含私信、礼物、纪念日与装扮。保留现有工作账目。") +
      "</p>" +
      (out
        ? ""
        : '<input type="file" name="file" required aria-label="分区备份">') +
      passwordField21(out),
    out ? "生成加密备份" : "核对分区",
    async (v, form) => {
      v.password = out
        ? await outputKey21(v.password, v.repeat21)
        : v.password || fileKey21();
      if (out) {
        try {
          ensureBackupFits(work ? book.records : [], checkedProfile(select(p)));
        } catch {
          throw Error("分区超过单文件容量，请改用数据保险箱的完整分卷备份");
        }
        const data = await backup(
          work ? book.records : [],
          v.password,
          checkedProfile(select(p)),
          scope,
        );
        const proof = await read(data, v.password, true, scope);
        check(
          JSON.stringify(proof.records) ===
            JSON.stringify(work ? book.records : []) &&
            JSON.stringify(select(proof.profile)) === JSON.stringify(select(p)),
        );
        if (!form.isConnected) return;
        const url = URL.createObjectURL(
          new Blob([data], { type: "application/octet-stream" }),
        );
        modal(
          "已核对" + name,
          '<a class="primary" href="' +
            url +
            '" download="' +
            name +
            "-" +
            today() +
            ".xy" +
            scope +
            '">下载' +
            name +
            "备份</a>",
        );
        $("dialog").addEventListener("close", () => URL.revokeObjectURL(url), {
          once: true,
        });
      } else {
        check(v.file.size <= 50 * 1024 * 1024, "文件超过 50 MB");
        const data = await read(await v.file.text(), v.password, true, scope);
        if (!form.isConnected) return;
        const counts = work
          ? data.records.length +
            " 笔（含回收站），" +
            Object.keys(data.profile.closes).length +
            " 天日结"
          : data.profile.notes.length +
            " 封私信，" +
            data.profile.gifts.length +
            " 份礼物";
        formPage(
          "确认恢复" + name,
          "<p>" +
            esc(counts) +
            "。将覆盖本机" +
            name +
            "，保留恢复前副本。</p>",
          "确认覆盖" + name,
          async () => {
            await save(
              {
                ...(work ? { records: data.records } : {}),
                profile: checkedProfile({ ...p, ...select(data.profile) }),
                previous: true,
              },
              true,
              "partition",
            );
            finish("已恢复" + name);
          },
        );
      }
    },
  );
}
