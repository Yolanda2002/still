let view90 = false;
const old360Fit = fit,
  old360Controls = controls;
desk.insertAdjacentHTML(
  "beforeend",
  '<button class=turnView id=viewTurn onclick="turnDesk()">↻ 转本 90°</button>',
);
fit = function () {
  if (!view90) {
    old360Fit();
    return;
  }
  s =
    Math.min((desk.clientWidth - 56) / 700, (desk.clientHeight - 143) / 960) *
    z;
  B.style.setProperty("--s", s);
  pct.textContent = Math.round(z * 100) + "%";
};
onresize = fit;
// Keep the caret and soft keyboard active when turning the entire journal.
viewTurn.onpointerdown = viewTurn.onmousedown = (event) => {
  if (B.querySelector(".writing")) event.preventDefault();
};
function turnDesk() {
  if (turning) return;
  view90 = !view90;
  desk.classList.toggle("rotated", view90);
  inkButton(viewTurn, "rotate", view90 ? "转回原位" : "转本 90°");
  fit();
  const writing = B.querySelector(".writing");
  if (writing) writing.dispatchEvent(new Event("journalturn"));
  else if (sel >= 0) select(sel);
}
const save360Open = openVolume;
openVolume = function (m) {
  if (view90) turnDesk();
  save360Open(m);
};
const move360 = onpointermove;
onpointermove = (e) => {
  if (view90 && (drag || scaling)) {
    let q = scaling || drag,
      x = q.px ?? q.x,
      y = q.py ?? q.y;
    return move360({
      shiftKey: e.shiftKey,
      clientX: x + (e.clientY - y),
      clientY: y - (e.clientX - x),
    });
  }
  move360(e);
};
let familyChoice = -2,
  atlasOffset = 0,
  chosenProof = 60,
  proofRotation = false,
  proofRange = [];
let curated = [
  150, 60, 90, 120, 180, 210, 240, 270, 153, 64, 92, 122, 182, 213, 244, 273,
  155, 65, 94, 123, 185, 215, 245, 274,
];
const familyLabels = ["精选", ...sets, "旧版图册"];
let photoFilter = null;
const photoCounts = new Map();
function photoCount(id) {
  if (!photoCounts.has(id))
    photoCounts.set(
      id,
      generateSpread(id).reduce(
        (n, a) => n + (isFrame(a) ? specs[design(a)]?.boxes.length || 1 : 0),
        0,
      ),
    );
  return photoCounts.get(id);
}
function ids360(k) {
  if (k === "photos")
    return seq(0, 300).filter(
      (id) => Math.min(3, photoCount(id)) === photoFilter,
    );
  return k == -2 ? curated : k == -1 ? seq(0, 60) : seq(60 + k * 30, 30);
}
function groupName(k) {
  return k == -2 ? "精选" : k == -1 ? "旧版图册" : sets[k];
}
function card360(id, width, range) {
  let b = document.createElement("button");
  b.type = "button";
  const caption = document.createElement("div");
  captionDesign(caption, id);
  b.setAttribute("aria-label", galleryNames[id]);
  b.append(tiny(generateSpread(id), width), caption);
  b.onclick = () => {
    if (!gallery.open) routeG = "insert";
    openProof(id, range);
  };
  return b;
}
function openProof(id, range) {
  proofRange = range;
  chosenProof = id;
  proofRotation = false;
  captionDesign(proofName, id);
  proofSpace.replaceChildren(sheet(generateSpread(id)));
  chooseSpread.textContent = routeG == "default" ? "设为默认" : "插入新跨页";
  if (!proof.open) proof.showModal();
  sizeProof();
}
function sizeProof() {
  if (!proof.open) return;
  let sc = Math.min(
    (proofSpace.clientWidth - 36) / (proofRotation ? 700 : 960),
    (proofSpace.clientHeight - 32) / (proofRotation ? 960 : 700),
  );
  proofSpace.firstChild.style.transform =
    "rotate(" + (proofRotation ? 90 : 0) + "deg) scale(" + sc + ")";
}
function rotateProof() {
  proofRotation = !proofRotation;
  sizeProof();
}
function browseProof(d) {
  let keep = proofRotation;
  openProof(
    proofRange[
      (proofRange.indexOf(chosenProof) + d + proofRange.length) %
        proofRange.length
    ],
    proofRange,
  );
  if (keep) rotateProof();
}
window.addEventListener("resize", sizeProof);
chooseSpread.onclick = () => {
  proof.close();
  if (gallery.open) gallery.close();
  if (routeG == "default") {
    planId = chosenProof + 6;
    previewBook();
    updateMore();
  } else {
    if (folio.open) folio.close();
    insertTemplate(chosenProof);
  }
};
let gHead = gallery.querySelector(".ghead");
galleryList.insertAdjacentHTML("afterend", "<div id=atlasPage></div>");
launchG = function (route = "insert", f = -2) {
  routeG = route;
  gallery.showModal();
  showGroup(f);
};
showGroup = function (f, offset = 0) {
  familyChoice = f;
  atlasOffset = offset;
  gallery.scrollTop = 0;
  galleryList.replaceChildren();
  let ids = ids360(f);
  gHead.innerHTML =
    "<h2>排版图册</h2>" +
    [-2, "one", "two", "many", 0, 1, 2, 3, 4, 5, 6, 7, -1]
      .map((k) => {
        const n = ["one", "two", "many"].indexOf(k) + 1;
        const label = n ? ["", "单图", "双图", "多图"][n] : groupName(k);
        const action = n
          ? "photoFilter=" + n + ";showGroup('photos')"
          : "showGroup(" + k + ")";
        const selected = n ? f === "photos" && photoFilter === n : k === f;
        return btn(label, action).replace(
          "<button",
          '<button aria-pressed="' +
            selected +
            '" class="' +
            (selected ? "on" : "") +
            '"',
        );
      })
      .join("") +
    btn("关闭", "gallery.close()");
  gHead.lastElementChild.title = "关闭";
  inkButton(gHead.lastElementChild, "closer", "");
  const firstTitle = gHead.firstElementChild;
  firstTitle.after(gHead.lastElementChild);
  const strip = document.createElement("div");
  strip.className = "groupStrip";
  strip.append(...Array.from(gHead.children).slice(2));
  gHead.append(strip);
  const current = strip.querySelector(".on");
  if (current && strip.scrollWidth > strip.clientWidth)
    strip.scrollLeft = current.offsetLeft - (strip.clientWidth - current.offsetWidth) / 2;
  for (let id of ids.slice(offset, offset + 30))
    galleryList.append(card360(id, 202, ids));
  atlasPage.replaceChildren();
  if (ids.length > 30) {
    const go = (label, at) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.disabled = at < 0 || at >= ids.length;
      b.onclick = () => showGroup(f, at);
      return b;
    };
    atlasPage.append(
      go("上一组", offset - 30),
      1 + offset / 30 + " / " + Math.ceil(ids.length / 30),
      go("下一组", offset + 30),
    );
  }
};
const savedAtlasPanel = panel;
panel = function (n, ...args) {
  if (n != 4) return savedAtlasPanel(n, ...args);
  mode = 4;
  routeG = "insert";
  target = frameTarget = null;
  [...nav.children].forEach((e, i) => (e.className = i == 4 ? "on" : ""));
  $("title").textContent = "跨页排版";
  tabs.innerHTML =
    '<button class=atlasOpen onclick="launchG()">浏览全部 300 款 ↗</button>' +
    sets.map((v, i) => btn(v, "launchG(undefined," + i + ")")).join("") +
    btn("当前页自动排版", "layout(0)");
  L.className = "templateList";
  L.replaceChildren();
  L.parentNode.scrollTop = 0;
  for (let id of curated)
    L.append(card360(id, 193, curated));
};
const lastFolio360 = folioView;
folioView = function () {
  lastFolio360();
  folio.querySelector("h3").innerHTML =
    "在当前页后插入　" + btn("浏览 300 款跨页 →", "launchG()");
};
updateMore = function () {
  let b = layoutSet.querySelector(".more");
  if (b)
    b.textContent =
      planId >= 6 ? atlasCaptionText(planId - 6) : "更多跨页版式 · 300";
};
const open360Form = bookForm;
bookForm = function (m = null) {
  open360Form(m);
  updateMore();
};
// This function also runs inside the standalone reader.
function fitWriting(el, preferred) {
  const over = () => el.scrollHeight > el.clientHeight + 1 ||
    el.scrollWidth > el.clientWidth + 1;
  if (preferred) {
    el.style.fontSize = preferred + "px";
    if (over()) {
      let min = Math.min(11, preferred), max = preferred;
      while (max - min > 0.5) {
        const mid = (max + min) / 2;
        el.style.fontSize = mid + "px";
        if (over()) max = mid;
        else min = mid;
      }
      el.style.fontSize = min + "px";
    }
  }
  return !over();
}
function fitSmall(el, a) {
  if (!el || el.isContentEditable || !el.clientWidth) return;
  el.scrollTop = el.scrollLeft = 0;
  fitWriting(el, a.fitNote && point(a));
}
function fitPageWriting() {
  items.forEach((a, i) => {
    if (a.fitNote) fitSmall(B.children[i]?.firstChild, a);
  });
}
document.fonts?.addEventListener("loadingdone", fitPageWriting);
const render360 = render;
render = function () {
  render360();
  fitPageWriting();
};
