const specs = [],
  basePanel = panel,
  baseFace = face,
  baseSelect = select;
let slot = 0,
  frameTarget = null,
  frameGroup = 0;
function spec(name, style, w, h, boxes, label = "") {
  specs.push({ name, style, w, h, boxes, label });
}
function cells(cols, rows, x = 5, y = 5, g = 3, b = y) {
  let w = (100 - 2 * x - g * (cols - 1)) / cols,
    h = (100 - y - b - g * (rows - 1)) / rows;
  return seq(0, cols * rows).map((i) => [
    x + (i % cols) * (w + g),
    y + Math.floor(i / cols) * (h + g),
    w,
    h,
  ]);
}
spec("拍立得", "", 288, 345, cells(1, 1, 5, 4, 0, 20), "quiet moments");
spec("细金画框", "gold", 272, 340, cells(1, 1, 9, 7));
spec("拱窗", "arch", 242, 338, cells(1, 1, 4, 3));
spec("椭圆肖像", "oval", 236, 310, cells(1, 1, 5, 4));
spec(
  "旅行邮票",
  "stamp2",
  230,
  272,
  cells(1, 1, 8, 7, 0, 17),
  "POSTAGE   ·   35",
);
spec("撕边相纸", "torn", 330, 238, cells(1, 1, 4, 6));
spec(
  "黑卡留白",
  "dark",
  300,
  312,
  cells(1, 1, 9, 8, 0, 20),
  "Nº 01   /   STILL",
);
spec("圆形剪影", "oval", 226, 226, cells(1, 1, 2, 2));
spec("宽银幕", "film2", 386, 190, cells(1, 1, 3, 13));
spec("原片无框", "transparent", 326, 245, cells(1, 1, 0, 0));
spec("双联明信片", "", 386, 217, cells(2, 1, 4, 7, 3, 18), "POSTCARD   ·   02");
spec("双拱门", "transparent", 340, 224, cells(2, 1, 0, 0, 4));
spec("半格胶片", "film2", 390, 182, cells(2, 1, 2, 13, 2));
spec("竖版双照", "dark", 205, 366, cells(1, 2, 6, 4, 3));
spec(
  "旧车票",
  "ticket",
  382,
  188,
  [
    [6, 8, 55, 73],
    [65, 8, 29, 73],
  ],
  "TRAVEL   •   0027",
);
spec("三格底片", "film2", 396, 147, cells(3, 1, 2, 13, 1.5));
spec("自拍亭", "", 156, 402, cells(1, 3, 6, 3, 2, 8), "MEMORY");
spec("杂志拼贴", "", 365, 290, [
  [4, 5, 55, 90],
  [62, 5, 34, 43],
  [62, 51, 34, 44],
]);
spec("圆形三联", "transparent", 390, 124, cells(3, 1, 0, 0, 3));
spec("四季方格", "lace", 318, 318, cells(2, 2, 5, 5, 2));
spec(
  "暗房印样",
  "dark",
  378,
  265,
  cells(3, 2, 4, 5, 2, 13),
  "CONTACT   SHEET   /   06",
);
spec("九宫格", "", 342, 342, cells(3, 3, 4, 4, 2));
spec("四帧宽幅", "film2", 420, 132, cells(4, 1, 2, 14, 1.5));
spec(
  "画报封面",
  "",
  325,
  390,
  [
    [5, 4, 90, 58],
    [5, 65, 28, 25],
    [36, 65, 28, 25],
    [67, 65, 28, 25],
  ],
  "JOURNAL",
);
// Append designs so existing journal references remain stable.
const lightStart = specs.length;
for (const [name, style, pad = 0, bottom = pad, caption = ""] of [
  ["窄白边", "slim", 2],
  ["铅笔线", "graphite"],
  ["浅浮影", "shadow"],
  ["雾面圆角", "softEdge"],
  ["奶白相纸", "ivory", 4],
  ["细黑边", "inkEdge", 1],
  ["香槟金线", "brass", 2.5],
  ["银灰双线", "twinEdge", 4],
  ["白色内线", "insetLine"],
  ["取景四角", "finder", 3],
  ["旧式相角", "corners", 1],
  ["透明夹片", "glassEdge", 5],
  ["下沿留白", "margin", 3, 13],
  ["小字印相", "caption", 3, 15, "a quiet day"],
  ["上下白边", "wideEdge"],
  ["左右留白", "sideEdge"],
  ["虚线针脚", "seam", 4],
  ["柔粉衬纸", "blush", 5],
  ["雾蓝衬纸", "mist", 4],
  ["牛皮纸背", "kraft", 3],
  ["叠页", "offsetPaper", 3],
  ["半透明胶带", "taped", 3],
  ["四周留白", "galleryMat", 10],
  ["黑白印样", "negativeEdge", 2, 11, "FRAME   /   01"],
]) {
  const box =
    style === "wideEdge"
      ? [0, 6, 100, 88]
      : style === "sideEdge"
        ? [8, 0, 84, 100]
        : [pad, pad, 100 - 2 * pad, 100 - pad - bottom];
  spec(name, "lightFrame " + style, 310, 220, [box], caption);
}
function eachFrame(g, fn) {
  const order = [
    9,
    ...seq(lightStart, specs.length - lightStart),
    ...seq(0, lightStart).filter((i) => i !== 9),
  ];
  for (const i of order) {
    const d = specs[i];
    if (
      g === 4
        ? i < lightStart && i !== 9
        : g && Math.min(3, d.boxes.length) !== g
    )
      continue;
    fn(d, i);
  }
}
function isFrame(a) {
  return a && ["photo", "film"].includes(a.k);
}
function values(a) {
  return a.slots || (a.k == "film" ? films[a.v] : [a.v]);
}
function design(a) {
  return a.design ?? (a.k == "film" ? 15 : -1);
}
face = function (a) {
  if (!isFrame(a) || design(a) < 0) return baseFace(a);
  let d = specs[design(a)],
    e = document.createElement("div");
  e.className = "mount " + d.style;
  d.boxes.forEach(([x, y, w, h], j) => {
    let i = document.createElement("i"),
      v = values(a)[j];
    i.dataset.slot = j;
    i.style.cssText =
      "left:" +
      x +
      "%;top:" +
      y +
      "%;width:" +
      w +
      "%;height:" +
      h +
      "%;background-image:url(" +
      (pics[v] || v) +
      ");background-position:" +
      (a.crop?.[j] || "50% 50%");
    if (design(a) == 11) i.style.borderRadius = "50% 50% 0 0 / 38% 38% 0 0";
    if (design(a) == 18) i.style.borderRadius = "50%";
    e.append(i);
  });
  if (d.label) e.insertAdjacentHTML("beforeend", "<em>" + d.label + "</em>");
  return e;
};
function setDesign(i, a) {
  let d = specs[i],
    vals = a ? [...values(a)] : [];
  while (vals.length < d.boxes.length)
    vals.push(36 + ((i * 3 + vals.length) % 32));
  if (!a)
    return {
      ...obj(
        "photo",
        vals[0],
        Math.round(480 - d.w / 2),
        Math.round(350 - d.h / 2),
        d.w,
        d.h,
      ),
      design: i,
      slots: vals,
    };
  let w = d.w,
    h = d.h;
  return {
    ...a,
    slots: vals,
    design: i,
    x: Math.max(0, Math.min(960 - w, a.x + (a.w - w) / 2)),
    y: Math.max(0, Math.min(700 - h, a.y + (a.h - h) / 2)),
    w,
    h,
  };
}
function frames(a = null, g = 0) {
  mode = 7;
  target = null;
  frameTarget = a;
  frameGroup = g;
  L.className = "frames";
  L.replaceChildren();
  L.parentNode.scrollTop = 0;
  [...nav.children].forEach((e, i) => (e.className = i == 7 ? "on" : ""));
  $("title").textContent = a ? "更换相框" : "相框 · " + specs.length;
  tabs.innerHTML =
    ["全部", "单张", "双联", "多格", "轻量"]
      .map((v, i) => btn(v, "frames(frameTarget," + i + ")"))
      .join("") +
    '<div class="hint">' +
    (a ? "保留原图，切回多格可找回余下照片。" : "选框后，点任意一格换照片。") +
    "</div>";
  tabs.children[g].className = "on";
  materialStatus();
  eachFrame(g, (d, i) => {
    let b = document.createElement("button"),
      f = face(setDesign(i, a)),
      scale = Math.min(85 / d.w, 110 / d.h);
    f.style.width = d.w * scale + "px";
    f.style.height = d.h * scale + "px";
    b.dataset.frame = i;
    b.append(f, d.name);
    b.onclick = () => {
      if (a) chooseFrameDesign(a, i);
      else placeMaterial(setDesign(i));
    };
    L.append(b);
  });
}
nav.insertAdjacentHTML(
  "beforeend",
  btn(
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 3H21V21H3ZM7 7H17V17H7Z"/></svg>相框',
    "frames()",
  ),
);
nav.lastChild.style.order = -1;
panel = function (n, g = 0, t = null) {
  if (n == 7) return frames();
  if (n === 1) t = isFrame(items[sel]) ? items[sel] : null;
  frameTarget = null;
  basePanel(n, g, t);
  if ([0, 1, 3, 5, 7].includes(n)) materialStatus();
  if (n == 1 && t) {
    let count = specs[design(t)]?.boxes.length || 1;
    $("title").textContent =
      count > 1 ? "换第 " + (slot + 1) + " 张照片" : "换照片";
    if (count > 1) {
      let div = document.createElement("div");
      div.className = "slotStrip";
      div.innerHTML = seq(0, count)
        .map((j) => btn(j + 1, "pickSlot(" + j + ")"))
        .join("");
      Array.from(div.children).forEach((b, j) => {
        const v = values(t)[j];
        b.style.backgroundImage = "url(" + (pics[v] || v) + ")";
        b.setAttribute("aria-label", "替换第 " + (j + 1) + " 张照片");
        b.setAttribute("aria-pressed", String(j === slot));
      });
      div.children[slot].className = "on";
      tabs.prepend(div);
    }
    markSlot();
  }
};
function materialStatus() {
  const active = items[sel] && !textItem(items[sel]);
  let exit = tabs.querySelector(".addSeparately");
  if (active && !(mode === 1 && target)) {
    if (!exit) {
      exit = document.createElement("button");
      exit.className = "addSeparately";
      exit.textContent = "＋ 新增";
      exit.onclick = () => select(-1);
      tabs.append(exit);
    }
  } else exit?.remove();
  if (mode === 1 && L.firstChild)
    L.firstChild.textContent = active ? "从本机替换" : "＋ 导入照片";
}
function markSlot() {
  B.querySelectorAll(".activeSlot").forEach((e) =>
    e.classList.remove("activeSlot"),
  );
  if (target && target === items[sel] && specs[design(target)]?.boxes.length > 1)
    B.children[items.indexOf(target)]
      ?.querySelectorAll("i")
      [slot]?.classList.add("activeSlot");
}
function pickSlot(j) {
  if (!isFrame(items[sel])) return;
  slot = j;
  panel(1, 0, items[sel]);
}
select = function (i) {
  if (i !== sel) slot = 0;
  baseSelect(i);
  markSlot();
  const selectedFrame = isFrame(items[i]) ? items[i] : null;
  if (mode === 1 && target !== selectedFrame) panel(1, 0, selectedFrame);
  if (mode === 7 && frameTarget !== selectedFrame)
    frames(selectedFrame, frameGroup);
  if ([0, 1, 3, 5, 7].includes(mode)) materialStatus();
  let a = items[i];
  if (!isFrame(a)) return;
  bar.insertAdjacentHTML(
    "afterbegin",
    btn("换框", "frames(items[sel])") +
      (a.k == "film" ? btn("换图", "choose()") : ""),
  );
};
let press = null;
B.addEventListener(
  "pointerdown",
  (e) => {
    press =
      e.target.dataset.slot != null
        ? { x: e.clientX, y: e.clientY, j: +e.target.dataset.slot }
        : null;
  },
  true,
);
window.addEventListener("pointerup", (e) => {
  if (
    press &&
    Math.hypot(e.clientX - press.x, e.clientY - press.y) < 4 &&
    isFrame(items[sel])
  )
    pickSlot(press.j);
  press = null;
});
items = sample();
pages = [items];
render();
controls();
