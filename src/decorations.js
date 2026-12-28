let deco = {},
  selectedSticker = -1;
const versions = [
    "素面",
    "贴照",
    "方窗",
    "拱窗",
    "圆窗",
    "小窗",
    "腰封",
    "书袋",
    "束带",
    "满版",
    "烫金",
    "拼贴",
  ],
  cloth = [
    "#dac4a5",
    "#8b9888",
    "#d3a28f",
    "#99a7a7",
    "#ede4d3",
    "#755044",
    "#ab9278",
    "#aeafa0",
    "#253845",
    "#604956",
    "#bdc7c7",
    "#afa488",
  ];
function coverDefaults(m) {
  let j = m.skin;
  return structuredClone(
    m.deco || {
      kind: [2, 9, 1, 2, 9, 8, 6, 9, 10, 9, 1, 9][j],
      pic: [36, 42, 46, 39, 38, 41, 40, 45, 52, 56, 49, 50][j],
      show: true,
      stickers: [],
    },
  );
}
function picUrl(v) {
  return pics[v] || v;
}
const coverOriginal = makeCover;
makeCover = function (m, n = 0) {
  let b = coverOriginal(m, n),
    a = coverDefaults(m),
    k = a.kind,
    photo = picUrl(a.pic);
  b.className = "cover" + (k == 1 ? " floral" : k == 9 ? " forest" : "");
  b.style.background =
    k == 9
      ? "linear-gradient(#51432a0a,#5a43232e),url(" + photo + ") center/cover"
      : cloth[m.skin];
  b.style.color =
    [5, 8, 9].includes(m.skin) && ![6, 7, 9].includes(k)
      ? "#fcf3e3"
      : "#463728";
  let i = b.querySelector("i"),
    label = b.querySelector("b");
  if (!i) {
    i = document.createElement("i");
    b.prepend(i);
  }
  i.style.backgroundImage = "url(" + photo + ")";
  if (k >= 2 && k <= 5)
    i.className = "window " + ["", "", "", "archWin", "roundWin", "miniWin"][k];
  if (![1, 2, 3, 4, 5, 7, 11].includes(k)) i.remove();
  if (k == 7) {
    i.style.transform = "rotate(9deg)";
    label.before(
      Object.assign(document.createElement("div"), { className: "envelope" }),
    );
  }
  if (k == 8) b.insertAdjacentHTML("beforeend", "<div class=elastic></div>");
  if (k == 6) label.className = "titleBand";
  if (k == 10) label.className = "metal";
  if (!a.show) label.className = "ghost";
  b.title = m.name;
  a.stickers.forEach((st, j) => {
    let f = document.createElement("div");
    f.className = "decal";
    f.style.cssText =
      "background-image:url(" +
      (st.type == 0
        ? tapes[st.id]
        : st.type == 1
          ? stamps[st.id]
          : pics[st.id]) +
      ");width:" +
      st.w +
      "%;aspect-ratio:" +
      (st.type == 0 ? 4 : 1) +
      ";left:" +
      st.x +
      "%;top:" +
      st.y +
      "%;transform:rotate(" +
      st.r +
      "deg)";
    if (st.type == 2) f.style.border = "3px solid #fffaf1";
    f.dataset.sticker = j;
    b.append(f);
  });
  return b;
};
let formLeft = swatches.parentElement;
swatches.insertAdjacentHTML(
  "afterend",
  "<div id=coverKinds></div><div id=coverOptions></div><div id=coverPhotos></div>",
);
let basicPreview = previewBook;
previewBook = function () {
  basicPreview();
  mock.firstChild.replaceWith(
    makeCover({ name: nameIn.value || "未命名手帐", skin, deco }),
  );
  let focus = mock.querySelector('[data-sticker="' + selectedSticker + '"]');
  if (focus) focus.classList.add("chosenDecal");
  [...coverKinds.children].forEach(
    (b, i) => (b.className = i == deco.kind ? "on" : ""),
  );
};
function switchVersion(k) {
  deco.kind = k;
  deco.show = k != 0;
  if (k == 0) {
    deco.stickers = [];
    selectedSticker = -1;
  }
  if (k == 11 && !deco.stickers.length)
    deco.stickers = [
      { type: 0, id: 1, w: 59, x: 17, y: 12, r: -7 },
      { type: 1, id: 4, w: 29, x: 63, y: 52, r: 9 },
    ];
  coverTools();
  previewBook();
}
function coverTools() {
  coverOptions.innerHTML =
    "<label><input type=checkbox " +
    (deco.show ? "checked" : "") +
    ' onchange="deco.show=this.checked;previewBook()">书名</label>' +
    btn("换照片", "palette(2)") +
    btn("＋ 胶带", "palette(0)") +
    btn("＋ 贴纸", "palette(1)") +
    btn("＋ 小照", "palette(3)");
  if (deco.stickers[selectedSticker])
    coverOptions.insertAdjacentHTML(
      "beforeend",
      btn("−", "transformDecal(-6)") +
        btn("＋", "transformDecal(6)") +
        btn("旋转", "transformDecal(0)") +
        btn("移除", "transformDecal(null)"),
    );
  coverOptions.querySelectorAll("button").forEach((b) => (b.type = "button"));
}
function transformDecal(n) {
  let st = deco.stickers[selectedSticker];
  if (n === null) {
    deco.stickers.splice(selectedSticker, 1);
    selectedSticker = -1;
  } else if (n === 0) st.r += 15;
  else st.w = Math.max(10, Math.min(84, st.w + n));
  previewBook();
  coverTools();
}
function setImage(v) {
  deco.pic = v;
  if (![1, 2, 3, 4, 5, 7, 9, 11].includes(deco.kind)) deco.kind = 2;
  previewBook();
}
function palette(t) {
  coverPhotos.replaceChildren();
  if (t == 2) {
    let u = document.createElement("button");
    u.type = "button";
    u.textContent = "导入";
    u.onclick = () => coverUpload.click();
    coverPhotos.append(u);
  }
  let ids =
    t == 0
      ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ...seq(24, 24)]
      : t == 1
        ? seq(0, stamps.length)
        : [...seq(36, 32), ...seq(0, 36)];
  ids.forEach((id) => {
    let b = document.createElement("button");
    b.type = "button";
    b.style.background =
      "url(" + (t == 0 ? tapes : t == 1 ? stamps : pics)[id] + ") center/cover";
    b.onclick = () => {
      if (t == 2) {
        setImage(id);
        return;
      }
      selectedSticker = deco.stickers.length;
      deco.stickers.push({
        type: t == 3 ? 2 : t,
        id,
        x: 19 + (selectedSticker % 4) * 5,
        y: 12 + (selectedSticker % 5) * 11,
        w: t == 0 ? 53 : 29,
        r: -7,
      });
      coverTools();
      previewBook();
    };
    coverPhotos.append(b);
  });
  coverPhotos.scrollLeft = 0;
}
coverUpload.onchange = async () => {
  let f = coverUpload.files[0];
  if (!f) return;
  let im = new Image();
  im.src = URL.createObjectURL(f);
  await im.decode();
  let c = document.createElement("canvas"),
    q = Math.min(1, 1100 / Math.max(im.width, im.height));
  c.width = im.width * q;
  c.height = im.height * q;
  c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  URL.revokeObjectURL(im.src);
  setImage(await journalStore.addCanvas(c, 0.9, pics));
  coverUpload.value = "";
};
mock.onpointerdown = (e) => {
  let el = e.target.closest(".decal");
  if (!el) return;
  e.preventDefault();
  selectedSticker = Number(el.dataset.sticker);
  let st = deco.stickers[selectedSticker],
    startX = e.clientX,
    startY = e.clientY,
    x = st.x,
    y = st.y,
    w = el.parentElement.clientWidth,
    h = el.parentElement.clientHeight;
  el.setPointerCapture(e.pointerId);
  el.onpointermove = (ev) => {
    st.x = Math.max(
      0,
      Math.min(100 - st.w, x + (100 * (ev.clientX - startX)) / w),
    );
    st.y = Math.max(
      0,
      Math.min(
        100 - (el.offsetHeight * 100) / h,
        y + (100 * (ev.clientY - startY)) / h,
      ),
    );
    el.style.left = st.x + "%";
    el.style.top = st.y + "%";
  };
  el.onpointerup = () => {
    previewBook();
    coverTools();
  };
};
const oldForm = bookForm;
bookForm = function (m = null) {
  deco = coverDefaults(m || { skin: library.length % 12 });
  selectedSticker = -1;
  oldForm(m);
  coverKinds.innerHTML = versions
    .map((v, i) =>
      btn(v, "switchVersion(" + i + ")").replace(
        "<button",
        "<button type=button",
      ),
    )
    .join("");
  [...swatches.children].forEach((b, i) => (b.style.background = cloth[i]));
  coverTools();
  palette(2);
  previewBook();
};
const doMeta = meta.onsubmit;
meta.onsubmit = (e) => {
  if (!nameIn.value.trim()) {
    e.preventDefault();
    return;
  }
  doMeta(e);
  let m = editing || library.at(-1);
  m.deco = structuredClone(deco);
  storeLibrary();
  drawShelf();
};
const drawOriginal = drawShelf;
drawShelf = function () {
  drawOriginal();
  let recent;
  try {
    recent = localStorage.getItem("still.lastWritten");
  } catch {}
  const books = [...volumes.querySelectorAll("[data-id]")];
  books.sort(
    (a, b) => Number(b.dataset.id === recent) - Number(a.dataset.id === recent),
  );
  for (const el of books)
    volumes.insertBefore(el.parentElement, volumes.lastElementChild);
  books.forEach((el) => {
    if (el.dataset.id === recent) {
      el.classList.add("resumeBook");
      el.setAttribute("aria-label", el.title + "，接着写");
    }
    let m = library.find((a) => a.id == el.dataset.id);
    if (!coverDefaults(m).show) {
      const info = el.nextElementSibling.firstChild;
      info.firstChild.textContent = m.name;
      info.title = m.name + " · " + m.count + " 跨页";
    }
  });
};
function folioView() {
  if (turning) return;
  tiles.replaceChildren();
  addPlans.replaceChildren();
  function tile(arr, label, fn, where) {
    let b = document.createElement("button"),
      wrap = document.createElement("div");
    wrap.className = "mini";
    wrap.append(sheet(arr));
    b.append(wrap, label);
    b.onclick = () => {
      folio.close();
      fn();
    };
    where.append(b);
    return b;
  }
  pages.forEach((a, i) => {
    let b = tile(
      a,
      "第 " + (i + 1) + " 组",
      () => {
        page = i;
        items = pages[i];
        resetPage();
      },
      tiles,
    );
    if (i == page) b.className = "on";
  });
  plans.forEach((name, j) =>
    tile(
      newPage(j),
      name,
      () => {
        beginCurl(1, true, j);
        finishCurl(true);
      },
      addPlans,
    ),
  );
  folio.showModal();
}
const lastControls = controls;
controls = function () {
  lastControls();
  foot.insertAdjacentHTML("beforeend", btn("页览", "folioView()"));
  imprintFooter();
};
