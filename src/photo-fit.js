$("fromLayout").textContent = "从排版新建";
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
    if (!isWhole(a, j)) return;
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
  if (!items.includes(a)) return;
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
  change(() => {
    a.fitModes = { ...a.fitModes, [j]: mode };
    if (mode === "contain" && a.crop) delete a.crop[j];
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
  let crop = moreTools.querySelector('button[onclick="cropSlot()"]');
  if (crop) crop.hidden = whole;
}
select = function (i) {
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
  const crop = bar.querySelector('button[onclick="cropSlot()"]');
  if (crop) extra.append(crop);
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
const oldSwapPhoto = swap;
swap = function (v) {
  if (!target) {
    let a = { ...obj("photo", v, 100, 120, 320, 320), fitDefault: "contain" };
    add(a);
    let placed = items[sel];
    if (placed)
      ensureRatio(placed, 0).then((q) => {
        if (
          q &&
          items.includes(placed) &&
          placed.v === v &&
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
  oldSwapPhoto(v);
};
fillFrame = function (v, q = 0) {
  let a = target;
  if (!a || !items.includes(a)) return;
  let j = slot,
    count = specs[design(a)]?.boxes.length || 1;
  change(() => {
    sel = items.indexOf(a);
    a.slots = [...values(a)];
    a.slots[j] = v;
    if (a.k == "photo" && j === 0) a.v = v;
    a.ratios = { ...a.ratios, [j]: q };
    if (j === 0) a.ratio = q;
    if (a.crop) delete a.crop[j];
    a.fitModes = { ...a.fitModes, [j]: "contain" };
    if (q && [9, -1].includes(design(a))) restoreShape(a, q, design(a) < 0);
  });
  if (!q && [9, -1].includes(design(a)))
    ensureRatio(a, j).then((r) => {
      if (
        r &&
        items.includes(a) &&
        values(a)[j] === v &&
        [9, -1].includes(design(a))
      ) {
        restoreShape(a, r, design(a) < 0);
        render();
        save();
      }
    });
  if (count > 1) {
    slot = (j + 1) % count;
    panel(1, 0, a);
  } else panel(1);
};
innerLesson[3][4] =
  "点「换框」保留整张照片。「铺满」会裁掉超出的部分，在「•••」里可取景或选「原片无框」恢复比例。";
