let cvSteps = [],
  cvPointer = 0,
  cvBusy = false,
  cvTab = 2;
const cvForm = bookForm,
  cvPreview = previewBook,
  cvPalette = palette,
  cvTools = coverTools;
coverPhotos.insertAdjacentHTML("afterend", '<div id="tryTools"></div>');
formactions.insertAdjacentHTML(
  "afterbegin",
  "<small>仅在保存后更新书架</small>",
);
formactions.lastElementChild.textContent = "保存手帐";
function cvState() {
  return { skin, deco: structuredClone(deco), selectedSticker, tab: cvTab };
}
function cvSame(a, b) {
  return (
    a.skin === b.skin &&
    a.deco.pic === b.deco.pic &&
    a.deco.show === b.deco.show &&
    a.deco.kind === b.deco.kind &&
    JSON.stringify(a.deco.stickers) === JSON.stringify(b.deco.stickers)
  );
}
function cvRecord() {
  if (cvBusy || !cvSteps.length || !editor.open) return;
  let now = cvState();
  if (!cvSame(cvSteps[cvPointer], now)) {
    cvSteps.splice(cvPointer + 1);
    cvSteps.push(now);
    cvPointer++;
  } else {
    cvSteps[cvPointer].selectedSticker = selectedSticker;
    cvSteps[cvPointer].tab = cvTab;
  }
  cvDraw();
}
function cvDraw() {
  if (!document.getElementById("cvBack")) return;
  cvBack.disabled = !cvPointer;
  cvNext.disabled = cvPointer >= cvSteps.length - 1;
  cvStart.disabled = cvSame(cvSteps[0], cvState());
  let st = deco.stickers[selectedSticker],
    same = st && st.type === (cvTab === 3 ? 2 : cvTab) && cvTab !== 2;
  let hint =
    cvTab === 2
      ? "点照片试换封面主图"
      : same
        ? "点其他款式可原位替换"
        : "点选试贴，连续点选只换一张";
  tryTools.innerHTML =
    '<span class="coverHeading">' +
    hint +
    "</span>" +
    (st
      ? '<button type=button class=keep onclick="cvKeep()">保留并加下一张</button>'
      : "") +
    (deco.stickers.length
      ? '<button type=button onclick="cvClear()">清空贴饰</button>'
      : "");
  let opts = coverOptions.querySelectorAll("button");
  ["主图", "胶带", "贴纸", "小照"].forEach((v, i) => {
    if (opts[i]) {
      opts[i].textContent = v;
      opts[i].classList.toggle("modeOn", [2, 0, 1, 3][i] == cvTab);
    }
  });
  coverPhotos.classList.toggle("tapeMode", cvTab == 0);
  [...coverPhotos.children].forEach((b) =>
    b.classList.toggle(
      "picked",
      b.dataset.material != null &&
        Number(b.dataset.material) ===
          (cvTab === 2 ? deco.pic : same ? st.id : -1),
    ),
  );
}
function cvRestore(data) {
  cvBusy = true;
  skin = data.skin;
  deco = structuredClone(data.deco);
  selectedSticker = data.selectedSticker;
  coverTools();
  palette(data.tab);
  previewBook();
  cvBusy = false;
  cvDraw();
}
function cvJump(delta) {
  let p = cvPointer + delta;
  if (p < 0 || p >= cvSteps.length) return;
  cvPointer = p;
  cvRestore(cvSteps[p]);
}
function cvReset() {
  cvRestore({ ...cvSteps[0], selectedSticker: -1, tab: 2 });
  cvRecord();
}
function cvKeep() {
  selectedSticker = -1;
  coverTools();
  previewBook();
}
function cvClear() {
  deco.stickers = [];
  cvKeep();
}
previewBook = function () {
  cvPreview();
  cvRecord();
};
coverTools = function () {
  cvTools();
  if (!cvBusy) cvDraw();
};
palette = function (t) {
  cvTab = t;
  cvPalette(t);
  let ids =
    t === 0
      ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ...seq(24, 24)]
      : t === 1
        ? seq(0, stamps.length)
        : [...seq(36, 32), ...seq(0, 36)];
  ids.forEach((id, i) => {
    let b = coverPhotos.children[i + (t == 2 ? 1 : 0)];
    b.dataset.material = id;
    if (t == 2) return;
    b.onclick = () => {
      let st = deco.stickers[selectedSticker],
        type = t == 3 ? 2 : t;
      if (st) {
        if (st.type !== type) st.w = type == 0 ? 52 : 29;
        Object.assign(st, { type, id });
        st.x = Math.min(st.x, 100 - st.w);
        st.y = Math.min(st.y, 100 - (st.w * 0.74) / (type == 0 ? 4 : 1));
      } else {
        selectedSticker = deco.stickers.length;
        deco.stickers.push({
          type,
          id,
          x: 19 + (selectedSticker % 4) * 5,
          y: 12 + (selectedSticker % 5) * 11,
          w: type == 0 ? 53 : 29,
          r: -7,
        });
      }
      coverTools();
      previewBook();
    };
  });
  if (!cvBusy) cvDraw();
};
bookForm = function (m = null) {
  cvBusy = true;
  cvSteps = [];
  cvPointer = 0;
  cvForm(m);
  cvSteps = [cvState()];
  formTitle.innerHTML =
    '<span class="coverHeading">' +
    (m ? "换封面" : "新建手帐") +
    '</span><button type=button id=cvBack onclick="cvJump(-1)">↶ 撤销</button><button type=button id=cvNext onclick="cvJump(1)">↷ 重做</button><button type=button id=cvStart onclick="cvReset()">恢复原封面</button>';
  inkButton(cvBack, "undo", "撤销");
  inkButton(cvNext, "redo", "重做");
  cvBusy = false;
  cvDraw();
  editor.scrollTop = 0;
};
editor.addEventListener("keydown", (e) => {
  if (gallery.open || e.target.matches("input,textarea,select")) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() == "z") {
    e.preventDefault();
    cvJump(e.shiftKey ? 1 : -1);
  }
  if ((e.key === "Backspace" || e.key === "Delete") && selectedSticker >= 0) {
    e.preventDefault();
    transformDecal(null);
  }
});
