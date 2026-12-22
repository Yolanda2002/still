coverKinds.insertAdjacentHTML(
  "beforebegin",
  '<details id="titleKit"><summary>书名设计　·　拖动封面上的书名可移位</summary><div id="titleFields"></div></details>',
);
const letterCover = makeCover,
  letterDraw = cvDraw,
  letterDown = mock.onpointerdown,
  letterSame = cvSame;
const fontLabel = [
  "马善政 · 楷书",
  "龙藏 · 手写",
  "志莽 · 行书",
  "刘建毛草",
  "小薇 · 宋体",
];
function defaultLetter(a) {
  let gold = a.kind == 10,
    mid = a.kind == 8 || gold;
  return {
    font: gold ? "MaShanZheng" : "LongCang",
    size: 7.4,
    space: 1,
    ink: "",
    align: "center",
    x: 52,
    y: mid ? 45 : a.kind == 9 ? 24 : 75,
    vert: false,
    angle: 0,
    back: a.kind == 9 || a.kind == 6,
  };
}
function baseLetter() {
  return deco.letter || defaultLetter(deco);
}
function placeLetter(b, t, name) {
  let label = b.querySelector("b"),
    size = Math.min(
      t.size,
      Math.sqrt(3200 / Math.max(1, Array.from(name).length)) * 0.88,
    );
  let line = Math.max(1, Math.floor(78 / (size + t.space))),
    lines = Math.ceil(Array.from(name).length / line);
  let w = Math.min(
      85,
      Math.max(10, Array.from(name).length * (size + t.space) + 4),
    ),
    h = Math.min(82, lines * size * 1.36 + 4);
  if (t.vert) [w, h] = [h, w];
  let rad = (t.angle * Math.PI) / 180,
    dx = Math.min(
      49,
      (Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))) / 2,
    ),
    dy = Math.min(
      49,
      (Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad))) * 0.369,
    );
  let x = Math.max(dx + 1, Math.min(99 - dx, t.x)),
    y = Math.max(dy + 1, Math.min(99 - dy, t.y));
  Object.assign(label.style, {
    left: x + "%",
    top: y + "%",
    right: "auto",
    bottom: "auto",
    transform: "translate(-50%,-50%) rotate(" + t.angle + "deg)",
    writingMode: t.vert ? "vertical-rl" : "horizontal-tb",
    textOrientation: "upright",
    fontFamily:
      '"' +
      blockFont(t.font, name) +
      '", ' +
      blockFont("LongCang", name) +
      ",serif",
    fontSize: size + "cqw",
    lineHeight: "1.25",
    letterSpacing: t.space + "cqw",
    color: t.ink || (t.back ? "#46382c" : ""),
    width: t.vert ? "max-content" : w + "%",
    height: t.vert ? h * 0.738 + "%" : "auto",
    textAlign: t.align,
    background: t.back ? "#fff9e9e8" : "transparent",
    padding: t.back ? "2cqw" : "0",
    boxShadow: t.back ? "0 1px 4px #30190428" : "none",
    whiteSpace: "normal",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
    maxWidth: "94%",
    maxHeight: "94%",
  });
}
makeCover = function (m, n = 0) {
  let b = letterCover(m, n);
  if (m.deco?.letter) placeLetter(b, m.deco.letter, m.name);
  return b;
};
cvSame = function (a, b) {
  return (
    letterSame(a, b) &&
    JSON.stringify(a.deco.letter) == JSON.stringify(b.deco.letter)
  );
};
function writeLetter(patch) {
  deco.show = true;
  deco.letter = { ...baseLetter(), ...patch };
  previewBook();
  coverTools();
}
function restoreLetter() {
  delete deco.letter;
  deco.show = true;
  previewBook();
  coverTools();
}
function letterUI() {
  let t = baseLetter(),
    row = (...args) => "<div class=tr>" + args.join("") + "</div>",
    button = (text, cmd, on = false) =>
      '<button type=button class="' +
      (on ? "on" : "") +
      '" onclick="' +
      cmd +
      '">' +
      text +
      "</button>";
  let names = groupsType.flat(),
    font =
      '<select id=fontPick aria-label="书名字体" onchange="writeLetter({font:this.value})">' +
      [2, 0, 1]
        .map(
          (g, k) =>
            '<optgroup label="' +
            ["中文", "英文手写", "英文印刷"][k] +
            '">' +
            groupsType[g]
              .map(
                (v, i) =>
                  '<option style="font-family:' +
                  v +
                  '" value="' +
                  v +
                  '" ' +
                  (v == t.font ? "selected" : "") +
                  ">" +
                  (g == 2 ? fontLabel[i] || zhNames[i] : v) +
                  "</option>",
              )
              .join("") +
            "</optgroup>",
        )
        .join("") +
      "</select>";
  function slider(key, label, min, max, step) {
    return (
      label +
      '<input type=range aria-label="' +
      label +
      '" min=' +
      min +
      " max=" +
      max +
      " step=" +
      step +
      " value=" +
      t[key] +
      " oninput=\"tryTitle(this,'" +
      key +
      '\')" onchange="writeLetter({' +
      key +
      ':Number(this.value)})"><output>' +
      Number(t[key]).toFixed(key == "angle" ? 0 : 1) +
      "</output>"
    );
  }
  titleFields.innerHTML =
    row(
      font,
      '<input type=color title="书名颜色" value="' +
        (t.ink ||
          ([5, 8, 9].includes(skin) && !t.back ? "#fcf3e3" : "#463728")) +
        '" oninput="tryTitle(this,\'ink\')" onchange="writeLetter({ink:this.value})">',
      button("横排", "writeLetter({vert:false})", !t.vert),
      button("竖排", "writeLetter({vert:true})", t.vert),
      button("底签", "writeLetter({back:!baseLetter().back})", t.back),
    ) +
    row(
      slider("size", "字号", 3, 15, 0.5),
      slider("space", "字距", 0, 3, 0.2),
    ) +
    row(
      slider("angle", "角度", -180, 180, 1),
      ...["上", "中", "下"].map((v, i) =>
        button("居" + v, "writeLetter({x:50,y:" + [17, 50, 81][i] + "})"),
      ),
      button("还原书名", "restoreLetter()"),
    );
}
function tryTitle(el, k) {
  let t = { ...baseLetter(), [k]: k == "ink" ? el.value : Number(el.value) };
  if (k != "ink") el.nextElementSibling.value = el.value;
  let b = mock.querySelector(".cover");
  b.querySelector("b").classList.remove("ghost");
  placeLetter(b, t, nameIn.value || "未命名手帐");
}
cvDraw = function () {
  letterDraw();
  if (titleKit.open) letterUI();
};
titleKit.ontoggle = () => {
  mock.classList.toggle("typing", titleKit.open);
  if (titleKit.open) letterUI();
};
mock.onpointerdown = (e) => {
  let label = e.target.closest(".cover b");
  if (!label) return letterDown(e);
  e.preventDefault();
  let b = label.parentElement,
    r = b.getBoundingClientRect(),
    box = label.getBoundingClientRect(),
    x = ((box.left + box.width / 2 - r.left) / r.width) * 100,
    y = ((box.top + box.height / 2 - r.top) / r.height) * 100,
    px = e.clientX,
    py = e.clientY,
    t = { ...baseLetter() };
  titleKit.open = true;
  label.setPointerCapture(e.pointerId);
  let moved = false;
  label.onpointermove = (ev) => {
    if (!label.hasPointerCapture(ev.pointerId)) return;
    let snap = (n) =>
      Math.abs(n - 50) < 2 ? 50 : Math.min(98, Math.max(2, n));
    t.x = snap(x + (100 * (ev.clientX - px)) / r.width);
    t.y = snap(y + (100 * (ev.clientY - py)) / r.height);
    moved = true;
    placeLetter(b, t, nameIn.value || "未命名手帐");
  };
  label.onpointerup = label.onpointercancel = () => {
    if (moved) writeLetter(t);
    else letterUI();
  };
};
const formLetter = bookForm;
bookForm = function (m = null) {
  titleKit.open = false;
  formLetter(m);
};
