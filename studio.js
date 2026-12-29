import { balanced } from "./work.js";
import I from "./icons.js";
import { cat, dates, names, note, occasion, themes } from "./companion.js";
import { protectedBook } from "./storage.js";
import { btn, line, esc, today, tabs, field } from "./ui.js";
export function companions({
  idx,
  rows,
  profile,
  modal,
  book,
  preferences,
  formPage,
  letterIndex,
}) {
  function studio() {
    const days = idx.days.size;
    const medals = [
      ["初次见面", rows.length > 0],
      ["一周足迹", days >= 7],
      ["三十日记", days >= 30],
      ["百笔小能手", rows.length >= 100],
      [
        "对账达人",
        Object.values(profile.closes).some(balanced) || !!book.balanced,
      ],
      ["守护账本", !!book.baseline],
    ];
    modal(
      "小妍的手账",
      '<div class="studio">' +
        cat(profile.avatar) +
        "<strong>" +
        days +
        " 个记账日 · 陪伴等级 " +
        (1 + Math.floor(Math.sqrt(days))) +
        "</strong><p>" +
        dates(profile, today()).join(" · ") +
        '</p></div><div class="medals">' +
        medals
          .map(
            ([l, v]) =>
              '<div class="' +
              (v ? "won" : "") +
              '">' +
              I[v ? "flower-2" : "lock-keyhole"] +
              l +
              "</div>",
          )
          .join("") +
        "</div>" +
        line("looks", "palette", "小猫装扮与头像") +
        line("letter", "mail", "小妍的信箱") +
        line("special", "heart", "纪念日与私人信件") +
        line("yearbook", "book-heart", "年度回忆册") +
        line(
          "care",
          "heart",
          profile.care ? "关闭忙碌与深夜关怀" : "开启忙碌与深夜关怀",
        ) +
        line("memory", "calendar-days", "本月纪念卡") +
        line(
          "disable",
          "eye",
          profile.hideCat ? "重新显示小猫" : "关闭首页小猫与问候",
        ) +
        line("quiet", "sparkles", profile.quiet ? "开启动画" : "关闭动画"),
    );
  }
  function looks() {
    const choices = (a) =>
      '<div class="costume">' +
      names
        .map((x, i) =>
          btn(
            a + ":" + i,
            cat(i) + "<small>" + x + "</small>",
            profile[a] === i ? "chosen" : "",
          ),
        )
        .join("") +
      "</div>";
    modal(
      "小猫装扮",
      "<h3>首页造型</h3>" +
        btn(
          "pose:-1",
          "跟随时间和节日 " + (profile.pose < 0 ? "✓" : ""),
          "text",
        ) +
        choices("pose") +
        "<h3>我的头像</h3>" +
        choices("avatar"),
    );
  }
  function themePicker() {
    modal(
      "选择手账封面",
      line(
        "seasons",
        "calendar-days",
        "四季自动换装",
        profile.seasons
          ? "已开启 · 选固定主题可关闭"
          : "春樱 · 夏海 · 秋枫 · 冬雪",
      ) +
        '<div class="themes">' +
        themes
          .map((x, i) =>
            btn(
              "skin:" + i,
              cat(i) +
                "<strong>" +
                x +
                (!profile.seasons && profile.theme === i ? " ✓" : "") +
                "</strong>",
              "swatch scene t" + i,
            ),
          )
          .join("") +
        "</div><h3>装饰天气</h3>" +
        tabs(
          "weather",
          { auto: "随主题", sun: "晴光", rain: "细雨", snow: "飘雪" },
          profile.weather,
        ) +
        "<p>仅作装饰，不会读取定位。</p>",
    );
  }
  function mailbox() {
    modal(
      "写给小妍",
      '<div class="mail">' +
        cat(occasion(profile, today()).includes("生日") ? 8 : 7) +
        "<h3>" +
        esc(occasion(profile, today()) || "小妍，见字如面") +
        "</h3><p>" +
        esc(note(profile, today(), letterIndex)) +
        "</p>" +
        btn("another", "再拆一封 " + I.heart, "text") +
        "</div>" +
        btn("special", "写一封私信", "secondary"),
    );
  }
  function personal() {
    if (!protectedBook()) {
      if (!book.allowLocal21)
        return modal(
          "纪念日和私信",
          "<p>私信需先设置本机密码。合照、回忆、心愿和日期可以不加密，能打开本机账本的人也能看到。</p>" +
            btn("security", "使用主密码", "primary") +
            btn("plain21:special", "不设密码，只记录日期", "secondary"),
        );
      return formPage(
        "纪念日",
        field(
          "在一起的日子",
          "anniversary",
          profile.anniversary,
          "date",
          'max="' + today() + '"',
        ) +
          field(
            "生日",
            "birthday",
            profile.birthday,
            "date",
            'max="' + today() + '"',
          ) +
          btn("security", "用主密码保护并开启私信", "text"),
        "保存",
        (v) =>
          preferences({ anniversary: v.anniversary, birthday: v.birthday }),
      );
    }
    formPage(
      "只给小妍看",
      field(
        "在一起的日子",
        "anniversary",
        profile.anniversary,
        "date",
        'max="' + today() + '"',
      ) +
        field(
          "生日",
          "birthday",
          profile.birthday,
          "date",
          'max="' + today() + '"',
        ) +
        '<label>新增私信<textarea name="text" maxlength="2000" placeholder="想对小妍说的话"></textarea></label>' +
        field("这一天起才可拆信（可留空）", "date", "", "date") +
        '<label>拆信时机<select name="when"><option value="">随时</option><option value="holiday">节日或纪念日</option><option value="close">完成当日日结后</option></select></label>' +
        "<p>以本机日期为准。已有 " +
        profile.notes.length +
        " 封私信。</p>" +
        profile.notes
          .map((n, i) =>
            line(
              "forget:" + i,
              "trash-2",
              "移除第 " + (i + 1) + " 封",
              (n.date || "") +
                (n.when === "close"
                  ? " 日结后"
                  : n.when === "holiday"
                    ? " 节日"
                    : n.date
                      ? ""
                      : "随时可读"),
            ),
          )
          .join(""),
      "保存",
      (v) =>
        preferences({
          birthday: v.birthday,
          anniversary: v.anniversary,
          notes: v.text.trim()
            ? [
                ...profile.notes,
                { text: v.text.trim(), date: v.date, when: v.when },
              ]
            : profile.notes,
        }),
    );
  }
  return { studio, looks, themePicker, mailbox, personal };
}
