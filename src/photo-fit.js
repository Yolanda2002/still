const nativeFace = face,
  nativeDesign = setDesign,
  nativePick = select,
  nativeFrames = frames;
const assetRatio = new Map();
function ratioOf(a, j = 0) {
  let v = values(a)[j];
  return a.ratios?.[j] || (j === 0 && a.ratio) || assetRatio.get(v) || 0;
}
function isWhole(a, j) {
  return (a.fitModes?.[j] ?? a.fitDefault) === "contain";
}
async function ensureRatio(a, j) {
  let v = values(a)[j],
    q = ratioOf(a, j);
  if (q) return q;
  let im = new Image();
  im.src = pics[v] || v;
  try {
    await im.decode();
  } catch {
    return 0;
  }
  q = im.naturalWidth / im.naturalHeight;
  if (typeof v === "number") assetRatio.set(v, q);
  return q;
}
function restoreShape(a, q, white = false) {
  if (!q) return;
  let edge = white ? 18 : 0,
    cx = a.x + a.w / 2,
    cy = a.y + a.h / 2;
  let long = a.originalLong || Math.max(a.w, a.h);
  let w = long * Math.min(1, q),
    h = long / Math.max(1, q);
  let cos = Math.abs(Math.cos((a.r * Math.PI) / 180)),
    sin = Math.abs(Math.sin((a.r * Math.PI) / 180));
  let lim = Math.min(
    1,
    (960 - edge * (sin + cos)) / (w * cos + h * sin),
    (700 - edge * (sin + cos)) / (w * sin + h * cos),
  );
  w = w * lim + edge;
  h = h * lim + edge;
  let dx = (w * cos + h * sin) / 2,
    dy = (w * sin + h * cos) / 2;
  Object.assign(a, {
    w,
    h,
    x: Math.min(960 - dx, Math.max(dx, cx)) - w / 2,
    y: Math.min(700 - dy, Math.max(dy, cy)) - h / 2,
    ratio: q,
    scaleRef: null,
  });
}
face = function (a) {
  let f = nativeFace(a);
  if (!isFrame(a)) return f;
  let d = design(a),
    nodes = d < 0 ? [f] : [...f.querySelectorAll("i")];
  nodes.forEach((el, j) => {
    if (!isWhole(a, j)) {
      const factor = a.cropZoom?.[j] || 1;
      if (factor > 1) {
        const box = specs[d]?.boxes[j];
        const aspect = box
          ? (a.w * box[2]) / (a.h * box[3])
          : (a.w - 18) / (a.h - 18);
        el.style.backgroundSize =
          ratioOf(a, j) > aspect
            ? "auto " + factor * 100 + "%"
            : factor * 100 + "% auto";
        el.style.backgroundRepeat = "no-repeat";
      }
      el.style.backgroundPosition = a.crop?.[j] || "50% 50%";
      return;
    }
    el.style.backgroundSize = "contain";
    el.style.backgroundRepeat = "no-repeat";
    el.style.backgroundPosition = "center";
    if ([2, 3, 7, 11, 18].includes(d)) {
      let inside = document.createElement("span");
      let circle = [3, 7, 18].includes(d);
      inside.style.cssText =
        "position:absolute;inset:" +
        (circle ? "15%" : "18% 9% 3%") +
        ";background:center/contain no-repeat;pointer-events:none";
      inside.style.backgroundImage = el.style.backgroundImage;
      el.style.backgroundImage = "none";
      el.append(inside);
      if ([11, 18].includes(d)) el.style.backgroundColor = "#fffdf7";
    }
  });
  return f;
};
setDesign = function (i, a) {
  let b = nativeDesign(i, a);
  if (!a) return b;
  b.fitDefault = "contain";
  b.fitModes = [];
  b.crop = [];
  b.cropZoom = {};
  b.scaleRef = null;
  b.originalLong =
    design(a) == 9 || design(a) < 0
      ? Math.max(a.w, a.h) - (design(a) < 0 ? 18 : 0)
      : a.originalLong || Math.max(a.w, a.h);
  if (i >= lightStart) Object.assign(b, { x: a.x, y: a.y, w: a.w, h: a.h });
  if (i === 9) restoreShape(b, ratioOf(a));
  return b;
};
async function chooseFrameDesign(a, i) {
  if (!a || !items.includes(a)) return;
  let q = await ensureRatio(a, 0);
  if (items[sel] !== a) return;
  change(() => {
    sel = items.indexOf(a);
    slot = 0;
    let b = setDesign(i, a);
    if (i >= lightStart && q) {
      const box = specs[i].boxes[0];
      b.originalLong = Math.max(a.w, a.h);
      restoreShape(b, (q * box[3]) / box[2]);
    }
    if (q) {
      b.ratios = { ...a.ratios, 0: q };
      b.ratio = q;
    }
    if (i === 9) restoreShape(b, q);
    Object.assign(a, b);
  });
  if (mode === 7) frames(a, frameGroup);
}
frames = function (a = null, g = 0) {
  a = isFrame(items[sel]) ? items[sel] : null;
  nativeFrames(a, g);
  if (!a) return;
  tabs.querySelector(".hint").textContent =
    "无框按原比例显示。其他相框默认保留整张照片，选「铺满」可裁切。";
  let index = 0;
  eachFrame(g, (d, i) => {
    let b = L.children[index++];
    b.onclick = () => chooseFrameDesign(a, i);
    if (i >= lightStart) {
      const box = d.boxes[0],
        q = (ratioOf(a) * box[3]) / box[2] || a.w / a.h;
      b.firstChild.style.width = Math.min(85, 110 * q) + "px";
      b.firstChild.style.height = Math.min(110, 85 / q) + "px";
    }
    if (i === 9) {
      let q = ratioOf(a);
      if (q) {
        b.firstChild.style.width = Math.min(85, 110 * q) + "px";
        b.firstChild.style.height = Math.min(110, 85 / q) + "px";
      }
    }
  });
};
function applyFit(mode) {
  let a = items[sel];
  if (!isFrame(a)) return;
  let j = slot;
  cropFocus = mode === "cover" ? a : null;
  change(() => {
    a.fitModes = { ...a.fitModes, [j]: mode };
    if (mode === "contain") {
      if (a.crop) delete a.crop[j];
      if (a.cropZoom) delete a.cropZoom[j];
    }
  });
  markSlot();
}
function refreshFit() {
  let a = items[sel];
  if (!isFrame(a)) return;
  let group = bar.querySelector(".imageFit");
  if (!group) return;
  let whole = isWhole(a, slot);
  group.children[0].classList.toggle("selectedFit", whole);
  group.children[1].classList.toggle("selectedFit", !whole);
  let crop = group.querySelector(".cropToggle");
  if (whole) cropFocus = null;
  crop.hidden = whole;
  group.querySelectorAll(".cropScale").forEach((button, i) => {
    button.hidden = cropFocus !== a;
    const factor = a.cropZoom?.[slot] || 1;
    button.disabled = i === 0 ? factor <= 1 : factor >= 3;
  });
  crop.textContent = cropFocus === a ? "完成取景" : "取景";
  crop.setAttribute("aria-pressed", String(cropFocus === a));
  B.classList.toggle("cropping", !whole && cropFocus === a);
  if (!whole) ensureRatio(a, slot);
}
let cropFocus = null;
select = function (i) {
  if (items[i] !== cropFocus || !isFrame(items[i]) || isWhole(items[i], slot))
    cropFocus = null;
  B.classList.remove("cropping");
  nativePick(i);
  let a = items[i];
  if (!isFrame(a)) return;
  let group = document.createElement("span");
  group.className = "imageFit";
  group.innerHTML =
    '<button title="保留整张照片，比例不同时会留白">完整</button><button title="铺满相框，可能裁切照片边缘">铺满</button><button class=resetFit title="去掉相框并恢复照片原比例">原片无框</button>';
  group.children[0].onclick = () => applyFit("contain");
  group.children[1].onclick = () => applyFit("cover");
  group.children[2].onclick = () => chooseFrameDesign(a, 9);
  const extra = document.createElement("div");
  extra.className = "photoActions";
  extra.append(group.children[2]);
  const changeFrame = bar.querySelector('button[onclick^="frames("]');
  if (changeFrame && innerWidth <= 420) extra.prepend(changeFrame);
  const crop = document.createElement("button");
  crop.className = "cropToggle";
  crop.title = "拖动照片调整框内位置";
  crop.onclick = () => {
    cropFocus = cropFocus === a ? null : a;
    refreshFit();
  };
  for (const step of [-1, 1]) {
    const button = document.createElement("button");
    button.className = "cropScale";
    button.textContent = step < 0 ? "−" : "＋";
    button.title = step < 0 ? "缩小框内照片" : "放大框内照片";
    button.setAttribute("aria-label", button.title);
    button.onclick = async () => {
      const j = slot,
        v = values(a)[j],
        q = await ensureRatio(a, j);
      if (
        !q ||
        a !== items[sel] ||
        cropFocus !== a ||
        slot !== j ||
        values(a)[j] !== v
      )
        return;
      change(() => {
        a.ratios = { ...a.ratios, [j]: q };
        a.cropZoom = {
          ...a.cropZoom,
          [j]: Math.min(3, Math.max(1, (a.cropZoom?.[j] || 1) + step * 0.25)),
        };
      });
      markSlot();
    };
    group.append(button);
  }
  group.append(crop);
  moreTools.prepend(extra);
  bar.prepend(group);
  refreshFit();
  bar.scrollLeft = 0;
};
const originalMark = markSlot;
markSlot = function () {
  originalMark();
  refreshFit();
};
function swap(v) {
  target = isFrame(items[sel]) ? items[sel] : null;
  if (!target) {
    let a = { ...obj("photo", v, 100, 120, 320, 320), fitDefault: "contain" };
    if (items[sel] && !textItem(items[sel])) return placeMaterial(a);
    add(a);
    let placed = items[sel];
    const before = JSON.stringify(placed);
    if (placed)
      ensureRatio(placed, 0).then((q) => {
        if (
          q &&
          items.includes(placed) &&
          JSON.stringify(placed) === before &&
          design(placed) < 0
        ) {
          placed.originalLong = 320;
          restoreShape(placed, q, true);
          render();
          save();
        }
      });
    return;
  }
  fillFrame(v);
}
function fillFrame(v, q = 0) {
  let a = target;
  if (!a || !items.includes(a)) return;
  let j = slot;
  change(() => {
    sel = items.indexOf(a);
    a.slots = [...values(a)];
    a.slots[j] = v;
    if (a.k == "photo" && j === 0) a.v = v;
    a.ratios = { ...a.ratios, [j]: q };
    if (j === 0) a.ratio = q;
    if (a.crop) delete a.crop[j];
    if (a.cropZoom) delete a.cropZoom[j];
    a.fitModes = { ...a.fitModes, [j]: a.fitModes?.[j] || "contain" };
  });
  markSlot();
}
// Only palette picks replace artwork. Paste, duplicate and explicit add stay additive.
function placeMaterial(next) {
  const a = items[sel];
  if (!a || textItem(a)) return add(next);
  change(() => {
    const { x, y, w, h, r, o } = a;
    items[sel] = { ...next, x, y, w, h, r, o: next.k === "paper" ? next.o : o };
    slot = 0;
  });
}

// Preview the crop in the DOM. Only commit one undo step on release.
B.addEventListener(
  "pointerdown",
  (e) => {
    const a = items[sel],
      item = B.children[sel];
    if (
      !a ||
      a !== cropFocus ||
      !e.isPrimary ||
      e.button !== 0 ||
      !item?.contains(e.target)
    )
      return;
    const el = e.target.closest("[data-slot],.photo");
    if (!el) return;
    const j = Number(el.dataset.slot || 0);
    if (j !== slot || isWhole(a, j)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    press = null;
    el.setPointerCapture(e.pointerId);
    const start = el.style.backgroundPosition;
    const [px, py] = (a.crop?.[j] || "50% 50%").split(" ").map(parseFloat);
    const angle = ((a.r + (view90 ? 90 : 0)) * Math.PI) / 180;
    const c = Math.cos(angle) / s,
      d = Math.sin(angle) / s;
    const factor = a.cropZoom?.[j] || 1;
    const w = el.clientWidth,
      h = el.clientHeight;
    let ratio = ratioOf(a, j),
      moved = false;
    if (!ratio) ensureRatio(a, j).then((q) => (ratio = q));
    const offset = (v, delta, extra) =>
      extra < 1 ? v : Math.min(100, Math.max(0, v - (100 * delta) / extra));
    function move(t) {
      if (t.pointerId !== e.pointerId || !ratio) return;
      const dx = t.clientX - e.clientX,
        dy = t.clientY - e.clientY;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      el.style.backgroundPosition =
        offset(px, dx * c + dy * d, Math.max(w, h * ratio) * factor - w) +
        "% " +
        offset(py, dy * c - dx * d, Math.max(h, w / ratio) * factor - h) +
        "%";
    }
    function end(t) {
      if (t.pointerId !== e.pointerId) return;
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
        el.removeEventListener(ev, end);
      el.removeEventListener("pointermove", move);
      const pos = el.style.backgroundPosition;
      if (
        t.type !== "pointerup" ||
        !moved ||
        a !== items[sel] ||
        !el.isConnected
      ) {
        el.style.backgroundPosition = start;
        return;
      }
      if (start !== pos)
        change(() => {
          a.crop = { ...a.crop, [j]: pos };
        });
      markSlot();
    }
    el.addEventListener("pointermove", move);
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
      el.addEventListener(ev, end);
  },
  true,
);
