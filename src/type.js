const groupsType = [
  [
    "Allura",
    "GreatVibes",
    "PinyonScript",
    "MrsSaintDelafield",
    "Parisienne",
    "Sacramento",
    "Italianno",
    "Snell Roundhand",
    "Savoye LET",
    "Apple Chancery",
    "Brush Script MT",
    "Bradley Hand",
    "Noteworthy",
    "Zapfino",
    "Marker Felt",
    "Chalkboard SE",
    "Chalkduster",
    "Papyrus",
    "Trattatello",
  ],
  [
    "Didot",
    "Baskerville",
    "American Typewriter",
    "Hoefler Text",
    "Georgia",
    "Copperplate",
    "Optima",
    "Herculanum",
    "Courier New",
    "Futura",
    "Avenir Next",
    "Times New Roman",
  ],
  [
    "MaShanZheng",
    "LongCang",
    "ZhiMangXing",
    "LiuJianMaoCao",
    "ZCOOLXiaoWei",
    "LingWai SC",
    "HanziPen SC",
    "Xingkai SC",
    "Kaiti SC",
    "Songti SC",
    "STFangsong",
    "Weibei SC",
    "Libian SC",
    "Yuanti SC",
    "Wawati SC",
    "Yuppy SC",
    "PingFang SC",
  ],
];
const zhNames = [
  "马善政 · 毛笔楷书",
  "龙藏 · 硬笔手写",
  "志莽行书",
  "刘建毛草 · 草书",
  "站酷小薇 · 秀气宋体",
  "翩翩体",
  "手札体",
  "行楷",
  "楷体",
  "宋体",
  "华文仿宋",
  "魏碑",
  "隶变",
  "圆体",
  "娃娃体",
  "雅痞",
  "苹方",
];
let typeGroup = 0;
const textItem = (a) => a && ["script", "words", "label"].includes(a.k),
  typeFace = face,
  typePanel = panel,
  typeSelect = select,
  typeEdit = edit;
function point(a) {
  return a.size || (a.k == "label" ? 24 : a.k == "script" ? 23 : 20);
}
function currentFont(a) {
  return (
    a?.font ||
    (a?.k == "script"
      ? "Snell Roundhand"
      : a?.k == "label"
        ? "Georgia"
        : "Kaiti SC")
  );
}
// Use the embedded subset only when it can render the entire text block.
function blockFont(name, text) {
  const chars = typeof previewChars !== "undefined" && previewChars[name];
  return chars &&
    Array.from(text).every((c) => /\s/.test(c) || chars.includes(c))
    ? name + "Preview"
    : name;
}
function styleType(f, a) {
  f.style.fontFamily =
    '"' +
    blockFont(currentFont(a), a.v) +
    '", ' +
    (a.k == "script" || currentFont(a) == "Snell Roundhand" ? "Allura, " : "") +
    '"Kaiti SC", ' +
    blockFont("LongCang", a.v) +
    ", serif";
  f.style.fontSize = point(a) + "px";
  if (a.space != null) f.style.letterSpacing = a.space + "px";
  if (a.leading) f.style.lineHeight = a.leading;
  if (a.ink) f.style.color = a.ink;
}
face = function (a) {
  let f = typeFace(a);
  if (textItem(a)) styleType(f, a);
  return f;
};
function openTypes(g = typeGroup, keep = false) {
  typeGroup = g;
  mode = 2;
  target = frameTarget = null;
  let a = textItem(items[sel]) ? items[sel] : null,
    scroll = L.parentNode.scrollTop;
  [...nav.children].forEach((e, i) => (e.className = i == 2 ? "on" : ""));
  $("title").textContent = "字体 · 48";
  tabs.innerHTML =
    "<div class=line>" +
    btn("＋ 英文", "addType(0)") +
    btn("＋ 横排", "addType(1)") +
    btn("＋ 竖排", "addType(2)") +
    "</div>";
  if (a)
    tabs.insertAdjacentHTML(
      "beforeend",
      '<div class=line>字号<input type=number min=9 max=96 value="' +
        Math.round(point(a)) +
        '" onchange="setType(0,this.value)">字距<input type=number min=-2 max=20 value="' +
        (a.space ?? (a.k == "words" ? 2 : a.k == "label" ? 3 : 0)) +
        '" onchange="setType(1,this.value)"></div><div class=line>行距<input type=number min=1 max=4 step=.1 value="' +
        (a.leading || (a.k == "words" ? 2 : 1.65)) +
        '" onchange="setType(2,this.value)">墨色<input type=color value="' +
        (a.ink || "#443b32") +
        '" onchange="setType(3,this.value)"></div>',
    );
  tabs.insertAdjacentHTML(
    "beforeend",
    ["英文手写", "英文印刷", "中文"]
      .map((v, i) =>
        btn(v, "openTypes(" + i + ")").replace(
          "<button",
          '<button class="' + (i == g ? "on" : "") + '"',
        ),
      )
      .join("") +
      "<div class=hint>" +
      (a ? "点字体应用到选中文字" : "点字体新建文字，双击即可书写") +
      "</div>",
  );
  L.className = "type";
  L.replaceChildren();
  groupsType[g].forEach((name, i) => {
    let b = document.createElement("button"),
      label = document.createElement("small"),
      sample = document.createElement("span");
    label.textContent =
      g == 2
        ? zhNames[i]
        : name + (name == "Snell Roundhand" ? " · 示例同款" : "");
    b.className = a && currentFont(a) == name ? "on" : "";
    sample.style.fontFamily = '"' + name + '",serif';
    sample.style.fontSize = (name == "Zapfino" ? 15 : g == 0 ? 23 : 19) + "px";
    sample.textContent = previewText(a);
    b.append(label, sample);
    b.onclick = () => {
      if (!a || a != items[sel]) addType(g == 2 ? 1 : 0, name);
      else {
        change((o) => {
          o.font = name;
          if (g != 2 && o.space == null) o.space = 0;
        });
        openTypes(g, true);
      }
    };
    L.append(b);
  });
  L.parentNode.scrollTop = keep ? scroll : 0;
  tabs.insertAdjacentHTML("beforeend", btn("＋ 日期贴", "dateSticker()"));
}
function previewText(a) {
  let v = a?.v?.trim().split("\n")[0];
  return v && (typeGroup == 2 ? /[\u3400-\u9fff]/ : /[a-z]/i).test(v)
    ? v.slice(0, 18)
    : typeGroup == 2
      ? "记录温柔的日常"
      : "A quiet afternoon";
}
function addType(n, name) {
  let en = n == 0;
  typeGroup = en ? (groupsType[1].includes(name) ? 1 : 0) : 2;
  add({
    ...obj(
      en ? "script" : "words",
      en ? "A quiet afternoon" : "写下今天的心情",
      290,
      235,
      380,
      en ? 165 : 280,
    ),
    font: name || (en ? "Snell Roundhand" : "Kaiti SC"),
    vert: n == 2,
    size: en ? 23 : 20,
  });
  openTypes();
  edit(sel);
  if (!document.getElementById("writeDialog")?.open)
    getSelection().selectAllChildren(B.children[sel].firstChild);
}
function setType(k, v) {
  if (!textItem(items[sel])) return;
  change(
    (a) =>
      (a[["size", "space", "leading", "ink"][k]] =
        k == 3
          ? v
          : Math.max([9, -2, 1][k], Math.min([96, 20, 4][k], Number(v)))),
  );
  openTypes(typeGroup, true);
}
panel = function (n, ...args) {
  if (n == 2) return openTypes();
  typePanel(n, ...args);
};
select = function (i) {
  let before = sel;
  typeSelect(i);
  let a = items[i];
  if (textItem(a)) {
    bar.querySelector("select")?.remove();
    bar.insertAdjacentHTML("afterbegin", btn("字体", "openTypes()"));
    let g = groupsType.findIndex((l) => l.includes(currentFont(a)));
    if (mode === 6) return;
    if (mode != 2 || before != i) openTypes(Math.max(g, 0));
    else openTypes(typeGroup, true);
  } else if (mode == 2) openTypes(typeGroup, true);
};
edit = function (i) {
  typeEdit(i);
  if (!textItem(items[i])) return;
  let f = B.children[i].firstChild;
  f.addEventListener(
    "input",
    () => {
      if (mode == 2)
        L.querySelectorAll("span").forEach(
          (el) => (el.textContent = previewText(items[i])),
        );
    },
    { once: false },
  );
};
