const header = document.querySelector("header");
header.querySelector("div").hidden = true;
header.firstElementChild.innerHTML =
  '<button onclick="showShelf()"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>书架</button><em class="wordmark">Still.</em>';
header.insertAdjacentHTML(
  "beforeend",
  '<button id=bookName title="更改书名、分类和封面" onclick="bookForm(active)"></button>',
);
header.lastChild.style.cssText =
  "position:absolute;left:50%;transform:translateX(-50%)";
header
  .querySelector("span")
  .insertAdjacentHTML("afterbegin", btn("＋ 日期", "dateSticker()"));
const skins = [
  "#ddc9ab",
  "linear-gradient(#87908166,#26402e55),url(" + pics[42] + ") center/cover",
  "#cf9e87",
  "#939d9a",
  "url(" + pics[38] + ") center/cover",
  "#735246",
];
const shelfEl = $("shelf");
shelfEl.style.setProperty(
  "--grain",
  getComputedStyle(B, ":after").backgroundImage,
);
shelfEl.style.setProperty("--shade", "url(" + pics[43] + ")");
let library = [],
  active = null,
  category = "",
  editing = null,
  skin = 0;
function initShelf() {
  let tx = journalStore.write(),
    st = tx.objectStore("pages"),
    req = st.get("@library");
  req.onsuccess = () => {
    if (req.result) {
      library = req.result;
      journalStore
        .hydrate(library, pics)
        .then(() => drawShelf())
        .catch(storageFailure);
      return;
    }
    let legacy = [],
      r = st.openCursor();
    r.onsuccess = () => {
      let c = r.result;
      if (c) {
        if (/^\d{4}-\d\d-\d\d$/.test(c.key))
          legacy.push(...(c.value.pages || [c.value]));
        c.continue();
        return;
      }
      library = ["日常手帐", "旅行手帐", "花草手帐"].map((name, i) => ({
        id: "@book" + i,
        name,
        cat: ["日常", "旅行", "自然"][i],
        skin: i,
      }));
      let first = legacy.length ? legacy : [sample().slice(1)];
      [
        first,
        [
          [
            obj("photo", 42, 65, 80, 336, 470),
            obj("tape", 3, 88, 58, 230, 44, -5),
            obj("script", "Somewhere, slowly.", 560, 220, 330, 115),
          ],
        ],
        [
          [
            obj("photo", 46, 110, 150, 270, 345, -3),
            obj("tape", 1, 190, 120, 160, 45, 6),
            obj("words", "草木有声", 715, 160, 80, 250),
          ],
        ],
      ].forEach((arr, i) => {
        library[i].count = arr.length;
        st.put(
          journalStore.record({ pages: arr, page: arr.length - 1 }),
          library[i].id,
        );
      });
      st.put(library, "@library");
      tx.oncomplete = drawShelf;
    };
  };
}
function storeLibrary() {
  journalStore.saveLibrary(library);
}
function drawShelf() {
  filters.replaceChildren();
  volumes.replaceChildren();
  cats.replaceChildren();
  for (let c of ["", ...new Set(library.map((m) => m.cat))]) {
    let b = document.createElement("button");
    b.textContent = c || "全部";
    b.className = c == category ? "on" : "";
    b.onclick = () => {
      category = c;
      drawShelf();
    };
    filters.append(b);
    if (c) cats.append(new Option(c, c));
  }
  library.forEach((m, n) => {
    if (category && m.cat != category) return;
    let d = document.createElement("div"),
      j = m.skin;
    d.className = "volume";
    d.innerHTML =
      '<button class="cover ' +
      ([1, 4].includes(j) ? "forest" : j == 2 ? "floral" : "") +
      '"><em></em>' +
      ([1, 4].includes(j) ? "" : "<i></i>") +
      "<b></b></button><div><span></span><button>换封面</button></div>";
    let b = d.firstChild;
    b.style.background = skins[j];
    b.style.setProperty("--tilt", ["-2deg", "1deg", "-1deg", "2deg"][n % 4]);
    b.style.setProperty("--ribbon", ["#c6b393", "#57624d", "#a66f5a"][j % 3]);
    b.querySelector("b").textContent = m.name;
    if (j == 5) b.style.color = "#fff0d9";
    if (b.querySelector("i"))
      b.querySelector("i").style.backgroundImage =
        "url(" + pics[[36, 42, 48, 39, 38, 41][j]] + ")";
    b.onclick = () => openVolume(m);
    d.querySelector("span").textContent = m.cat + "　·　" + m.count + " 组跨页";
    d.querySelector(":scope > div > button").onclick = () => bookForm(m);
    volumes.append(d);
  });
  volumes.insertAdjacentHTML(
    "beforeend",
    '<div class=volume><button class="cover blank" onclick="bookForm()"><span>＋</span>添加手帐</button></div>',
  );
}
function bookForm(m = null) {
  editing = m;
  skin = m?.skin ?? library.length % 6;
  formTitle.textContent = m ? "编辑手帐" : "新建手帐";
  nameIn.value = m?.name || "";
  catIn.value = m?.cat || category || "日常";
  swatches.replaceChildren();
  skins.forEach((v, i) => {
    let b = document.createElement("button");
    b.type = "button";
    b.style.background = v;
    b.className = skin == i ? "active" : "";
    b.onclick = () => {
      skin = i;
      [...swatches.children].forEach(
        (el, k) => (el.className = k == i ? "active" : ""),
      );
    };
    swatches.append(b);
  });
  editor.showModal();
}
meta.onsubmit = (e) => {
  e.preventDefault();
  let m = editing || { id: "@" + crypto.randomUUID(), count: 1 };
  if (!nameIn.value.trim()) return;
  Object.assign(m, {
    skin,
    name: nameIn.value.trim(),
    cat: catIn.value.trim() || "日常",
  });
  if (!editing) library.push(m);
  category = "";
  storeLibrary();
  editor.close();
  drawShelf();
  if (!editing) openVolume(m);
  else if (active == m) bookName.textContent = m.name;
};
function showShelf() {
  if (turning) return;
  save();
  ready = false;
  active = null;
  drawShelf();
  shelfEl.hidden = false;
}
function openVolume(m) {
  key = m.id;
  active = m;
  ready = false;
  journalStore
    .getBook(key, pics)
    .then((book) => {
      if (active != m) return;
      pages = book?.pages || [newPage(m.plan)];
      page = book?.page || 0;
      items = pages[page];
      bookName.textContent = m.name;
      shelfEl.hidden = true;
      z = 1;
      ready = true;
      if (typeof phone === "undefined" || !phone.matches) frames();
      else {
        mode = 7;
        L.replaceChildren();
        target = frameTarget = null;
      }
      resetPage();
      fit();
    })
    .catch(storageFailure);
}
const oldSave = save;
save = function (manual = false) {
  if (!ready || !active) return;
  if (active.count != pages.length) {
    active.count = pages.length;
    storeLibrary();
  }
  oldSave(manual);
};
function dateSticker() {
  let d = new Date();
  add({
    ...obj(
      "words",
      d.toLocaleDateString("sv").replaceAll("-", " . "),
      55,
      45,
      265,
      55,
    ),
    font: "Baskerville",
    size: 18,
    space: 2,
  });
}
