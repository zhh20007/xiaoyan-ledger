import { hydrate } from "./storage.js";
import { suggest } from "./assistant.js";
import { receipt } from "./receipt.js";
import { check, cents, kinds } from "./ledger.js";
import { ticketDraft } from "./ticket.js";
import { recognize, duplicate, parseLines } from "./tools.js";
import { celebrate } from "./companion.js";
import I from "./icons.js";
import { btn, field, esc, shift, today, $ } from "./ui.js";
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
    single;
  function smart() {
    modal(
      "一句话记账",
      '<p>可以用键盘上的麦克风口述，或一次选 1 至 8 张票据。照片仅在本机识别。系统听写可能联网。</p><textarea id="sentence" placeholder="今天微信收了物业费1200，现金收了停车费300，买办公用品花了85"></textarea><label class="upload">' +
        I.upload +
        ' 拍照或选择票据<input type="file" accept="image/*" id="photo" multiple></label><p id="scanning" role="status"></p><img hidden id="ticketPreview" alt="票据原图"><button hidden class="secondary" type="button" id="original151">用未裁剪原图重识别</button><button hidden type="button" id="turnPhoto">顺时针转 90° 重识别</button><button hidden type="button" id="resetPhoto">返回文字输入</button>' +
        btn("parse", "拆成待确认账目", "primary"),
    );
    const el = $("#sentence"),
      status = $("#scanning");
    const parse = $("[data-a=parse]"),
      photo = $("#photo"),
      rotate = $("#turnPhoto"),
      reset = $("#resetPhoto"),
      original = $("#original151"),
      preview = $("#ticketPreview");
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
        angle = result.rotation;
        el.value = result.text;
        rotate.hidden = result.engine !== "PP-OCRv4";
        status.textContent =
          (result.quality || "") +
          (result.engine === "Tesseract" ? "兼容模式 · " : "") +
          (result.text
            ? "请核对原文。每张照片只生成一笔，缺失信息请手填。"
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
    photo.onchange = () => {
      if (photo.files.length > 1) {
        const files = [...photo.files];
        photo.value = "";
        if (files.length > 8) return toast("每次最多 8 张");
        task?.abort();
        task = new AbortController();
        const { signal } = task;
        el.disabled = parse.disabled = rotate.disabled = photo.disabled = true;
        reset.hidden = false;
        (async () => {
          const entries = [];
          for (const [i, f] of files.entries()) {
            status.textContent = "本机识别 " + (i + 1) + " / " + files.length;
            const image = await receipt(f);
            if (signal.aborted) return;
            const result = await recognize(f, () => {}, null, signal).catch(
              () => ({ text: "" }),
            );
            if (signal.aborted) return;
            const draft = ticketDraft(result.text);
            entries.push({
              ...draft,
              photo: image,
              line:
                "第 " +
                (i + 1) +
                " 张 · " +
                (result.quality || "") +
                draft.line,
            });
          }
          await hydrate(current().records);
          if (signal.aborted) return;
          drafts = entries;
          review();
        })().catch((e) => {
          if (!signal.aborted) {
            status.textContent = e.message;
            el.disabled = parse.disabled = photo.disabled = false;
          }
        });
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
      const same = photos.has(d.photo);
      photos.add(d.photo);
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
              (seen[i] ? " · 已出现相同照片，请核对" : "") +
              "</small>" +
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
              field("方式", "m" + i, d.method, "text", "required") +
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
            ...(d.photo ? { photo: d.photo } : {}),
            type: v["k" + i],
            item: v["i" + i].trim(),
            fen: cents(v["n" + i]),
            date: v["d" + i],
            time:
              (d.receipt ? v["t" + i] : d.time) ||
              new Date().toTimeString().slice(0, 5),
            method: v["m" + i].trim(),
            note: "",
            parent: "",
            split: [],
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
        await save({ records: next });
        saved(next.at(-1).date);
        drafts = [];
        finish("已记好");
        celebrate(current().profile || {});
      },
    );
    drafts.forEach((d, i) => {
      if (!d.receipt) return;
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
          } catch {
            if (!confirm("这张图片无法压缩，继续仅保存账目吗？")) return;
          }
          if (!$("#sentence")) return;
        }
        check(drafts.length && drafts.length <= 50, "请输入 1 到 50 条记录");
        return review();
      case "omit": {
        const values = Object.fromEntries(new FormData($("#sheet")));
        drafts = drafts
          .map((d, i) => ({
            ...d,
            item: values["i" + i],
            method: values["m" + i],
            type: values["k" + i],
            date: values["d" + i],
            time: values["t" + i] ?? d.time,
            amount: values["n" + i],
          }))
          .filter((d, i) => i !== +v);
        return drafts.length ? review() : smart();
      }
    }
  }
  return {
    smart,
    handle,
    review(entries) {
      drafts = entries;
      return review();
    },
    discard() {
      drafts = [];
      single = null;
    },
  };
}
