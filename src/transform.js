let scaling = null;
function wrapDeg(n) {
  return ((n + 540) % 360) - 180;
}
function twist(d) {
  change((a) => (a.r = wrapDeg(a.r + d)));
}
function toggleFlow() {
  change((a) => {
    a.vert = !a.vert;
    let { w, h } = a;
    a.w = h;
    a.h = w;
    a.x = Math.max(0, Math.min(960 - h, a.x + (w - h) / 2));
    a.y = Math.max(0, Math.min(700 - w, a.y + (h - w) / 2));
  });
}
function duplicate() {
  let a = structuredClone(items[sel]);
  a.x = Math.min(960 - a.w, a.x + 20);
  a.y = Math.min(700 - a.h, a.y + 20);
  add(a);
}
const pickBase = select;
select = function (i) {
  B.querySelectorAll(".handle,.knob").forEach((h) => h.remove());
  pickBase(i);
  if (i < 0 || !items[i]) return;
  let a = items[i],
    el = B.children[i];
  const knob = document.createElement("button");
  knob.className = "knob";
  knob.title = "拖动旋转 · 点击转 90°";
  knob.setAttribute("aria-label", knob.title);
  knob.innerHTML =
    '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11a8 8 0 1 0-2 7M20 5v6h-6"/></svg>';
  knob.onclick = (e) => {
    if (e.detail === 0) twist(90);
  };
  el.append(knob);
  const rad = ((a.r + (view90 ? 90 : 0)) * Math.PI) / 180;
  const room = el.getBoundingClientRect(),
    area = desk.getBoundingClientRect();
  if (room.top - area.top < 78 && Math.cos(rad) > 0.5)
    knob.classList.add("under");
  bar.insertAdjacentHTML("beforeend", btn("复制", "duplicate()"));
  for (let [x, y] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [0.5, 0],
    [0.5, 1],
    [0, 0.5],
    [1, 0.5],
  ]) {
    let h = document.createElement("b");
    h.className = "handle";
    h.title =
      x == 0.5 ? "调高度" : y == 0.5 ? "调宽度" : "自由调整 · Shift 等比缩放";
    h.style.cssText =
      "left:" +
      x * 100 +
      "%;top:" +
      y * 100 +
      "%;cursor:" +
      ["ew", "nwse", "ns", "nesw"][
        (Math.round(((Math.atan2(y - 0.5, x - 0.5) + rad) * 4) / Math.PI) +
          16) %
          4
      ] +
      "-resize";
    el.append(h);
    h.onpointerdown = (e) => {
      // Touch targeting can snap a tap on a nearby glyph to this handle.
      if (
        e.pointerType === "touch" &&
        textItem(a) &&
        el.firstChild.contains(document.elementFromPoint(e.clientX, e.clientY))
      )
        return;
      e.stopPropagation();
      e.preventDefault();
      press = null;
      remember();
      scaling = { x, y, px: e.clientX, py: e.clientY, el, a, start: { ...a } };
      h.setPointerCapture(e.pointerId);
    };
  }
};
function sizeMove(e) {
  let { x, y, px, py, el, a, start: b } = scaling,
    c = Math.cos((b.r * Math.PI) / 180),
    t = Math.sin((b.r * Math.PI) / 180),
    dx = (e.clientX - px) / s,
    dy = (e.clientY - py) / s,
    sx = x * 2 - 1,
    sy = y * 2 - 1;
  let w = b.w + (dx * c + dy * t) * sx,
    h = b.h + (dy * c - dx * t) * sy;
  if (sx && sy && e.shiftKey) {
    let q = Math.max(
      24 / Math.min(b.w, b.h),
      Math.min(
        940 / b.w,
        690 / b.h,
        (w * b.w + h * b.h) / (b.w * b.w + b.h * b.h),
      ),
    );
    w = b.w * q;
    h = b.h * q;
  }
  w = Math.min(950, Math.max(24, w));
  h = Math.min(695, Math.max(18, h));
  if (Math.abs(w - b.w) < 0.001 && Math.abs(h - b.h) < 0.001 && !scaling.go)
    return;
  scaling.go = true;
  let dw = w - b.w,
    dh = h - b.h;
  Object.assign(a, {
    w,
    h,
    x: b.x + (sx * dw * c - sy * dh * t - dw) / 2,
    y: b.y + (sx * dw * t + sy * dh * c - dh) / 2,
  });
  pos(el, a);
  if (a.cropZoom && isFrame(a)) el.firstChild.replaceWith(face(a));
  if (textItem(a) && sx && sy) {
    a.fitNote = false;
    a.size = Math.max(9, Math.round(point(b) * Math.min(w / b.w, h / b.h)));
    styleType(el.firstChild, a);
  }
}
const prevMove = onpointermove,
  prevEnd = onpointerup;
onpointermove = (e) => {
  if (scaling) sizeMove(e);
  else prevMove(e);
};
onpointerup = onpointercancel = (e) => {
  if (scaling) {
    if (e.type === "pointercancel") {
      items[sel] = scaling.start;
      pendingStep = null;
      render();
    }
    scaling = null;
    if (finishStep()) save();
    return;
  }
  prevEnd(e);
};
const originalFace = face;
face = function (a) {
  let f = originalFace(a);
  if (a.vert) {
    f.style.writingMode = "vertical-rl";
    f.style.textOrientation = "upright";
  }
  return f;
};
let edges = [],
  curl = null;
for (let dir of [-1, 1]) {
  let e = document.createElement("div");
  e.className = "edge";
  e.innerHTML = "<span>" + (dir > 0 ? "›" : "‹") + "</span>";
  e.title = dir > 0 ? "向左拖动翻页，末页可拉出新页" : "向右拖动返回";
  desk.append(e);
  edges.push(e);
  e.onpointerdown = (ev) => {
    if (!ready || turning || (!page && dir < 0)) return;
    ev.preventDefault();
    e.setPointerCapture(ev.pointerId);
    beginCurl(dir, false, 0);
    curl.x = ev.clientX;
    curl.y = ev.clientY;
    paintCurl(0.012);
  };
  e.onpointermove = (ev) => {
    if (!curl || curl.dir != dir || !e.hasPointerCapture(ev.pointerId)) return;
    curl.tilt = Math.max(-16, Math.min(16, (ev.clientY - curl.y) * 0.18));
    paintCurl(
      Math.max(0, Math.min(0.999, (dir * (curl.x - ev.clientX)) / (s * 960))),
    );
  };
  e.onpointerup = (ev) => {
    if (curl && curl.dir == dir && !curl.auto)
      finishCurl(curl.progress > 0.29 || Math.abs(curl.x - ev.clientX) < 9);
  };
  e.onpointercancel = () => {
    if (curl && !curl.auto) finishCurl(false);
  };
}
function locate() {
  let r = B.getBoundingClientRect(),
    d = desk.getBoundingClientRect();
  edges.forEach((e, i) => {
    e.style.left = (i ? r.right - 16 : r.left - 4) - d.left + "px";
    e.style.top = r.top - d.top + 16 + "px";
    e.style.height = r.height - 32 + "px";
    e.hidden = !i && !page;
  });
}
let oldFit = fit,
  oldControls = controls;
fit = function () {
  oldFit();
  locate();
};
onresize = fit;
controls = function () {
  oldControls();
  locate();
};
function sheet(arr) {
  let q = document.createElement("div");
  q.className = "sheet";
  arr.forEach((a) => {
    let el = document.createElement("div");
    el.className = "item";
    pos(el, a);
    el.append(face(a));
    q.append(el);
  });
  return q;
}
function beginCurl(dir, plus, plan = active.plan) {
  turning = true;
  select(-1);
  pages[page] = items;
  let fresh = plus || !pages[page + dir],
    next = fresh ? newPage(plan) : pages[page + dir],
    front = sheet(items),
    back = sheet(next),
    base = back.cloneNode(true);
  base.style.clipPath = dir > 0 ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)";
  B.append(base);
  B.classList.add("curling");
  let bands = [],
    n = 20,
    size = 480 / n;
  for (let j = 0; j < n; j++) {
    let band = document.createElement("div");
    band.className = "paperBand";
    band.style.width = size + 1 + "px";
    for (let k = 0; k < 2; k++) {
      let half = document.createElement("div"),
        q = (k ? back : front).cloneNode(true),
        side = k ? -dir : dir;
      q.style.left = -(side > 0 ? 480 + size * j : 480 - size * (j + 1)) + "px";
      half.append(q);
      band.append(half);
    }
    B.append(band);
    bands.push(band);
  }
  curl = { dir, fresh, bands, next, progress: 0, tilt: 0, base };
}
function paintCurl(p) {
  let { bands, dir, tilt } = curl;
  curl.progress = p;
  let x = 480,
    z = 0,
    d = 480 / bands.length;
  bands.forEach((el, j) => {
    let t = (j + 0.5) / bands.length,
      angle = Math.PI * p + Math.sin(Math.PI * p) * (0.95 * t - 0.37),
      co = Math.cos(angle),
      si = Math.sin(angle),
      nx = x + dir * d * co,
      nz = z + d * si;
    el.style.transform =
      "translate3d(" +
      (dir > 0 ? x : nx) +
      "px," +
      tilt * t * Math.sin(Math.PI * p) +
      "px," +
      (dir > 0 ? z : nz) +
      "px) rotateY(" +
      -dir * angle +
      "rad)";
    el.style.setProperty("--dim", 0.04 + 0.32 * si);
    el.style.zIndex = 4 + j;
    x = nx;
    z = nz;
  });
}
function finishCurl(go) {
  let c = curl;
  c.auto = true;
  let from = c.progress,
    start = performance.now(),
    duration = 200 + Math.abs((go ? 1 : 0) - from) * 440;
  function frame(now) {
    let t = Math.min(1, (now - start) / duration);
    paintCurl(
      from + ((go ? 1 : 0) - from) * (0.5 - 0.5 * Math.cos(Math.PI * t)),
    );
    if (t < 1) return requestAnimationFrame(frame);
    B.classList.remove("curling");
    if (go) {
      if (c.fresh) pages.splice(page + 1, 0, c.next);
      page += c.dir;
      items = pages[page];
    }
    curl = null;
    turning = false;
    if (go) resetPage();
    else render();
  }
  requestAnimationFrame(frame);
}
turn = function (dir, plus = false) {
  if (!ready || turning || (!plus && !pages[page + dir])) return;
  beginCurl(dir, plus);
  finishCurl(true);
};
const savedKeys = onkeydown;
onkeydown = (e) => {
  if (
    !ready ||
    turning ||
    document.querySelector("dialog[open]") ||
    e.target.isContentEditable ||
    /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
  )
    return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() == "d" && sel >= 0) {
    e.preventDefault();
    duplicate();
    return;
  }
  if (e.key == "PageDown" || e.key == "PageUp") {
    e.preventDefault();
    turn(e.key == "PageDown" ? 1 : -1);
    return;
  }
  savedKeys(e);
};
