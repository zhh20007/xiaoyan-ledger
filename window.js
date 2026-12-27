// A bounded list for very large searches. Keep the paged view for keyboard users.
export function windowList(el, rows, draw, btn) {
  el.innerHTML =
    btn("paged15", "切换为分页列表", "text") +
    '<div class="window15" tabindex="0" role="region" aria-label="全部 ' +
    rows.length +
    ' 笔流水"></div>';
  const view = el.lastElementChild,
    height = 96,
    buffer = 8;
  let start = -1;
  function update() {
    const first = Math.max(0, Math.floor(view.scrollTop / height) - buffer);
    if (first === start) return;
    start = first;
    const end = Math.min(
      rows.length,
      start + Math.ceil(view.clientHeight / height) + 2 * buffer,
    );
    const top = '<div style="height:' + start * height + 'px"></div>';
    view.innerHTML =
      top +
      rows
        .slice(start, end)
        .map(
          (r) =>
            '<div class="line15"><small>' +
            r.date +
            "</small>" +
            draw([r]) +
            "</div>",
        )
        .join("") +
      '<div style="height:' +
      (rows.length - end) * height +
      'px"></div>';
  }
  view.onscroll = update;
  update();
}
