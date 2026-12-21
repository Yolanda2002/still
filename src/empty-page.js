function emptyHint() {
  if (items.length || B.querySelector(".emptyPage")) return;
  B.insertAdjacentHTML(
    "beforeend",
    '<div class="emptyPage"><button onclick="writeOnPage()"><svg viewBox="0 0 32 32"><path d="M6 25l2-7L23 3l5 5-15 15zM19 7l5 5M5 29h22"/></svg>写点什么<small>从一句话开始</small></button><button onclick="launchG()"><svg viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="24" rx="2"/><path d="M15 4v24m0-13h14"/></svg>选个排版<small>套用到这张空白页</small></button></div>',
  );
}
function writeOnPage() {
  if (turning || items.length) return;
  let a = wordsAt("写下今天的心情", 62, 95, 354, 478, 25, "LongCang");
  if (view90) Object.assign(a, { x: -4, y: 166, w: 490, h: 338, r: -90 });
  add(a);
  openTypes(2);
  edit(sel);
  if (!document.getElementById("writeDialog")?.open)
    getSelection().selectAllChildren(B.children[sel].firstChild);
}
function endBlank() {
  return !items.length && page == pages.length - 1;
}
function updateNext() {
  if (!edges?.length) return;
  edges[1].hidden = endBlank();
  edges[1].title =
    page + 1 < pages.length ? "点按或拖动翻到下一页" : "点按或拖动翻开新页";
  if (foot.children[5]) {
    foot.children[5].disabled = endBlank();
    foot.children[5].title = edges[1].title;
  }
}
const readLocate = locate,
  readRender = render,
  readTurn = turn,
  readInsert = insertTemplate,
  readProof = openProof;
locate = function () {
  readLocate();
  updateNext();
};
render = function () {
  readRender();
  emptyHint();
  updateNext();
};
turn = function (dir, plus = false) {
  if (dir == 1 && !plus && !pages[page + 1] && !turning && ready) {
    if (!items.length) return;
    beginCurl(1, false, 0);
    finishCurl(true);
  } else readTurn(dir, plus);
};
openProof = function (id, range) {
  readProof(id, range);
  if (!items.length && routeG != "default")
    chooseSpread.textContent = "套用到当前页";
};
insertTemplate = function (id) {
  if (!items.length && ready && !turning) {
    change(() => {
      items = generateSpread(id);
      sel = -1;
    });
    controls();
    return;
  }
  readInsert(id);
};
