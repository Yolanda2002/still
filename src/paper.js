const savedBackground = pageBackground;
pageBackground = function (j = 0) {
  return savedBackground(j)
    .replace("#fcf5e8", "#faf9f6")
    .replace("#fcf8ef", "#fafafa")
    .replace("#faf7f0", "#f8f9f9")
    .replace("#fffaf4", "#fafafa");
};
const wordsOld = edit;
edit = function (i) {
  wordsOld(i);
  if (!textItem(items[i])) return;
  let f = B.children[i].firstChild;
  if (!f.isContentEditable) {
    f.contentEditable = "true";
    f.focus();
  }
  let range = document.createRange();
  range.selectNodeContents(f);
  range.collapse(false);
  let s = getSelection();
  s.removeAllRanges();
  s.addRange(range);
  if (!bar.querySelector(".done")) {
    let ok = document.createElement("button");
    ok.textContent = "完成";
    ok.className = "done";
    ok.onmousedown = (e) => e.preventDefault();
    ok.onclick = () => {
      f.blur();
      save();
      select(i);
    };
    bar.prepend(ok);
    f.addEventListener("blur", () => ok.remove(), { once: true });
  }
};
const themes = [
  "海岸散记",
  "晨光日常",
  "山野旅行",
  "花与器物",
  "城市漫步",
  "咖啡手记",
  "光影画册",
  "片刻收藏",
  "读书留白",
  "四季来信",
];
const titlesEN = [
  "Along the coast",
  "Morning light",
  "Into the hills",
  "Bloom slowly",
  "City walks",
  "Coffee break",
  "Light & shadow",
  "Small moments",
  "Reading notes",
  "Letters to you",
];
const notes = [
  "潮水退去，留下细细的纹路。",
  "窗帘轻轻动了一下。",
  "远处的山藏进雾里。",
  "花开的时候，记得慢一点。",
  "在陌生的街道转了一个弯。",
  "咖啡微凉，午后刚刚好。",
  "光落下的地方。",
  "想把这一刻好好收起来。",
  "今天读到的一句话。",
  "写给下个季节的自己。",
];
const groupsPic = [
  [38, 39, 44, 58],
  [36, 41, 52, 53],
  [42, 48, 49, 62],
  [46, 45, 47, 40],
  [50, 61, 63, 65],
  [37, 55, 56, 57],
  [43, 51, 66, 67],
  [40, 46, 36, 52],
  [37, 56, 54, 45],
  [39, 38, 43, 44],
];
const banners = [5, 0, 3, 2, 10, 6, 4, 1, 7, 8];
const galleryNames = [];
for (let d = 0; d < 2; d++)
  for (let k = 0; k < 10; k++)
    for (let v = 0; v < 3; v++)
      galleryNames.push(
        (d ? "竖" : "横") +
          " · " +
          themes[k] +
          " / " +
          ["随笔", "双影", "拼贴"][v],
      );
const oldNew = newPage;
newPage = function (j = 0) {
  if (j < 6) return oldNew(j);
  return generateSpread(j - 6);
};
function generateSpread(id) {
  let vert = id >= 30,
    k = Math.floor((id % 30) / 3),
    v = id % 3,
    p = groupsPic[k],
    arr = [],
    mirror = (k + v) % 2;
  let put = (a, side = 0) => {
    a.x += 480 * (side ^ mirror);
    arr.push(a);
    return a;
  };
  let photo = (i, x, y, w, h, design = 9, r = 0, side = 0) =>
    put(
      {
        ...obj("photo", p[i], x, y, w, h, r),
        design,
        slots: [p[i], p[(i + 1) % 4], p[(i + 2) % 4], p[(i + 3) % 4]],
      },
      side,
    );
  let tape = (x, y, w, r, side = 0) =>
    put(obj("tape", banners[k], x, y, w, w * 0.224, r, 0.9), side);
  let word = (txt, x, y, w, h, pt, face, side, dir = false) =>
    put(
      {
        ...wordsAt(txt, x, y, w, h, pt, face),
        vert: dir,
        leading: 1.75,
        space: dir ? 3 : 0,
      },
      side,
    );
  let font = [
    "LongCang",
    "MaShanZheng",
    "Kaiti SC",
    "ZCOOLXiaoWei",
    "ZhiMangXing",
  ][k % 5];
  let title = (x, y, w, h, side = 0) =>
    word(
      vert ? themes[k] : titlesEN[k],
      x,
      y,
      w,
      h,
      vert ? 31 : 39,
      vert
        ? "MaShanZheng"
        : ["Allura", "GreatVibes", "Parisienne", "Italianno", "PinyonScript"][
            k % 5
          ],
      side,
      vert,
    );
  if (!vert) {
    if (v == 0) {
      let top = k % 2 ? 155 : 79;
      photo(0, 49, top, 382, 308 + (k % 3) * 42, [9, 0, 5, 1, 8][k % 5]);
      title(54, k % 2 ? 49 : 510, 380, 102);
      tape(146, top - 18, 166, -6);
    }
    if (v == 1) {
      title(46, 43, 389, 94);
      if (k % 2) {
        photo(0, 50, 151, 184, 380, 9);
        photo(1, 245, 194, 181, 380, 9);
      } else {
        photo(0, 56, 138, 366, 220, 9);
        photo(1, 56, 369, 366, 220, 9);
      }
      tape(60, 574, 172, 3);
    }
    if (v == 2) {
      put(obj("paper", 0, 67, 85, 335, 503, -3));
      photo(0, 45, 70, 314, 320, [0, 9, 4, 6, 1][k % 5], -4);
      photo(1, 196, 305, 226, 244, 0, 5);
      tape(224, 287, 155, 9);
      title(52, 566, 380, 106);
    }
  } else {
    if (v == 0) {
      photo(0, 52, 63, 275, 556, [9, 2, 1, 3, 6][k % 5]);
      title(351, 90, 82, 340);
      tape(92, 54, 152, -8);
    }
    if (v == 1) {
      photo(0, 140, 56, 273, 317, [9, 0, 4, 1, 9][k % 5]);
      photo(1, 140, 384, 273, 249, 9);
      title(43, 203, 78, 352);
      tape(222, 356, 154, 5);
    }
    if (v == 2) {
      photo(0, 45, 95, 170, 485, 16);
      photo(2, 238, 350, 190, 255, [0, 2, 3, 9, 4][k % 5], 3);
      title(302, 57, 85, 286);
      tape(115, 96, 142, -5);
    }
  }
  let style = (k + v * 3) % 6;
  if (style == 0 || style == 3)
    put(obj("paper", 0, 50, 70, 374, 548, style == 0 ? 2 : -2, 0.72), 1);
  let note = (x, y, w, h) => word(notes[k], x, y, w, h, 23, font, 1, vert);
  if (vert) {
    switch (style) {
      case 0:
        note(197, 114, 182, 414);
        photo(1, 76, 219, 103, 205, 9, 0, 1);
        break;
      case 1:
        photo(2, 58, 72, 216, 346, 2, 0, 1);
        note(296, 73, 122, 528);
        tape(61, 469, 192, -4, 1);
        break;
      case 2:
        photo(1, 70, 410, 315, 193, 12, 0, 1);
        note(58, 63, 341, 320);
        break;
      case 3:
        note(89, 105, 235, 457);
        tape(289, 306, 237, 90, 1);
        break;
      case 4:
        photo(1, 55, 71, 355, 174, 10, 0, 1);
        note(75, 276, 321, 330);
        break;
      case 5:
        photo(3, 48, 66, 142, 500, 9, 0, 1);
        note(217, 102, 190, 484);
        break;
    }
  } else {
    switch (style) {
      case 0:
        note(88, 128, 306, 285);
        photo(1, 82, 431, 307, 120, 15, 1, 1);
        break;
      case 1:
        photo(2, 62, 62, 344, 227, 9, 0, 1);
        note(63, 330, 350, 279);
        break;
      case 2:
        note(63, 90, 350, 280);
        photo(2, 167, 378, 222, 241, 0, 4, 1);
        break;
      case 3:
        tape(157, 67, 167, -5, 1);
        note(93, 155, 296, 405);
        break;
      case 4:
        photo(1, 61, 78, 357, 174, 12, 0, 1);
        note(66, 295, 343, 301);
        break;
      case 5:
        photo(3, 62, 64, 161, 178, 7, 0, 1);
        photo(1, 245, 62, 163, 180, 7, 0, 1);
        note(59, 302, 353, 317);
        break;
    }
  }
  return arr;
}
let filterG = 0,
  routeG = "insert";
themeFilter.add(new Option("所有主题", "-1"));
themes.forEach((n, i) => themeFilter.add(new Option(n, i)));
function tiny(arr, width) {
  let a = document.createElement("div");
  a.className = "thumbSpread";
  a.style.width = width + "px";
  a.style.height = (width * 700) / 960 + "px";
  let sub = sheet(arr);
  sub.style.transform = "scale(" + width / 960 + ")";
  a.append(sub);
  return a;
}
function launchG(route = "insert", g = 0) {
  routeG = route;
  themeFilter.value = -1;
  guide.textContent =
    route == "default"
      ? "选中后作为新页的默认版式，保留已有页面。"
      : "选中后插入到当前跨页之后，保留原页。照片和文字都可以替换。";
  gallery.showModal();
  showGroup(g);
}
function showGroup(g) {
  filterG = g;
  galleryList.replaceChildren();
  gallery.scrollTop = 0;
  let k = Number(themeFilter.value);
  [...gallery.querySelectorAll(".ghead button")].forEach(
    (e, i) => (e.className = i == g ? "on" : ""),
  );
  galleryNames.forEach((title, id) => {
    if (
      (g && Math.floor(id / 30) != g - 1) ||
      (k >= 0 && Math.floor((id % 30) / 3) != k)
    )
      return;
    let btn = document.createElement("button");
    btn.append(tiny(generateSpread(id), 202), title);
    btn.onclick = () => {
      gallery.close();
      if (routeG == "default") {
        planId = id + 6;
        previewBook();
        updateMore();
      } else {
        if (folio.open) folio.close();
        insertTemplate(id);
      }
    };
    galleryList.append(btn);
  });
}
function insertTemplate(id) {
  if (turning || !ready) return;
  beginCurl(1, true, id + 6);
  finishCurl(true);
}
function updateMore() {
  let b = layoutSet.querySelector(".more");
  if (b)
    b.textContent =
      planId >= 6 ? galleryNames[planId - 6] : "更多横竖版式 · 60";
}
const galleryForm = bookForm;
bookForm = function (m = null) {
  galleryForm(m);
  let b = document.createElement("button");
  b.type = "button";
  b.className = "more";
  b.onclick = () => launchG("default");
  layoutSet.append(b);
  updateMore();
};
const galleryPreview = previewBook;
previewBook = function () {
  galleryPreview();
  let b = layoutSet.lastElementChild;
  if (b && layoutSet.children.length == 7) {
    b.className = "more";
    updateMore();
  }
};
const galleryFolio = folioView;
folioView = function () {
  galleryFolio();
  if (!folio.open) return;
  let h = folio.querySelector("h3");
  h.innerHTML = "在当前页后插入　" + btn("浏览 60 款横竖版式 →", "launchG()");
};
const prevPanel = panel;
panel = function (n, ...args) {
  if (n != 4) return prevPanel(n, ...args);
  mode = 4;
  target = frameTarget = null;
  [...nav.children].forEach((e, i) => (e.className = i == 4 ? "on" : ""));
  $("title").textContent = "排版图册 · 60";
  tabs.innerHTML =
    btn("全部", "launchG()") +
    btn("横排 30", "launchG(undefined,1)") +
    btn("竖排 30", "launchG(undefined,2)") +
    "<div class=templateHelp>点缩略图插入新跨页，原页保留。</div>" +
    btn("✧ 当前页自动排版", "layout(0)");
  L.className = "templateList";
  L.replaceChildren();
  L.parentNode.scrollTop = 0;
  for (let i = 0; i < 30; i++)
    for (let id of [i, i + 30]) {
      let b = document.createElement("button");
      b.append(
        tiny(generateSpread(id), Math.min(194, L.clientWidth - 8)),
        galleryNames[id],
      );
      b.onclick = () => insertTemplate(id);
      L.append(b);
    }
};
