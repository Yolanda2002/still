const layoutTitle = placeLetter;
placeLetter = function (b, t, name) {
  let i = b.querySelector("i.window");
  if (!i) return layoutTitle(b, t, name);
  let a = { ...t },
    mini = i.classList.contains("miniWin"),
    left = mini ? 34 : 25,
    right = mini ? 73 : 81,
    top = mini ? 25 : i.classList.contains("roundWin") ? 21 : 16,
    bottom = mini ? 55 : 63;
  let label = b.querySelector("b");
  let n = Math.max(1, Array.from(name).length),
    rad = (a.angle * Math.PI) / 180,
    cos = Math.abs(Math.cos(rad)),
    sin = Math.abs(Math.sin(rad)),
    best = null;
  for (let pass = 0; pass < 32; pass++) {
    let sz = a.size,
      unit = sz + a.space;
    let maxChars = Math.max(1, Math.floor(72 / unit)),
      lines = Math.ceil(n / maxChars),
      w = Math.min(n, maxChars) * unit + 5,
      h = lines * sz * 1.4 + 5;
    if (a.vert) [w, h] = [h, w];
    let dx = (w * cos + h * sin) / 2,
      dy = (w * sin + h * cos) * 0.369;
    let allow = (l, r, u, d) => {
      if (l > r || u > d) return;
      let x = Math.max(l, Math.min(r, t.x)),
        y = Math.max(u, Math.min(d, t.y)),
        dist = (x - t.x) ** 2 + ((y - t.y) / 0.738) ** 2;
      if (!best || dist < best.dist) best = { x, y, dist, w, h };
    };
    let l = dx + 1,
      r = 99 - dx,
      u = dy + 1,
      d = 99 - dy;
    allow(l, r, bottom + dy + 2, d);
    allow(l, r, u, top - dy - 2);
    allow(l, left - dx - 2, u, d);
    allow(right + dx + 2, r, u, d);
    if (best) break;
    a.size *= 0.93;
    a.space *= 0.93;
  }
  if (!best) {
    best = { x: 50, y: 81, w: 67, h: 19 };
    a.vert = false;
    a.size = 3;
    a.angle = 0;
    a.space = 0;
  }
  a.x = best.x;
  a.y = best.y;
  layoutTitle(b, a, name);
  Object.assign(label.style, {
    left: a.x + "%",
    top: a.y + "%",
    boxSizing: "border-box",
    width: best.w + "%",
    height: best.h * 0.738 + "%",
    maxWidth: "none",
    maxHeight: "none",
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
    wordBreak: "break-all",
    padding: a.back ? "1cqw" : "0",
  });
  if (label.classList.contains("ghost")) label.style.display = "none";
};
const safeCover = makeCover;
makeCover = function (m, n = 0) {
  let b = safeCover(m, n),
    d = coverDefaults(m);
  if (b.querySelector("i.window") && !d.letter && d.show)
    placeLetter(b, defaultLetter(d), m.name);
  return b;
};
titleKit.querySelector("summary").textContent = "书名位置与字体";

// Show the same photograph, cloth and title across bindings.
const renderBinding = previewBook;
let swatchKey = "";
previewBook = function () {
  renderBinding();
  if (!coverKinds.childElementCount) return;
  const sig = JSON.stringify([skin, nameIn.value, deco]);
  if (sig === swatchKey && coverKinds.querySelector(".cover")) return;
  swatchKey = sig;
  Array.from(coverKinds.children).forEach((button, kind) => {
    const variant = { ...deco, kind, show: kind !== 0 };
    if (kind === 0) variant.stickers = [];
    if (kind === 11 && !variant.stickers.length)
      variant.stickers = [
        { type: 0, id: 1, w: 59, x: 17, y: 12, r: -7 },
        { type: 1, id: 4, w: 29, x: 63, y: 52, r: 9 },
      ];
    const cover = makeCover({
      skin,
      name: nameIn.value.trim() || "我的手帐",
      deco: variant,
    });
    const mini = document.createElement("span");
    mini.className = cover.className;
    mini.style.cssText = cover.style.cssText;
    mini.setAttribute("aria-hidden", "true");
    mini.append(...cover.childNodes);
    button.setAttribute("aria-pressed", String(kind === deco.kind));
    button.replaceChildren(mini, versions[kind]);
  });
};
