skins.push(
  "url(" + tapes[4] + ") center/auto 18%",
  "url(" + pics[45] + ") center/cover",
  "#1d3644",
  "url(" + pics[53] + ") center/cover",
  "#efe6dc",
  "url(" + pics[50] + ") center/cover",
);
let papers = [
    "奶油纸",
    "白笺",
    "点阵",
    "方格",
    "横线",
    "淡绿",
    "樱粉",
    "牛皮纸",
  ],
  plans = [
    "自由留白",
    "每日随笔",
    "胶片旅行",
    "读书摘录",
    "一周计划",
    "植物观察",
  ],
  paperId = 0,
  planId = 0;
function pageBackground(j = 0) {
  let base = [
    "#fcf5e8",
    "#fff",
    "#fcf8ef",
    "#faf7f0",
    "#fffaf4",
    "#edf1e6",
    "#f9edeb",
    "#e5cda6",
  ][j];
  return (
    (j == 2
      ? "radial-gradient(#9f8e766e 1px,transparent 1.4px) 0 0/20px 20px,"
      : j == 3
        ? "repeating-linear-gradient(#91857329 0 1px,transparent 1px 24px),repeating-linear-gradient(90deg,#91857329 0 1px,transparent 1px 24px),"
        : j == 4
          ? "repeating-linear-gradient(transparent 0 34px,#8e837335 34px 35px),"
          : "") +
    "linear-gradient(90deg,#56361308,transparent 12%,transparent 42%,#59320a12 48%,#59320a43 50%,#58341409 52%,transparent 57%,#fff3 80%,transparent)," +
    base
  );
}
function applyPaper() {
  document.documentElement.style.setProperty(
    "--page-bg",
    pageBackground(active?.paper || 0),
  );
}
function wordsAt(v, x, y, w, h, size = 20, font = "MaShanZheng") {
  return { ...obj("words", v, x, y, w, h), font, size, leading: 1.7 };
}
function newPage(j = 0) {
  if (j == 1)
    return [
      wordsAt("A little moment", 60, 55, 385, 90, 44, "Allura"),
      obj("photo", 36, 74, 164, 310, 377, -2),
      obj("tape", 0, 122, 150, 180, 46, -8),
      wordsAt("写下今天的心情…", 553, 90, 336, 540, 22, "LongCang"),
    ];
  if (j == 2)
    return [
      wordsAt("On the road", 58, 38, 390, 80, 46, "Allura"),
      { ...setDesign(17), x: 58, y: 150, slots: [44, 45, 50] },
      wordsAt("沿途见闻", 60, 486, 350, 134),
      { ...setDesign(16), x: 745, y: 113, slots: [38, 39, 41] },
      wordsAt("旅行笔记", 532, 140, 193, 390, 23, "LongCang"),
    ];
  if (j == 3)
    return [
      wordsAt("Reading notes", 72, 60, 335, 84, 40, "Allura"),
      wordsAt("书名　／　作者", 72, 170, 350, 62),
      wordsAt("摘录", 72, 282, 354, 328),
      obj("paper", 0, 534, 80, 372, 535, -2, 0.6),
      wordsAt("我的感想", 570, 125, 300, 426, 22, "LongCang"),
      obj("tape", 6, 623, 60, 175, 47, 6),
    ];
  if (j == 4)
    return ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN", "NOTES"].flatMap(
      (v, i) => [
        wordsAt(
          v,
          55 + 480 * (i >> 2),
          42 + (i % 4) * 156,
          338,
          38,
          16,
          "Baskerville",
        ),
        wordsAt(
          "□  ",
          55 + 480 * (i >> 2),
          84 + (i % 4) * 156,
          355,
          109,
          19,
          "LongCang",
        ),
      ],
    );
  if (j == 5)
    return [
      obj("photo", 46, 84, 105, 308, 392),
      obj("tape", 1, 112, 92, 205, 50, -5),
      wordsAt("Botanical study", 85, 530, 335, 85, 37, "Allura"),
      {
        ...wordsAt("草木观察", 775, 78, 102, 420, 32, "MaShanZheng"),
        vert: true,
      },
      wordsAt("地点　天气\n\n观察笔记", 556, 152, 213, 380, 21, "LongCang"),
    ];
  return [];
}
function makeCover(m, n = 0) {
  let b = document.createElement("button"),
    j = m.skin;
  b.type = "button";
  b.className =
    "cover " +
    ([1, 4, 6, 7, 9, 11].includes(j)
      ? "forest"
      : j == 2 || j == 10
        ? "floral"
        : "");
  b.style.background = skins[j];
  b.style.setProperty("--tilt", ["-2deg", "1deg", "-1deg", "2deg"][n % 4]);
  b.style.setProperty("--ribbon", ["#c6b393", "#57624d", "#a66f5a"][j % 3]);
  b.innerHTML =
    "<em></em>" + (b.classList.contains("forest") ? "" : "<i></i>") + "<b></b>";
  b.querySelector("b").textContent = m.name;
  if ([5, 8].includes(j)) b.style.color = "#fff0d9";
  if (b.querySelector("i"))
    b.querySelector("i").style.backgroundImage =
      "url(" + pics[[36, 42, 46, 39, 38, 41, 40, 45, 52, 56, 49, 50][j]] + ")";
  return b;
}
const baseDraw = drawShelf;
drawShelf = function () {
  baseDraw();
  let covers = volumes.querySelectorAll(".cover:not(.blank)");
  library
    .filter((m) => !category || m.cat == category)
    .forEach((m, i) => {
      let b = makeCover(m, i);
      covers[i].replaceWith(b);
      b.dataset.id = m.id;
      b.onclick = () => openVolume(m);
    });
};
meta.innerHTML =
  '<h2 id=formTitle></h2><div><label class=fieldName for=nameIn>本子名称</label><input id=nameIn required maxlength=20><label class=fieldName for=catIn>分类</label><input id=catIn list=cats maxlength=12 required><datalist id=cats></datalist><label class=fieldName>封面</label><div id=swatches></div><label class=fieldName>整本纸张</label><div id=paperSet></div><label class=fieldName>新页排版</label><div id=layoutSet></div></div><div id=mock></div><div id=formactions><button type=button onclick="editor.close()">取消</button> <button class=darkbtn>确定</button></div>';
function previewBook() {
  mock.replaceChildren();
  mock.append(makeCover({ name: nameIn.value.trim() || "未命名手帐", skin }));
  let q = document.createElement("div");
  q.id = "mockSpread";
  q.style.setProperty("--page-bg", pageBackground(paperId));
  q.append(sheet(newPage(planId)));
  mock.append(q);
  let small = document.createElement("small");
  small.textContent = editing
    ? "换纸保留现有内容，版式用于新页"
    : "封面和内页预览";
  mock.append(small);
  [swatches, paperSet, layoutSet].forEach((p, k) =>
    [...p.children].forEach(
      (b, i) =>
        (b.className =
          i == [skin, paperId, planId][k] ? (k ? "on" : "active") : ""),
    ),
  );
}
nameIn.oninput = previewBook;
bookForm = function (m = null) {
  editing = m;
  skin = m?.skin ?? library.length % skins.length;
  paperId = m?.paper || 0;
  planId = m?.plan || 0;
  formTitle.textContent = m ? "手帐设置" : "新建手帐";
  nameIn.value = m?.name || "";
  nameIn.placeholder = "给这本手帐起个名字";
  catIn.value = m?.cat || category || "日常";
  [skins, papers, plans].forEach((arr, k) => {
    let p = [swatches, paperSet, layoutSet][k];
    p.replaceChildren();
    arr.forEach((v, i) => {
      let b = document.createElement("button");
      b.type = "button";
      if (k) b.textContent = v;
      if (k === 1) {
        let sample = document.createElement("span");
        sample.style.background = pageBackground(i)
          .replaceAll("20px", "8px")
          .replaceAll("24px", "9px")
          .replaceAll("34px", "10px")
          .replaceAll("35px", "11px");
        b.prepend(sample);
      } else if (!k) b.style.background = v;
      b.onclick = () => {
        if (!k) skin = i;
        else if (k == 1) paperId = i;
        else planId = i;
        previewBook();
      };
      p.append(b);
    });
  });
  previewBook();
  editor.showModal();
};
const submitOld = meta.onsubmit;
meta.onsubmit = (e) => {
  if (!nameIn.value.trim()) {
    e.preventDefault();
    nameIn.focus();
    return;
  }
  submitOld(e);
  let m = editing || library.at(-1);
  m.paper = paperId;
  m.plan = planId;
  storeLibrary();
  applyPaper();
};
const openOld = openVolume;
let opening = null;
openVolume = function (m) {
  let el = [...volumes.querySelectorAll("[data-id]")].find(
    (b) => b.dataset.id == m.id,
  );
  opening = el?.getBoundingClientRect();
  openOld(m);
};
const resetOld = resetPage;
resetPage = function () {
  applyPaper();
  resetOld();
  if (!opening || !active) return;
  let start = opening;
  opening = null;
  fit();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let r = B.getBoundingClientRect(),
    cover = makeCover(active),
    w = r.width / 2;
  cover.style.cssText +=
    ";position:fixed;z-index:90;pointer-events:none;left:" +
    (r.left + w) +
    "px;top:" +
    r.top +
    "px;width:" +
    w +
    "px;height:" +
    r.height +
    "px;transform-origin:0 50%;";
  document.body.append(cover);
  cover.animate(
    [
      {
        transform:
          "translate(" +
          (start.left - r.left - w) +
          "px," +
          (start.top + start.height / 2 - r.top - r.height / 2) +
          "px) scale(" +
          start.width / w +
          "," +
          start.height / r.height +
          ") rotate(-2deg)",
      },
      { transform: "perspective(1500px) rotateY(0deg)", offset: 0.38 },
      {
        transform: "perspective(1500px) rotateY(-93deg)",
        offset: 0.72,
        opacity: 1,
      },
      { transform: "perspective(1500px) rotateY(-178deg)", opacity: 0 },
    ],
    { duration: 920, easing: "ease-in-out" },
  ).onfinish = () => cover.remove();
  B.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.34 }, { opacity: 1 }],
    850,
  );
};
header
  .querySelector("span")
  .insertAdjacentHTML("afterbegin", btn("本子设置", "bookForm(active)"));
