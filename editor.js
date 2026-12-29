import { favorites } from "./smart17.js";
import { hydrate, writeDraft } from "./storage.js";
import { receipt } from "./receipt.js";
import I from "./icons.js";
import { check, cents, kinds } from "./ledger.js";
import { calculate, duplicate } from "./tools.js";
import { celebrate } from "./companion.js";
import { field, $, today, esc, amount, icon, btn, tabs } from "./ui.js";
export function editEntry(
  {
    book,
    again,
    profile,
    classic,
    rows,
    date,
    idx,
    remaining,
    modal,
    run,
    saveEntry,
    savedDate,
    finish,
    toast,
  },
  ...args
) {
  function editor(type = "income", r = null, parent = null, seed = null) {
    const currentPlan = seed?.plan || r?.plan;
    const editing = !!r;
    const busy = !!seed?.busy;
    const session = seed?.resume ? null : seed?.session;
    if (seed)
      r = {
        ...seed,
        time: seed.resume ? seed.time : new Date().toTimeString().slice(0, 5),
        date: seed.date || today(),
        split: seed.split || [],
        note: seed.note || "",
        id: undefined,
      };

    let locked = !!(parent || r?.parent || r?.fen < 0);
    const part = r?.split || [];
    let limit = parent ? remaining(parent) : 0;
    let initialDate = parent && parent.date > date ? parent.date : date;
    modal(
      parent
        ? "退还押金"
        : editing
          ? "编辑账目"
          : busy
            ? "忙碌模式 · 连续记账"
            : initialDate === today()
              ? "记一笔"
              : "记一笔 · " + initialDate,
      '<form id="editor">' +
        (!locked && !editing && !busy
          ? '<div class="exports">' +
            btn("smart", I.sparkles + " 一句话 / 票据") +
            btn("plans", I["calendar-days"] + " 常用模板") +
            "</div>"
          : "") +
        (locked ? "<p>退款会从暂收中扣除</p>" : tabs("kind", kinds, type)) +
        '<label class="cash">金额（元）<input aria-label="金额" required name="amount" inputmode="decimal" placeholder="0.00" value="' +
        (r
          ? esc(seed?.raw ?? (r.fen ? amount(r.fen) : ""))
          : parent
            ? amount(limit)
            : "") +
        '"></label><label>事项<input required name="item" maxlength="100" placeholder="选择或输入事项" value="' +
        esc(r?.item || parent?.item || "") +
        '"></label><div class="chips" id="items"></div><label>收付方式<input name="method" placeholder="请选择实际渠道" required maxlength="60" value="' +
        esc(
          part.length || parent?.split.length
            ? ""
            : (r?.method ?? parent?.method ?? methods[0]),
        ) +
        '"></label><div class="chips">' +
        methods.map((m) => btn("method:" + m, m)).join("") +
        "</div><details " +
        (part.length ? "open" : "") +
        '><summary>拆分收付方式</summary><div id="parts"></div>' +
        btn("part", "＋ 添加拆分", "text") +
        btn("pair17", "微信 + 现金", "text") +
        btn("fill17", "补齐最后一笔", "text") +
        '<small id="balance17" role="status"></small>' +
        '</details><div class="pair"><label>日期<input type="date" required name="date" value="' +
        esc(r?.date || initialDate) +
        '"></label><label>时间<input type="time" name="time" value="' +
        esc(r ? r.time.slice(0, 5) : new Date().toTimeString().slice(0, 5)) +
        '"></label></div><label>备注<input name="note" placeholder="选填" value="' +
        esc(r?.note || "") +
        '"></label><label>票据照片 · 一次可选 4 张，新选会替换整组<input multiple type="file" accept="image/*" name="receipt"></label>' +
        (editing && r.photo
          ? '<label>已有票据，选择新图可替换<select name="removePhoto"><option value="">保留</option><option value="yes">移除</option></select></label>'
          : "") +
        "<details " +
        (r?.party || r?.reference || r?.dueDate ? "open" : "") +
        "><summary>业务对象、编号与到期日</summary>" +
        field(
          "房号 / 客户简称",
          "party",
          r?.party || "",
          "text",
          'maxlength="100"',
        ) +
        field(
          "车牌 / 票号 / 收费月份",
          "reference",
          r?.reference || "",
          "text",
          'maxlength="100"',
        ) +
        field(
          "自定义字段名",
          "fieldName",
          r?.fieldName || "",
          "text",
          'maxlength="40"',
        ) +
        field(
          "字段内容",
          "fieldValue",
          r?.fieldValue || "",
          "text",
          'maxlength="120"',
        ) +
        field("跟进日期", "dueDate", r?.dueDate || "", "date") +
        "</details>" +
        (!editing && !locked && !seed?.refundOf && !seed?.obligation
          ? '<small id="draft16" role="status">自动暂存文字和金额，照片请重新选择</small>'
          : "") +
        '<footer><button class="primary">保存</button>' +
        (!editing && !locked && !seed?.obligation && !seed?.refundOf
          ? '<button value="more" class="secondary">保存并继续</button>'
          : "") +
        "</footer></form>",
    );
    const f = $("#editor");
    if (busy) f.classList.add("busy17");
    const control = (name) => f.elements.namedItem(name);
    if (session && !book.hide) {
      const summary = document.createElement("div");
      summary.id = "session184";
      summary.className = "chips";
      const totals = Object.entries(kinds)
        .filter(([key]) => session[key])
        .map(([key, label]) => label + " " + amount(session[key]));
      summary.innerHTML =
        '<small role="status">本轮已保存 ' +
        esc(session.count) +
        " 笔 · " +
        totals.join(" · ") +
        "</small>" +
        btn("same184", "填上笔金额 ¥" + amount(session.last), "secondary");
      f.querySelector(".cash").before(summary);
    }
    const notice = document.createElement("small");
    notice.id = "notice17";
    notice.setAttribute("role", "status");
    f.querySelector("footer").before(notice);
    let suggestions = [];
    const guesses = document.createElement("div");
    guesses.className = "chips guesses17";
    f.querySelector(".cash").before(guesses);
    function predict() {
      if (book.hide || editing || locked || seed?.related || seed?.plan) return;
      // The list is newest first. Bound the suggestion work when opening the keypad.
      suggestions = favorites(
        rows.slice(0, 3000),
        control("date").value,
        type,
        control("time").value,
      ).slice(0, 3);
      guesses.innerHTML = suggestions
        .map((x, i) =>
          btn(
            "guess17:" + i,
            esc(x.item + " · " + x.method + " ¥" + amount(x.fen)),
            "",
            escLabel(x),
          ),
        )
        .join("");
    }
    function escLabel(x) {
      return (
        "按最近 3000 笔填入 " +
        x.item +
        " " +
        x.method +
        " " +
        amount(x.fen) +
        " 元，历史 " +
        x.count +
        " 次"
      );
    }
    function change(k) {
      type = k;
      predict();
      $("#items").innerHTML = [
        ...new Set([
          ...(book.hide ? [] : idx.popular)
            .filter((p) => p.type === k)
            .slice(0, 3)
            .map((p) => p.item),
          ...categories[k],
        ]),
      ]
        .map((s) => btn("item:" + s, esc(s)))
        .join("");
      f.querySelectorAll(".tabs button").forEach((b) =>
        b.classList.toggle("active", b.dataset.a === "kind:" + k),
      );
    }
    change(type);
    keypad(f, busy);
    const status = f.querySelector("#draft16");
    let pending = Promise.resolve();
    let draftVersion = seed?.draftVersion || null;
    let occupied = false;
    function suggestAmounts() {
      if (book.hide) return;
      const item = control("item").value;
      const seen = new Set();
      if (item)
        for (const x of rows) {
          if (x.type === type && x.item === item && x.fen > 0)
            seen.add(amount(x.fen));
          if (seen.size === 4) break;
        }
      const values = [...seen];
      f.querySelector(".amounts16").innerHTML = values
        .map((n) => btn("amount16:" + n, "¥" + n))
        .join("");
    }
    f.querySelector(".keypad").after(
      Object.assign(document.createElement("div"), {
        className: "chips amounts16",
      }),
    );
    suggestAmounts();
    const capture = () => {
      if (!status || !f.isConnected || occupied) return;
      const v = Object.fromEntries(new FormData(f));
      const draft = {
        type,
        raw: v.amount,
        item: v.item,
        method: v.method,
        note: v.note,
        date: v.date,
        time: v.time,
        party: v.party,
        reference: v.reference,
        dueDate: v.dueDate,
        fieldName: v.fieldName,
        fieldValue: v.fieldValue,
        cycle: seed?.cycle || "",
        plan: currentPlan,
        parts: [...f.querySelectorAll("#parts .pair")].map((el) => [
          el.children[0].value,
          el.children[1].value,
        ]),
      };
      status.textContent = "暂存中…";
      pending = pending.then(async () => {
        if (occupied) return;
        try {
          draftVersion = await writeDraft(
            draft,
            book.revision,
            "entryDraft",
            draftVersion,
          );
          status.textContent = "已暂存 · 照片需重选";
        } catch (error) {
          if (error.name === "DraftConflict") {
            occupied = true;
            status.textContent = draftVersion
              ? "草稿已变动，本页未暂存，请重新核对草稿"
              : "已有其他草稿，本笔未暂存，可直接保存入账";
          } else status.textContent = "暂存失败，请保留本页并核对其他窗口";
        }
      });
    };
    const parts = () => [...f.querySelectorAll("#parts .pair")];
    function remainder(list) {
      return (
        calculate(control("amount").value) -
        list.reduce((n, x) => n + cents(x.children[1].value), 0)
      );
    }
    function preview() {
      const list = parts();
      const repeat = f.querySelector('[data-a="same184"]');
      if (repeat) repeat.disabled = !!control("amount").value.trim();
      const hint = f.querySelector("#balance17");
      f.querySelector('[data-a="pair17"]').disabled = !!list.length;
      f.querySelector('[data-a="fill17"]').disabled = list.length < 2;
      guesses.hidden = !!list.length;
      hint.textContent = "";
      notice.textContent = "";
      try {
        const fen = calculate(control("amount").value);
        if (list.length) {
          const left = remainder(list);
          hint.textContent = left
            ? (left > 0 ? "还差 ¥" : "超出 ¥") + amount(left)
            : "拆分合计正确";
        }
        const method = list.length
          ? list.map((x) => x.children[0].value.trim()).join(" + ")
          : control("method").value.trim();
        if (
          !book.hide &&
          fen > 0 &&
          duplicate(idx.days.get(control("date").value) || [], {
            id: r?.id,
            type,
            fen: locked ? -fen : fen,
            date: control("date").value,
            item: control("item").value.trim(),
            method,
          })
        )
          notice.textContent =
            "当天已有同事项、金额和渠道的账目，保存前请核对。";
      } catch {
        if (list.length) hint.textContent = "请填写总额及各渠道金额";
      }
    }
    f.addEventListener("input", (e) => {
      if (["time", "date"].includes(e.target.name)) predict();
      if (e.target.name === "item") suggestAmounts();
      preview();
      capture();
    });
    f.addEventListener("click", (e) => {
      if (e.target.closest("button[data-a]")) queueMicrotask(capture);
    });

    function syncMethod() {
      const splitMode = !!$("#parts .pair");
      const method = f.elements.namedItem("method");
      method.required = !splitMode;
      method.disabled = splitMode;
      method.placeholder = splitMode ? "按下方拆分渠道入账" : "请选择实际渠道";
      for (const button of f.querySelectorAll('[data-a^="method:"]'))
        button.disabled = splitMode;
    }
    function add(p) {
      $("#parts").insertAdjacentHTML(
        "beforeend",
        '<div class="pair"><input aria-label="拆分方式" required placeholder="方式" value="' +
          esc(p?.method || "") +
          '"><input aria-label="拆分金额" required inputmode="decimal" placeholder="金额" value="' +
          (p ? amount(p.fen) : "") +
          '">' +
          icon("remove", "x", "移除拆分") +
          "</div>",
      );
    }
    part.forEach(add);
    for (const [method, n] of seed?.parts || []) {
      add({ method, fen: 0 });
      $("#parts").lastElementChild.children[1].value = n;
      $("#parts").closest("details").open = true;
    }
    syncMethod();
    preview();
    let chosen = seed?.method !== undefined;
    f.elements.namedItem("method").oninput = () => (chosen = true);
    f.onclick = (e) => {
      let b = e.target.closest("button");
      if (!b?.dataset.a) return;
      let [a, ...segments] = b.dataset.a.split(":");
      const v = segments.join(":");
      if (a === "same184" && session && !book.hide)
        control("amount").value = amount(session.last);
      if (a === "guess17") {
        const x = suggestions[+v];
        if (!x || parts().length) return;
        chosen = true;
        control("amount").value = amount(x.fen);
        control("item").value = x.item;
        control("method").value = x.method;
        f.querySelectorAll('[data-a^="method:"],[data-a^="item:"]').forEach(
          (el) =>
            el.classList.toggle(
              "choice",
              ["item:" + x.item, "method:" + x.method].includes(el.dataset.a),
            ),
        );
        suggestAmounts();
      }
      if (a === "pair17" && !parts().length) {
        for (const method of ["微信", "现金"]) {
          add({ method, fen: 0 });
          parts().at(-1).children[1].value = "";
        }
        syncMethod();
      }
      if (a === "fill17" && parts().length >= 2) {
        try {
          const list = parts(),
            last = list.pop();
          const n = remainder(list);
          check(n > 0, "请检查总额和已拆分金额");
          last.children[1].value = amount(n);
        } catch (e) {
          toast(e.message);
        }
      }
      if (a === "method") chosen = true;
      if (!book.hide && a === "item" && !chosen && !editing && !locked) {
        const common = idx.popular.find((p) => p.type === type && p.item === v);
        if (common?.method)
          f.elements.namedItem("method").value = common.method;
      }
      if (a === "kind") {
        change(v);
        f.elements.namedItem("item").value = "";
      }
      if (["item", "method"].includes(a)) {
        f.elements.namedItem(a).value = v;
        f.querySelectorAll('[data-a^="' + a + ':"]').forEach((x) =>
          x.classList.toggle("choice", x === b),
        );
      }
      if (a === "item" || a === "kind") suggestAmounts();
      if (a === "amount16") f.elements.namedItem("amount").value = v;
      if (a === "part") add();
      if (a === "remove") b.parentNode.remove();
      if (a === "remove" || a === "part") syncMethod();
      preview();
    };
    f.onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        const v = Object.fromEntries(new FormData(f)),
          sign = locked ? -1 : 1;
        const split = Array.from(f.querySelectorAll("#parts .pair"), (el) => ({
          method: el.children[0].value.trim(),
          fen: sign * cents(el.children[1].value),
        }));
        let fen = calculate(v.amount);
        check(fen > 0, "金额要大于 0");
        const files = [...f.elements.namedItem("receipt").files];
        check(files.length <= 4, "每笔最多 4 张照片");
        const images = [];
        for (const file of files) images.push(await receipt(file));
        if (files.length) await hydrate(rows);
        if (
          new Set(images).size !== images.length ||
          images.some((x) =>
            rows.some(
              (o) =>
                o.id !== r?.id && (o.photo === x || o.morePhotos?.includes(x)),
            ),
          )
        )
          if (!confirm("有相同票据照片，仍要保存吗？")) return;
        if (!files.length && editing && !v.removePhoto && r.photo)
          images.push(r.photo, ...(r.morePhotos || []));
        const [photo, ...morePhotos] = images;
        if (!f.isConnected) return;
        const entry = {
          ...(photo
            ? {
                photo,
                ...(editing && !files.length && r.print16
                  ? { print16: r.print16 }
                  : {}),
              }
            : {}),
          ...(morePhotos.length ? { morePhotos } : {}),
          id: r?.id || crypto.randomUUID(),
          ...(editing || seed?.related
            ? Object.fromEntries(
                ["obligation", "refundOf", "cycle", "group"]
                  .filter((k) => r?.[k])
                  .map((k) => [k, r[k]]),
              )
            : {}),
          ...Object.fromEntries(
            ["party", "reference", "dueDate", "fieldName", "fieldValue"]
              .filter((k) => v[k]?.trim())
              .map((k) => [k, v[k].trim()]),
          ),
          plan: currentPlan,
          type,
          item: v.item.trim(),
          date: v.date,
          time: v.time,
          note: v.note.trim(),
          method: split.length
            ? split.map((p) => p.method).join(" + ")
            : v.method.trim(),
          fen: sign * fen,
          deleted: false,
          parent: parent?.id || r?.parent || "",
          stamp: Date.now(),
          split,
        };
        if (
          duplicate(rows, entry) &&
          !confirm("同日已有相同金额、事项和方式，仍要保存这笔吗？")
        )
          return;
        check(
          !!v.fieldName.trim() === !!v.fieldValue.trim(),
          "请同时填写字段名与内容",
        );
        await pending;
        if ((r?.refundOf || r?.obligation) && r.type !== type)
          throw Error("关联款项不可更改方向");
        await saveEntry(
          entry,
          editing ? r : null,
          status && draftVersion ? ["entryDraft", draftVersion] : null,
        );
        savedDate(v.date);
        finish("已保存");
        celebrate(profile);
        if (
          !profile.quiet &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          navigator.vibrate?.(12);
        if (e.submitter?.value === "more") {
          const next = {
            income: 0,
            expense: 0,
            deposit: 0,
            count: 0,
            ...session,
          };
          next.count++;
          next[type] += entry.fen;
          next.last = entry.fen;
          again(type, null, null, {
            date: v.date,
            item: entry.item,
            method: split.length ? "" : entry.method,
            session: next,
            raw: "",
            busy,
          });
        }
      });
    };
  }
  function keypad(f, busy) {
    const input = f.elements.namedItem("amount");
    input.inputMode = classic && !busy ? "decimal" : "none";
    const pad = document.createElement("div");
    pad.className = "keypad";
    pad.innerHTML = [
      "1",
      "2",
      "3",
      "+",
      "4",
      "5",
      "6",
      "−",
      "7",
      "8",
      "9",
      "⌫",
      ".",
      "0",
      "清空",
      "=",
    ]
      .map((x) => btn("digit:" + x, x))
      .join("");
    input.parentElement.after(pad);
    pad.onclick = (e) => {
      const x = e.target.closest("button")?.textContent;
      if (!x) return;
      try {
        const n = input.value;
        if (x === "=") input.value = (calculate(n) / 100).toFixed(2);
        else if (x === "⌫") input.value = n.slice(0, -1);
        else if (x === "清空") input.value = "";
        else if (n.length < 80)
          input.value = n + (x === "." && (!n || /[+−]$/.test(n)) ? "0." : x);
      } catch (e) {
        toast(e.message);
      }
    };
  }
  const categories = {
    income: ["物业费", "停车费", "租金", "工资", "其他"],
    expense: ["采购", "维修", "水电", "餐饮", "交通", "其他"],
    deposit: ["押金", "保证金", "暂收"],
  };
  const methods = ["微信", "现金", "支付宝", "银行转账", "其他"];

  return editor(...args);
}
