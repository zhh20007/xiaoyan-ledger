import {
  screenshotGroups,
  inspectLines,
  fingerprint,
  similar,
} from "./scan16.js";
import { hydrate, draftSnapshot, writeDraft, scanForRetry } from "./storage.js";
import { suggest } from "./assistant.js";
import { receipt } from "./receipt.js";
import { check, cents, kinds } from "./ledger.js";
import { ticketDraft } from "./ticket.js";
import { recognize, duplicate, parseLines } from "./tools.js";
import { celebrate } from "./companion.js";
import I from "./icons.js";
import { btn, field, esc, shift, today, $ } from "./ui.js";
const failedScan = "读取失败，请手填或移除此笔";
async function scanEntry(image, file, index, signal) {
  let result = {};
  if (image) {
    const blob =
      file ||
      new Blob(
        [Uint8Array.from(atob(image.split(",")[1]), (x) => x.charCodeAt(0))],
        { type: "image/jpeg" },
      );
    result = await recognize(blob, () => {}, null, signal).catch(() => ({}));
  }
  if (signal.aborted) return;
  const text = result.text?.trim() || "";
  return {
    ...ticketDraft(text),
    scanFailed: !text,
    line:
      "第 " +
      (index + 1) +
      " 张 · " +
      (result.quality || "") +
      (text || failedScan),
    print16: image ? await fingerprint(image).catch(() => "") : "",
  };
}
export function createIntake({
  modal,
  formPage,
  onClear,
  save,
  finish,
  current,
  saved,
  toast,
}) {
  let drafts = [],
    single,
    queueId,
    queueVersion;
  function smart() {
    queueId = queueVersion = null;
    modal(
      "一句话记账",
      '<p>可以用键盘上的麦克风口述，或一次选 1 至 30 张票据。照片仅在本机识别。系统听写可能联网。</p><textarea id="sentence" placeholder="今天微信收了物业费1200，现金收了停车费300，买办公用品花了85"></textarea><label class="upload">' +
        I.upload +
        ' 拍照或选择票据<input type="file" accept="image/*" id="photo" multiple></label><button type="button" hidden id="pause16">暂停队列</button><div id="lines16"></div><p id="scanning" role="status"></p><img hidden id="ticketPreview" alt="票据原图"><button hidden class="secondary" type="button" id="original151">用未裁剪原图重识别</button><button hidden type="button" id="turnPhoto">顺时针转 90° 重识别</button><button hidden type="button" id="resetPhoto">返回文字输入</button>' +
        btn("parse", "拆成待确认账目", "primary") +
        '<button type="button" class="secondary" hidden id="resume16">继续上次批量识票</button><button type="button" class="text" hidden id="drop16">清除批量草稿</button>',
    );
    const el = $("#sentence"),
      status = $("#scanning");
    const parse = $("[data-a=parse]"),
      photo = $("#photo"),
      rotate = $("#turnPhoto"),
      reset = $("#resetPhoto"),
      original = $("#original151"),
      preview = $("#ticketPreview");
    const pause = $("#pause16");
    let paused = false;
    pause.onclick = () => {
      paused = !paused;
      pause.textContent = paused ? "继续识别" : "暂停队列";
    };
    let file,
      task,
      url,
      adjusted,
      useOriginal = false,
      angle = 0,
      typed = "";
    onClear(() => {
      task?.abort();
      single = null;
      if (adjusted) URL.revokeObjectURL(adjusted);
      if (url) URL.revokeObjectURL(url);
    });
    async function read(rotation) {
      task?.abort();
      task = new AbortController();
      const { signal } = task;
      if (adjusted) {
        URL.revokeObjectURL(adjusted);
        adjusted = null;
      }
      if (url) preview.src = url;
      $("#lines16").replaceChildren();
      original.hidden = true;
      el.value = "";
      el.placeholder = "可对照照片修改识别文字";
      el.dataset.receipt = "yes";
      parse.textContent = "核对这张票据";
      el.disabled = parse.disabled = rotate.disabled = true;
      reset.hidden = false;
      status.textContent = "正在本机识别，请稍等…";
      try {
        const result = await recognize(
          file,
          (n) => {
            if (!signal.aborted) status.textContent = "识别中 " + n + "%";
          },
          rotation,
          signal,
          useOriginal,
        );
        if (signal.aborted) return;
        if (result.adjusted) {
          adjusted = URL.createObjectURL(result.adjusted);
          preview.src = adjusted;
          original.hidden = false;
        }
        const splitPreview = async (groups) => {
          try {
            const photo = await receipt(file);
            await hydrate(current().records);
            if (signal.aborted || !preview.isConnected) return;
            drafts = groups.map((text) => {
              const d = ticketDraft(text);
              const hit = text.match(
                /(?:^|[^\d])(?:¥\s*)?([+−-])\s*¥?\s*((?:\d{1,3}(?:,\d{3})+|\d{1,8})\.\d{2})\s*元?$/m,
              );
              if (
                hit &&
                !d.blocked &&
                text
                  .split("\n")
                  .filter((line) =>
                    /[+−-]\s*¥?\s*[\d,]+\.\d{2}\s*元?$/.test(line),
                  ).length === 1 &&
                !/失败|退款|取消|撤|待付|待收|未支付|退还|余额|优惠|冲红|关闭|转账中|待确认/.test(
                  text,
                ) &&
                !d.refund &&
                !d.amount &&
                !/收款成功|支付成功|实付|实收|金额|付款成功/.test(text)
              ) {
                d.amount = hit[2].replaceAll(",", "");
                d.type = hit[1] === "+" ? "income" : "expense";
              }
              return {
                ...d,
                line: (d.blocked ? d.line + " · " : "") + text,
                photo,
                fromScreen: true,
              };
            });
            review();
          } catch (e) {
            toast(e.message);
          }
        };
        inspectLines(result, $("#lines16"), preview.src, splitPreview);
        const auto = document.createElement("button");
        auto.type = "button";
        auto.className = "secondary";
        auto.id = "screen17";
        const updateSplit = () => {
          const groups = screenshotGroups(el.value);
          auto.hidden = !groups.length;
          auto.textContent =
            "发现 " + groups.length + " 笔可能的交易 · 逐笔核对";
          auto.onclick = () => splitPreview(groups);
        };
        $("#lines16").prepend(auto);
        el.oninput = updateSplit;
        angle = result.rotation;
        el.value = result.text;
        updateSplit();
        rotate.hidden = result.engine !== "PP-OCRv4";
        status.textContent =
          (result.quality || "") +
          (result.engine === "Tesseract" ? "兼容模式 · " : "") +
          (result.text
            ? "请核对原文。默认按一笔处理，多笔截图可按上方建议或手动拆分。"
            : "未识别到文字，请旋转、重拍或手填。");
      } catch (e) {
        if (signal.aborted) return;
        status.textContent =
          file.size >= 24000000
            ? "请选择 24 MB 以内的票据图片"
            : "无法识别，请裁剪至单张票据、重拍或手动输入。";
      } finally {
        if (!signal.aborted)
          el.disabled = parse.disabled = rotate.disabled = false;
      }
    }
    const resume = $("#resume16"),
      drop = $("#drop16");
    let shownVersion;
    draftSnapshot("scanDraft")
      .then(({ data, raw }) => {
        if (data && resume.isConnected) {
          shownVersion = raw;
          resume.hidden = drop.hidden = false;
        }
      })
      .catch(() => toast("请检查批量草稿"));
    drop.onclick = async () => {
      if (confirm("只清除尚未入账的批量识票草稿？"))
        try {
          await writeDraft(null, current().revision, "scanDraft", shownVersion);
          resume.hidden = drop.hidden = true;
        } catch (e) {
          toast(e.message);
        }
    };
    resume.onclick = () => batch();
    async function batch(files) {
      task?.abort();
      task = new AbortController();
      const { signal } = task;
      el.disabled =
        parse.disabled =
        rotate.disabled =
        photo.disabled =
        resume.disabled =
        drop.disabled =
          true;
      reset.hidden = false;
      try {
        let { data: q, raw: version } = await draftSnapshot("scanDraft");
        if (signal.aborted) return;
        if (files) {
          if (q && !confirm("新批次将替换上次未完成的识别草稿，继续吗？")) {
            smart();
            return;
          }
          const images = [];
          for (const [i, file] of files.entries()) {
            if (signal.aborted) return;
            status.textContent = "准备图片 " + (i + 1) + " / " + files.length;
            images.push(await receipt(file).catch(() => ""));
          }
          q = { images, entries: [], id: crypto.randomUUID() };
          if (signal.aborted) return;
          version = await writeDraft(
            q,
            current().revision,
            "scanDraft",
            version,
          );
        }
        check(q, "未找到批量草稿");
        pause.hidden = false;
        for (let i = q.entries.length; i < q.images.length; i++) {
          while (paused && !signal.aborted)
            await new Promise((done) => setTimeout(done, 180));
          if (signal.aborted) return;
          status.textContent = "本机识别 " + (i + 1) + " / " + q.images.length;
          const entry = await scanEntry(q.images[i], files?.[i], i, signal);
          if (signal.aborted) return;
          q.entries.push(entry);
          version = await writeDraft(
            q,
            current().revision,
            "scanDraft",
            version,
          );
        }
        await hydrate(current().records);
        if (signal.aborted) return;
        queueId = q.id;
        queueVersion = version;
        drafts = q.entries.map((e, i) => ({
          ...e,
          photo: q.images[i],
          scanIndex: i,
        }));
        review();
      } catch (e) {
        if (!signal.aborted) {
          status.textContent = e.message;
          el.disabled =
            parse.disabled =
            photo.disabled =
            resume.disabled =
            drop.disabled =
              false;
        }
      }
    }
    photo.onchange = () => {
      if (photo.files.length > 1) {
        const files = [...photo.files];
        photo.value = "";
        if (files.length > 30) return toast("每次最多 30 张");
        batch(files);
        return;
      }
      const chosen = photo.files[0];
      if (!chosen) return;
      if (!file) typed = el.value;
      single = chosen;
      file = chosen;
      photo.value = "";
      if (adjusted) URL.revokeObjectURL(adjusted);
      if (url) URL.revokeObjectURL(url);
      preview.hidden = file.size >= 24000000;
      if (!preview.hidden) preview.src = url = URL.createObjectURL(file);
      useOriginal = false;
      angle = 0;
      rotate.hidden = true;
      read(null);
    };
    original.onclick = () => {
      useOriginal = true;
      read(null);
    };
    rotate.onclick = () => read((angle + 90) % 360);
    reset.onclick = () => {
      smart();
      $("#sentence").value = typed;
    };
  }
  function editedDrafts() {
    const values = Object.fromEntries(new FormData($("#sheet")));
    return drafts.map((d, i) => ({
      ...d,
      item: values["i" + i],
      method: values["m" + i],
      type: values["k" + i] || "",
      date: values["d" + i],
      time: values["t" + i] ?? d.time,
      amount: values["n" + i],
    }));
  }
  function review() {
    const photos = new Set();
    if (drafts.some((d) => d.photo))
      for (const r of current().records)
        if (r.photo) {
          photos.add(r.photo);
          for (const x of r.morePhotos || []) photos.add(x);
        }
    const seen = drafts.map((d) => {
      if (!d.photo) return false;
      const same =
        photos.has(d.photo) ||
        (!!d.print16 &&
          current().records.some(
            (x) => x.photo && similar(d.print16, x.print16),
          ));
      if (!d.fromScreen) photos.add(d.photo);
      return same;
    });
    const options = (k) =>
      Object.entries(kinds)
        .map(
          ([v, l]) =>
            '<option value="' +
            v +
            '" ' +
            (k === v ? "selected" : "") +
            ">" +
            l +
            "</option>",
        )
        .join("");
    formPage(
      "逐笔核对",
      "<p>请确认每笔方向、金额和日期。退押金请回原押金操作。</p>" +
        drafts
          .map(
            (d, i) =>
              '<section class="draft ' +
              (d.unclear ? "check15" : "") +
              '">' +
              (d.photo
                ? '<details class="source151" open><summary>原票 · ' +
                  (i + 1) +
                  " / " +
                  drafts.length +
                  '</summary><img loading="lazy" alt="原票 ' +
                  (i + 1) +
                  '" src="' +
                  esc(d.photo) +
                  '"></details>' +
                  (d.prices?.length
                    ? '<div class="prices151">' +
                      d.prices
                        .map(
                          (p) =>
                            "<span>" +
                            esc(p.label) +
                            " ¥" +
                            esc(p.amount) +
                            "</span>",
                        )
                        .join("") +
                      "</div>"
                    : "")
                : "") +
              "<small>" +
              (d.receipt ? "票据 · " : "原文 · ") +
              esc(d.line) +
              (d.learned ? " · 按过往同名账目推荐" : "") +
              (seen[i] ? " · 已出现相同照片或相似票据，请核对" : "") +
              "</small>" +
              (queueId && (d.scanFailed ?? d.line?.endsWith(failedScan))
                ? (d.photo
                    ? '<button type="button" class="secondary" data-retry="' +
                      i +
                      '">只重识别这张</button>'
                    : "") +
                  '<label class="upload">重新选图识别这张<input type="file" accept="image/*" data-replace="' +
                  i +
                  '"></label><p role="status"></p>'
                : "") +
              (d.refund
                ? "<p>疑似退押金，请移除这行并从押金管理的原账退款。</p>"
                : d.unclear
                  ? "<p>请核对" +
                    [
                      !d.amount ? "金额" : "",
                      !d.type ? "方向" : "",
                      !d.date ? "日期" : "",
                      d.method === "未标注" ? "收付方式" : "",
                      d.item === "其他" ? "事项" : "",
                    ]
                      .filter(Boolean)
                      .join("、") +
                    "，确认后保存。</p>"
                  : "") +
              '<div class="pair"><select name="k' +
              i +
              '" aria-label="方向" required>' +
              (d.type
                ? ""
                : '<option value="" selected disabled>请选择方向</option>') +
              options(d.type) +
              "</select>" +
              field(
                "金额",
                "n" + i,
                d.amount,
                "text",
                'inputmode="decimal" required',
              ) +
              '</div><div class="pair">' +
              field("事项", "i" + i, d.item, "text", "required") +
              field(
                "方式",
                "m" + i,
                d.method,
                "text",
                d.split?.length ? "readonly" : "required",
              ) +
              (d.split?.length
                ? "<p>" +
                  esc(
                    d.split
                      .map((x) => x.method + " " + (x.fen / 100).toFixed(2))
                      .join(" · "),
                  ) +
                  "</p>"
                : "") +
              "</div>" +
              field("日期", "d" + i, d.date, "date", "required") +
              (d.receipt
                ? field(
                    "交易时间 · 留空使用当前时间",
                    "t" + i,
                    d.time || "",
                    "time",
                  )
                : "") +
              (d.fromScreen
                ? '<label class="confirm17"><input type="checkbox" required name="checked' +
                  i +
                  '">已对照原图核实第 ' +
                  (i + 1) +
                  " 笔</label>"
                : "") +
              btn("omit:" + i, "移除这行", "text") +
              "</section>",
          )
          .join(""),
      "确认保存 " + drafts.length + " 笔",
      async (v) => {
        const next = [...current().records];
        let repeated = false;
        drafts.forEach((d, i) => {
          check(
            !d.refund || v["k" + i] !== "deposit",
            "退押金请从原押金操作，不能作为新增暂收保存",
          );
          const entry = {
            id: crypto.randomUUID(),
            ...(d.photo
              ? { photo: d.photo, ...(d.print16 ? { print16: d.print16 } : {}) }
              : {}),
            type: v["k" + i],
            item: v["i" + i].trim(),
            fen: cents(v["n" + i]),
            date: v["d" + i],
            time:
              (d.receipt ? v["t" + i] : d.time) ||
              new Date().toTimeString().slice(0, 5),
            ...(d.reference ? { reference: d.reference } : {}),
            method: v["m" + i].trim(),
            note: "",
            parent: "",
            split: d.split || [],
            deleted: false,
            stamp: Date.now(),
          };
          check(entry.fen > 0, "请输入正数金额");
          if (duplicate(next, entry)) repeated = true;
          next.push(entry);
        });
        if (
          seen.some(Boolean) &&
          !confirm("有重复的票据照片，请确认没有重复入账。仍要保存吗？")
        )
          return;
        if (
          !seen.some(Boolean) &&
          repeated &&
          !confirm("发现相同账目，仍要保存吗？")
        )
          return;
        await save(
          { records: next },
          false,
          null,
          queueId ? ["scanDraft", queueVersion] : null,
        );
        queueId = queueVersion = null;
        saved(next.at(-1).date);
        drafts = [];
        finish("已记好");
        celebrate(current().profile || {});
      },
    );
    if (queueId) {
      const form = $("#sheet"),
        controller = new AbortController(),
        { signal } = controller;
      onClear(() => controller.abort());
      let busy = false;
      form.addEventListener(
        "submit",
        (e) => {
          if (busy) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
        },
        true,
      );
      async function retry(control, i, file) {
        if (busy) return;
        const edited = editedDrafts(),
          original = drafts[i],
          index = original.scanIndex;
        const status = control.closest(".draft").querySelector("[role=status]");
        const controls = [...form.elements].filter((c) => !c.disabled);
        busy = true;
        controls.forEach((c) => (c.disabled = true));
        status.textContent = "正在本机重识别，请稍候…";
        try {
          const { data: q, raw } = await scanForRetry(queueId, queueVersion);
          check(
            q.images[index] === original.photo &&
              q.entries[index]?.line === original.line,
            "这张票据已更新，请重新打开核对",
          );
          const image = file ? await receipt(file) : original.photo;
          if (signal.aborted) return;
          const entry = await scanEntry(image, file, index, signal);
          if (signal.aborted) return;
          const text = !entry.scanFailed;
          check(
            text || !original.photo,
            "未识别到文字，已保留原票，请换图或手填",
          );
          const next = { ...entry, photo: image, scanIndex: index };
          for (const key of [
            "item",
            "method",
            "amount",
            "date",
            "time",
            "type",
          ])
            if (edited[i][key] !== (q.entries[index][key] ?? ""))
              next[key] = edited[i][key];
          q.entries[index] = entry;
          q.images[index] = image;
          if (signal.aborted) return;
          const nextVersion = await writeDraft(
            q,
            current().revision,
            "scanDraft",
            raw,
          );
          if (signal.aborted) return;
          queueVersion = nextVersion;
          edited[i] = next;
          drafts = edited;
          review();
          const target = $("#sheet").querySelectorAll(".draft")[i];
          target.scrollIntoView({ block: "start" });
          toast(text ? "已重新识别，请核对后保存" : "已保留新图，请手填或重试");
        } catch (e) {
          if (!signal.aborted)
            status.textContent = e.message || "重试失败，请换图或手填";
        } finally {
          busy = false;
          controls.forEach((c) => (c.disabled = false));
        }
      }
      for (const control of form.querySelectorAll("[data-retry]"))
        control.onclick = () => retry(control, +control.dataset.retry);
      for (const control of form.querySelectorAll("[data-replace]"))
        control.onchange = () => {
          const file = control.files[0];
          control.value = "";
          if (file) retry(control, +control.dataset.replace, file);
        };
    }
    drafts.forEach((d, i) => {
      if (!d.receipt) return;
      if (d.fromScreen) {
        const ack = $("#sheet").elements.namedItem("checked" + i);
        ack.closest(".draft").addEventListener("input", (e) => {
          if (e.target !== ack) ack.checked = false;
        });
      }
      for (const [key, missing] of Object.entries({
        n: !d.amount,
        k: !d.type,
        d: !d.date,
        i: d.item === "其他",
        m: d.method === "未标注",
      })) {
        if (!missing) continue;
        const control = $("#sheet").elements.namedItem(key + i);
        control.classList.add("verify151");
        control.addEventListener(
          "input",
          () => control.classList.remove("verify151"),
          { once: true },
        );
      }
    });
  }
  async function handle(a, v) {
    switch (a) {
      case "parse":
        drafts = $("#sentence").dataset.receipt
          ? [ticketDraft($("#sentence").value)]
          : parseLines($("#sentence").value, today(), shift(today(), -1)).map(
              (d) => suggest(d, current().records),
            );
        if (single && drafts[0]?.receipt) {
          try {
            drafts[0].photo = await receipt(single);
            drafts[0].print16 = await fingerprint(drafts[0].photo).catch(
              () => "",
            );
          } catch {
            if (!confirm("这张图片无法压缩，继续仅保存账目吗？")) return;
          }
          if (!$("#sentence")) return;
        }
        check(drafts.length && drafts.length <= 50, "请输入 1 到 50 条记录");
        return review();
      case "omit": {
        drafts = editedDrafts().filter((d, i) => i !== +v);
        return drafts.length ? review() : smart();
      }
    }
  }
  return {
    smart,
    handle,
    review(entries) {
      queueId = queueVersion = null;
      drafts = entries;
      return review();
    },
    discard() {
      queueId = queueVersion = null;
      drafts = [];
      single = null;
    },
  };
}
