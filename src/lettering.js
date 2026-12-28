// Shared artwork for the app. Nothing here changes journal typography.
const marks = {
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  undo: "M8 4 3 9l5 5M4 9h10a6 6 0 0 1 0 12h-3",
  redo: "M16 4l5 5-5 5M20 9H10a6 6 0 0 0 0 12h3",
  rotate: "M19 11a8 8 0 1 0-2 7M19 5v6h-6",
  add: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  layout: "M3 4h18v16H3zM12 4v16M12 12h9",
  edit: "M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4",
  pages: "M3 5Q8 4 12 7Q16 4 21 5v14Q16 18 12 21Q8 18 3 19zM12 7v14",
  save: "M5 12l5 5L20 6",
  out: "M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14m0 3h.01",
  more: "M5 12h.1M12 12h.1M19 12h.1",
  closer: "M6 6l12 12M18 6 6 18",
  up: "M5 15l7-7 7 7",
  down: "M5 9l7 7 7-7",
};
function penMark(key) {
  return (
    '<svg class="penMark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="' +
    (key === "more" ? 3 : 1.7) +
    '"><path d="' +
    marks[key] +
    '"/></svg>'
  );
}
function inkButton(button, key, label, after = false) {
  if (!button) return;
  button.classList.add("inkButton");
  button.innerHTML = after ? label + penMark(key) : penMark(key) + label;
  if (!label) button.setAttribute("aria-label", button.title);
}
function captionDesign(el, id) {
  const [title, variant] = galleryNames[id].split(" · ");
  const name = document.createElement("span"),
    note = document.createElement("small");
  name.textContent = id < 60 ? variant : title;
  note.textContent = id < 60 ? title + "排" : variant;
  el.classList.add("designCaption");
  el.replaceChildren(name);
  if (variant !== "原幅" || id < 60) el.append(note);
}
function imprintFooter() {
  const controls = [...foot.children];
  for (const [i, key, name] of [
    [0, "minus", "缩小画布"],
    [2, "add", "放大画布"],
    [4, "back", "上一页"],
    [5, "next", "下一页"],
  ]) {
    const button = controls[i];
    button.title = name;
    inkButton(button, key, "");
  }
  inkButton(controls[3], "layout", "排版");
  inkButton(controls[6], "add", "加页");
  inkButton(controls[7], "pages", "页览");
  for (const n of foot.childNodes)
    if (n.nodeType === 3 && n.textContent === "│") n.textContent = "";
}
