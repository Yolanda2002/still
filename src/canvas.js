const textItem = (a) => a && ["script", "words", "label"].includes(a.k);
let pics = [],
  tapes = [],
  items = [],
  stack = [],
  sel = -1,
  z = 1,
  s,
  db,
  drag,
  mode = 0;
const $ = (id) => document.getElementById(id),
  B = $("book"),
  D = $("date"),
  bar = $("bar"),
  L = $("list"),
  btn = (t, a) => '<button onclick="' + a + '">' + t + "</button>";
async function cut(src, n, m, out) {
  let im = new Image();
  im.src = src;
  await im.decode();
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      let c = document.createElement("canvas"),
        w = (c.width = Math.floor(im.width / n) - 4),
        h = (c.height = Math.floor(im.height / m) - 4);
      c.getContext("2d").drawImage(
        im,
        (i * im.width) / n + 2,
        (j * im.height) / m + 2,
        w,
        h,
        0,
        0,
        w,
        h,
      );
      out.push(c.toDataURL("image/jpeg", 0.92));
    }
}
const obj = (k, v, x, y, w, h, r = 0, o = 1) => ({ k, v, x, y, w, h, r, o });
function sample() {
  return [
    obj(
      "label",
      D.value.replaceAll("-", " . ") +
        "    " +
        ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
          D.valueAsDate.getUTCDay()
        ],
      60,
      44,
      350,
      38,
    ),
    obj("photo", 36, 65, 110, 350, 400, -1),
    obj("tape", 0, 135, 89, 205, 49, -7, 0.94),
    obj(
      "script",
      "A quiet, sunlit afternoon.\nThe wind moved the linen curtains,\nand for a moment, everything felt still.",
      64,
      535,
      390,
      154,
      -2,
    ),
    obj("paper", 0, 525, 85, 375, 524, -3, 0.8),
    obj("paper", 0, 548, 100, 362, 510, 2),
    obj("tape", 4, 680, 60, 116, 44, -9, 0.72),
    {
      ...obj(
        "words",
        "今天的光线特别好。\n阳光斜斜地落进房间，\n窗帘被微风轻轻吹起。\n我坐在窗边慢慢喝完了咖啡，\n看着光在地板上移动。\n\n原来平凡的日子里，\n也藏着这么多温柔的瞬间。",
        555,
        135,
        325,
        322,
      ),
      vert: true,
    },
    obj("film", 44, 565, 478, 322, 113, 2),
    obj("tape", 6, 832, 468, 80, 28, 38, 0.8),
  ];
}
let films = [
  [1, 5, 2],
  [0, 4, 3],
  [6, 7, 8],
  [11, 9, 10],
  [2, 3, 4],
  [5, 1, 5],
];
function face(a) {
  let e = document.createElement("div"),
    { k, v } = a;
  e.className = k;
  if (k == "photo" || k == "tape")
    e.style.backgroundImage =
      "url(" + (k == "photo" ? pics[v] || v : tapes[v]) + ")";
  else if (k == "film")
    e.innerHTML = films[v]
      .map((i) => '<i style="background-image:url(' + pics[i] + ')"></i>')
      .join("");
  else if (k != "paper") {
    e.textContent = v;
    if (a.vert) e.style.writingMode = "vertical-rl";
    if (a.size) e.style.fontSize = a.size + "px";
    else if (k == "words") e.style.fontSize = "20px";
    if (a.font) e.style.fontFamily = a.font;
  }
  return e;
}
function pos(e, a) {
  e.style.cssText =
    "left:" +
    a.x +
    "px;top:" +
    a.y +
    "px;width:" +
    a.w +
    "px;height:" +
    a.h +
    "px;transform:rotate(" +
    a.r +
    "deg);opacity:" +
    a.o;
}
function render() {
  B.replaceChildren();
  items.forEach((a, i) => {
    let e = document.createElement("div"),
      f = face(a);
    e.className = "item";
    pos(e, a);
    e.append(f);
    B.append(e);
    const isText = textItem(a);
    let previousTap = null, editPoint = null;
    if (isText) {
      e.classList.add("textBlock");
      e.title = "拖动移位 · 双击编辑";
    }
    e.onpointerdown = (t) => {
      editPoint = null;
      if (f.isContentEditable || !t.isPrimary || turning) return;
      t.stopPropagation();
      const alreadySelected = sel === i;
      if (!alreadySelected) previousTap = null;
      B.querySelector(".writing")?.blur();
      if (!alreadySelected || !isText) select(i);
      if (t.button !== 0) return;
      drag = {
        i, e, x: t.clientX, y: t.clientY, X: a.x, Y: a.y,
        started: t.timeStamp, pointerId: t.pointerId,
        threshold: isText && t.pointerType === "touch" ? 7 : 4,
      };
      e.setPointerCapture(t.pointerId);
    };
    e.onpointercancel = () => { previousTap = editPoint = null; };
    e.onpointerup = (t) => {
      if (!isText || drag?.e !== e || t.pointerId !== drag.pointerId) return;
      const last = previousTap;
      previousTap = null;
      if (drag.go || t.button !== 0 || t.timeStamp - drag.started > 480 ||
          Math.hypot(t.clientX - drag.x, t.clientY - drag.y) >= drag.threshold) return;
      const point = { x: t.clientX, y: t.clientY, time: t.timeStamp, type: t.pointerType };
      // Only two completed taps count. A drag never arms the next tap.
      if (last && last.type === point.type && point.time - last.time <= 430 &&
          Math.hypot(point.x - last.x, point.y - last.y) <= (point.type === "touch" ? 22 : 8))
        editPoint = point;
      else previousTap = point;
    };
    e.onclick = () => {
      const point = editPoint;
      editPoint = null;
      if (point && sel === i && !f.isContentEditable && !turning)
        edit(i, point);
    };
  });
  select(sel);
}
function edit(i) {
  let a = items[i];
  if (!["words", "script", "label"].includes(a.k)) return;
  remember();
  let f = B.children[i].firstChild;
  f.contentEditable = "plaintext-only";
  f.focus();
  f.oninput = () => {
    a.v = f.innerText;
    save();
  };
  f.onblur = () => (f.contentEditable = false);
}
function select(i) {
  sel = i;
  [...B.children].forEach((e, j) => e.classList.toggle("chosen", i == j));
  let a = items[i];
  bar.hidden = !a;
  if (!a) return;
  bar.innerHTML =
    (["words", "script", "label"].includes(a.k)
      ? btn("编辑", "edit(sel)") +
        btn("横竖排", "toggleFlow()") +
        '<select onchange="font(this.value)"><option disabled selected>字体</option><option value=STKaiti>楷体</option><option value=SimSun>宋体</option><option value=system-ui>黑体</option></select>'
      : "") +
    (a.k == "photo" ? btn("换图", "upload(true)") : "") +
    btn("置顶", "lift()") +
    btn("删除", "removeItem()");
}
function fade(v) {
  B.children[sel].style.opacity = items[sel].o = v / 100;
}
function font(v) {
  change((a) => (a.font = v));
}
function resize(q) {
  change((a) => {
    a.w *= q;
    a.h *= q;
    if (a.k == "words") a.size = (a.size || 20) * q;
  });
}
function lift() {
  if (sel < 0 || sel === items.length - 1 || turning) return;
  change(() => {
    items.push(...items.splice(sel, 1));
    sel = items.length - 1;
  });
}
function removeItem() {
  change(() => {
    items.splice(sel, 1);
    sel = -1;
  });
}
function remember() {
  pendingStep ??= snapshot();
}
function change(fn) {
  remember();
  fn(items[sel]);
  finishStep();
  render();
  save();
}
function undo() {
  backStep(true);
}
desk.onpointerdown = (t) => {
  if ([desk, B].includes(t.target)) {
    B.querySelector(".writing")?.blur();
    select(-1);
  }
};
window.onpointermove = (t) => {
  if (!drag) return;
  let { e, i, x, y, X, Y } = drag,
    a = items[i];
  if (!drag.go) {
    if (Math.hypot(t.clientX - x, t.clientY - y) < drag.threshold) return;
    remember();
    drag.go = true;
    B.classList.add("grid");
  }
  let snap = (n, max) => Math.max(0, Math.min(max, 10 * Math.round(n / 10)));
  let rot = Math.abs(a.r) % 180 == 90,
    dx = rot ? (a.h - a.w) / 2 : 0;
  a.x = snap(X + (t.clientX - x) / s - dx, 960 - a.w - 2 * dx) + dx;
  a.y = snap(Y + (t.clientY - y) / s + dx, 700 - a.h + 2 * dx) - dx;
  pos(e, a);
};
window.onpointerup = window.onpointercancel = () => {
  if (drag?.go) {
    finishStep();
    save();
  }
  drag = null;
  B.classList.remove("grid");
};
function fit() {
  s =
    Math.min((desk.clientWidth - 64) / 960, (desk.clientHeight - 134) / 700) *
    z;
  B.style.setProperty("--s", s);
  pct.textContent = Math.round(z * 100) + "%";
}
function zoom(q) {
  z = Math.min(1.5, Math.max(0.5, z + q));
  fit();
}
onresize = fit;
let names = ["胶带", "照片", "文字", "纱纸", "排版"],
  paths = [
    "M3 6H21V18H3ZM7 6V18M17 6V18",
    "M3 3H21V21H3ZM3 17L9 11L14 16L17 13L21 17M15 8h1",
    "M5 7V4H19V7M12 4V20M8 20H16",
    "M5 3H19V16L14 21H5ZM14 21V16H19M8 8H16M8 12H13",
    "M3 4H21V20H3ZM12 4V20M12 12H21",
  ];
nav.innerHTML = paths
  .map((p, i) =>
    btn(
      '<svg width=22 height=22 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=1.5><path d="' +
        p +
        '"/></svg>' +
        names[i],
      "panel(" + i + ")",
    ),
  )
  .join("");
function panel(n, g = 0) {
  mode = n;
  [...nav.children].forEach((e, i) => (e.className = i == n ? "on" : ""));
  $("title").textContent = [
    "和纸胶带",
    "摄影图集",
    "书写",
    "半透明纱纸",
    "跨页图例",
  ][n];
  tabs.innerHTML = n
    ? ""
    : ["全部", "电影", "植物", "风景", "纹样"]
        .map((t, i) => btn(t, "panel(0," + i + ")"))
        .join("");
  if (!n) tabs.children[g].className = "on";
  L.replaceChildren();
  L.parentNode.scrollTop = 0;
  function tile(a, h, cb, label) {
    let b = document.createElement("button"),
      f = face(a);
    f.style.height = h + "px";
    b.append(f);
    if (label) b.insertAdjacentHTML("beforeend", "<span>" + label + "</span>");
    b.onclick = cb || (() => placeMaterial(a));
    L.append(b);
  }
  if (!n) {
    let groups = [
      [
        -1,
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        -2,
        -3,
        -4,
        -5,
        -6,
        ...pics.map((_, i) => 12 + i),
      ],
      [-1, -2, -3, -4, -5, -6],
      [0, 1, 2, 8, 11],
      [3, 5, ...pics.map((_, i) => 12 + i)],
      [4, 6, 7, 9, 10],
    ];
    groups[g].forEach((i) =>
      tile(
        i < 0
          ? obj("film", -1 - i, 310, 290, 340, 110)
          : obj("tape", i, 340, 300, 270, 60),
        i < 0 ? 58 : 43,
      ),
    );
  }
  if (n == 1) {
    L.innerHTML = btn("＋ 导入照片", "upload(false)");
    pics.forEach((p, i) => tile(obj("photo", i, 220, 140, 320, 320), 136));
  }
  if (n == 2) {
    L.innerHTML =
      btn("＋ 横排文字", "writeText(false)") +
      btn("＋ 竖排文字", "writeText(true)") +
      "<small>点击纸页上的文字即可修改</small>";
  }
  if (n == 3)
    [1, 0.65, 0.4].forEach((o, i) =>
      tile(
        obj("paper", 0, 300 + i * 20, 120, 340, 430, i * 4, o),
        95,
        null,
        ["暖白硫酸纸", "薄雾纱纸", "轻透纱纸"][i],
      ),
    );
  if (n == 4)
    ["窗边日光", "横幅游记", "双影叠页", "静物方框"].forEach((t, i) => {
      let b = document.createElement("button");
      b.innerHTML =
        '<div style="position:relative;overflow:hidden;height:124px;background:#f4ebdc"></div><span>' +
        t +
        "</span>";
      let p = b.firstChild;
      arrange(sample(), i + 1).forEach((a) => {
        let f = face(a);
        f.style.position = "absolute";
        pos(f, a);
        p.append(f);
      });
      p.style.width = "960px";
      p.style.height = "700px";
      p.style.zoom = (L.clientWidth || 190) / 960;
      b.onclick = () => layout(i + 1);
      L.append(b);
    });
}
function add(a) {
  change(() => {
    sel = items.length;
    items.push({ ...a });
  });
}
function writeText(vert) {
  add({ ...obj("words", "写下今天的心情", 300, 200, 320, 280), vert });
  edit(sel);
  getSelection().selectAllChildren(B.children[sel].firstChild);
}
function arrange(arr, n) {
  let p = arr.find((a) => a.k == "photo"),
    w = arr.find((a) => a.k == "words"),
    t = arr.find((a) => a.k == "tape"),
    h = arr.find((a) => a.k == "script");
  if (!p) return arr;
  let ratio = p.ratio || 1;
  if (!n) n = ratio > 1.15 ? 2 : ratio < 0.9 ? 1 : 4;
  let [x, y, width, height] = [
    [65, 110, 350, 400],
    [40, 155, 400, 265],
    [45, 105, 280, 300],
    [75, 140, 330, 330],
  ][n - 1];
  Object.assign(p, { x, y, w: width, h: height, r: n == 3 ? -5 : 0 });
  if (t) Object.assign(t, { x: x + 65, y: y - 20, r: n == 2 ? 4 : -7 });
  if (w)
    Object.assign(w, {
      vert: n != 2 && n != 4,
      x: 555,
      y: 135,
      w: 330,
      h: 320,
    });
  if (h) h.y = n == 2 ? 455 : 535;
  if (n == 3 && !arr.some((a) => a.k == "photo" && a != p))
    arr.push(obj("photo", 1, 215, 300, 200, 194, 6));
  return arr;
}
function layout(n) {
  change(() => {
    if (!items.some((a) => a.k == "photo")) items.push(...sample().slice(1));
    arrange(items, n);
    sel = -1;
  });
}
function upload() {
  file.multiple = !items[sel] || textItem(items[sel]);
  file.click();
}
async function importPhoto(source, maxSize, quality) {
  const im = new Image();
  im.src = URL.createObjectURL(source);
  try {
    await im.decode();
    const c = document.createElement("canvas");
    const q = Math.min(1, maxSize / Math.max(im.naturalWidth, im.naturalHeight));
    c.width = Math.max(1, Math.round(im.naturalWidth * q));
    c.height = Math.max(1, Math.round(im.naturalHeight * q));
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return {
      v: await journalStore.addCanvas(c, quality, pics),
      ratio: im.naturalWidth / im.naturalHeight,
    };
  } finally {
    URL.revokeObjectURL(im.src);
  }
}
function photoError(error) {
  alert(error.name === "EncodingError"
    ? "照片无法打开，请换一张照片，或转成 JPG、PNG 后重试。"
    : "照片未能导入，请检查本机存储空间后重试。");
}
file.onchange = async () => {
  const original = items[sel],
    originalSlot = slot,
    originalPage = items;
  const result = [], files = Array.from(file.files);
  file.value = "";
  if (!files.length) return;
  exportBook.disabled = true;
  const saveButton = header.querySelector('[title="保存"]');
  saveButton.disabled = true;
  try {
    for (const source of files)
      result.push(await importPhoto(source, 1300, 0.89));
  } catch (error) {
    photoError(error);
    return;
  } finally {
    saveButton.disabled = exportBook.disabled = false;
  }
  if (
    !result.length ||
    originalPage !== items ||
    original !== items[sel] ||
    originalSlot !== slot
  )
    return;
  if (original && !textItem(original)) {
    const r = result[0];
    if (isFrame(original)) {
      target = original;
      fillFrame(r.v, r.ratio);
    } else
      placeMaterial({
        ...obj("photo", r.v, 100, 120, 320, 320),
        ...r,
        fitDefault: "contain",
      });
    return;
  }
  change(() => {
    result.forEach((r, i) => {
      let w = Math.min(320, 340 * r.ratio);
      items.push({
        ...obj(
          "photo",
          r.v,
          70 + (i % 3) * 125,
          120 + (i % 4) * 60,
          w + 18,
          w / r.ratio + 18,
          i % 2 ? 5 : -3,
        ),
        fitDefault: "contain",
        originalLong: Math.max(w, w / r.ratio),
        ...r,
      });
    });
    sel = result.length === 1 ? items.length - 1 : -1;
  });
  panel(1);
};
function save() {}
function loadDay() {}
function day(n) {
  D.stepUp(n);
  loadDay();
}
let today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
(async () => {
  pics = [
    "assets/photos/000.c8dc08ba2002.webp",
    "assets/photos/001.c4510c4f50c7.webp",
    "assets/photos/002.1d2382378062.webp",
    "assets/photos/003.820fcab86f9e.webp",
    "assets/photos/004.20cd0a58710e.webp",
    "assets/photos/005.00d58b4a6ed4.webp",
    "assets/photos/006.9c61172541b7.webp",
    "assets/photos/007.a66487e00312.webp",
    "assets/photos/008.fee7521006dd.webp",
    "assets/photos/009.27253cc06a22.webp",
    "assets/photos/010.61488c5f0149.webp",
    "assets/photos/011.b0c10df382f2.webp",
  ];
  tapes = [
    "assets/tapes/012.0d6c315527a3.webp",
    "assets/tapes/013.c74bc4cf3780.webp",
    "assets/tapes/014.87305e0e1286.webp",
    "assets/tapes/015.e698d0461b35.webp",
    "assets/tapes/016.cbf7469a6f7e.webp",
    "assets/tapes/017.3fa0a40839ca.webp",
    "assets/tapes/018.caa373f52a8d.webp",
    "assets/tapes/019.e5d3a74b497b.webp",
    "assets/tapes/020.879ca149d4c1.webp",
    "assets/tapes/021.18cbb01da042.webp",
    "assets/tapes/022.ed39af122ca2.webp",
    "assets/tapes/023.d575f9bdb6f5.webp",
  ];
  tapes.push(...pics);
  fit();
  D.value = today;
  items = [];
  document.addEventListener("DOMContentLoaded", async () => {
    try {
      db = await journalStore.open();
      initShelf();
    } catch (e) {
      storageFailure(e);
    }
  });
})();
