let redoLog = [],
  stash = null,
  panX = 0,
  panY = 0,
  panning = null,
  spaceDown = false;
const fitWithZoom = fit,
  normalReset = resetPage;
function offsetView() {
  let w = (view90 ? 700 : 960) * s,
    h = (view90 ? 960 : 700) * s;
  let mx = Math.max(0, (w - desk.clientWidth) / 2 + 48),
    my = Math.max(0, (h - desk.clientHeight) / 2 + 89);
  panX = Math.min(mx, Math.max(-mx, panX));
  panY = Math.min(my, Math.max(-my, panY));
  B.style.translate = panX + "px " + panY + "px";
  locate();
}
fit = function () {
  fitWithZoom();
  if (z <= 1) panX = panY = 0;
  offsetView();
};
onresize = fit;
function scaleAt(to, x, y) {
  if (turning || !ready) return;
  let b = B.getBoundingClientRect(),
    q = z;
  z = Math.max(0.45, Math.min(3.5, to));
  let ratio = z / q;
  if (x != null) {
    panX += (x - b.left - b.width / 2) * (1 - ratio);
    panY += (y - b.top - b.height / 2) * (1 - ratio);
  }
  fit();
}
zoom = function (q) {
  scaleAt(z + q);
};
desk.addEventListener(
  "wheel",
  (e) => {
    if (
      !ready ||
      turning ||
      e.target.closest(
        "input,textarea,select,footer,#bar,[contenteditable=true],[contenteditable=plaintext-only]",
      )
    )
      return;
    e.preventDefault();
    let d = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    scaleAt(
      z * Math.exp(-Math.max(-220, Math.min(220, d)) * 0.0016),
      e.clientX,
      e.clientY,
    );
  },
  { passive: false },
);
desk.addEventListener(
  "pointerdown",
  (e) => {
    if (
      !ready ||
      turning ||
      e.target.closest(
        "button,footer,input,#bar,[contenteditable=true],[contenteditable=plaintext-only]",
      )
    )
      return;
    if (
      e.button == 1 ||
      spaceDown ||
      (z > 1 && [desk, B].includes(e.target) && sel < 0)
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      desk.setPointerCapture(e.pointerId);
      panning = { x: e.clientX, y: e.clientY, px: panX, py: panY };
      desk.classList.add("grabbing");
    }
  },
  true,
);
desk.addEventListener("pointermove", (e) => {
  if (panning) {
    panX = panning.px + e.clientX - panning.x;
    panY = panning.py + e.clientY - panning.y;
    offsetView();
  }
});
for (let t of ["pointerup", "pointercancel", "lostpointercapture"])
  desk.addEventListener(t, () => {
    panning = null;
    desk.classList.remove("grabbing");
  });
window.addEventListener("keyup", (e) => {
  if (e.code == "Space") spaceDown = false;
});
window.addEventListener("blur", () => {
  spaceDown = false;
  panning = null;
});
let pendingStep = null;
function snapshot() {
  return {
    data: JSON.stringify(items),
    sel,
    slot,
    photos: !!target,
    frames: !!frameTarget,
  };
}
function finishStep() {
  const before = pendingStep;
  pendingStep = null;
  if (!before || before.data === JSON.stringify(items)) return false;
  stack.push(before);
  if (stack.length > 80) stack.shift();
  redoLog = [];
  return true;
}
resetPage = function () {
  pendingStep = null;
  frameTarget = null;
  slot = 0;
  redoLog = [];
  panX = panY = 0;
  normalReset();
  fit();
};
function backStep(back) {
  let from = back ? stack : redoLog,
    to = back ? redoLog : stack;
  if (!from.length || turning) return;
  if (drag || scaling || spin || pendingStep || !ready) return;
  to.push(snapshot());
  const step = from.pop();
  items = JSON.parse(step.data);
  target = frameTarget = null;
  sel = items[step.sel] ? step.sel : -1;
  slot = step.slot;
  render();
  const current = isFrame(items[sel]) ? items[sel] : null;
  if (step.photos && current) panel(1, 0, current);
  else if (step.frames && current) frames(current, frameGroup);
  else if (mode === 1) panel(1);
  else if (mode === 7) frames();
  markSlot();
  save();
}
undo = function () {
  backStep(true);
};
header
  .querySelector("button[title=撤销]")
  .insertAdjacentHTML(
    "afterend",
    '<button title="重做" onclick="backStep(false)">↷</button>',
  );
const addNormal = add,
  faceNormal = face,
  typesNormal = openTypes;
add = function (a) {
  if (view90 && textItem(a) && a.r !== -90) {
    a = { ...a, r: wrapDeg(a.r - 90) };
    let x = a.x + a.w / 2,
      y = a.y + a.h / 2;
    a.x = Math.max(a.h / 2, Math.min(960 - a.h / 2, x)) - a.w / 2;
    a.y = Math.max(a.w / 2, Math.min(700 - a.w / 2, y)) - a.h / 2;
  }
  addNormal(a);
};
face = function (a) {
  let f = faceNormal(a);
  if (textItem(a)) {
    f.style.textAlign = a.align || "start";
    f.style.fontWeight = a.bold ? "bold" : "";
    f.style.fontStyle = a.italic ? "italic" : "";
    f.style.textDecoration = a.under ? "underline" : "";
  }
  return f;
};
function styleBlock(key, value) {
  change((a) => {
    a[key] = value ?? !a[key];
    a.fitNote = false;
  });
}
function blockSize(k, v) {
  if (!v) return;
  change((a) => {
    a[k] = Math.round(Math.min(k == "w" ? 960 : 700, Math.max(36, Number(v))));
    a.fitNote = false;
  });
}
openTypes = function (...args) {
  typesNormal(...args);
  let a = items[sel];
  if (!textItem(a)) return;
  let el = document.createElement("div");
  el.className = "textControls";
  [
    ["左", "align", "left"],
    ["中", "align", "center"],
    ["右", "align", "right"],
    ["粗", "bold"],
    ["斜", "italic"],
    ["下划线", "under"],
  ].forEach(([name, k, v]) => {
    let b = document.createElement("button");
    b.textContent = name;
    b.classList.toggle("mark", v ? a[k] == v : !!a[k]);
    b.onclick = () => styleBlock(k, v);
    el.append(b);
  });
  ["w", "h"].forEach((k, i) => {
    let input = document.createElement("input");
    input.type = "number";
    input.min = 36;
    input.value = Math.round(a[k]);
    input.onchange = () => blockSize(k, input.value);
    const label = document.createElement("label");
    label.append(i ? "高" : "宽", input);
    el.append(label);
  });
  tabs.insertBefore(el, tabs.querySelector(".hint"));
};
function placeCaret(f, point) {
  const selection = getSelection();
  let range;
  if (point) {
    const { x, y } = point;
    const hit = document.caretPositionFromPoint?.(x, y);
    if (hit && f.contains(hit.offsetNode)) {
      range = document.createRange();
      range.setStart(hit.offsetNode, hit.offset);
    } else range = document.caretRangeFromPoint?.(x, y);
  }
  if (!range || !f.contains(range.startContainer)) {
    range = document.createRange();
    range.selectNodeContents(f);
    range.collapse(false);
  }
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}
edit = function (i, point) {
  let a = items[i];
  if (!textItem(a)) return;
  let f = B.children[i]?.firstChild;
  if (!f || f.isContentEditable) return;
  let original = { ...a },
    before = snapshot(),
    aborted = false;
  try {
    f.contentEditable = "plaintext-only";
  } catch {
    f.contentEditable = "true";
  }
  if (!f.isContentEditable) f.contentEditable = "true";
  f.setAttribute("role", "textbox");
  f.setAttribute("aria-label", "手帐文字");
  f.setAttribute("aria-multiline", "true");
  f.spellcheck = false;
  f.classList.add("writing");
  f.focus({ preventScroll: true });
  placeCaret(f, point);
  const restoreView = focusWriting(f);
  const controlsBeforeEdit = [...bar.childNodes];
  bar.classList.add("editingBar");
  bar.innerHTML =
    (phone.matches ? "" : "<small>回车换行 · Esc 取消</small>") +
    "<button>取消</button><button class=done>完成</button>";
  bar.scrollLeft = 0;
  let close = (undoIt) => {
    aborted = undoIt;
    f.blur();
  };
  bar.querySelectorAll("button").forEach((b, j) => {
    b.onpointerdown = b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => close(j === 0);
  });
  f.onpaste = (e) => {
    if (f.contentEditable === "plaintext-only" || !e.clipboardData) return;
    e.preventDefault();
    document.execCommand(
      "insertText",
      false,
      e.clipboardData.getData("text/plain"),
    );
  };
  f.oninput = () => {
    a.v = f.innerText.replace(/\r/g, "");
    styleType(f, a);
    a.fitNote = true;
    save();
    if (mode == 2)
      L.querySelectorAll("span").forEach(
        (l) => (l.textContent = previewText(a)),
      );
  };
  f.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key == "Escape" || (e.key == "Enter" && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      e.stopPropagation();
      close(e.key == "Escape");
    }
  };
  f.onblur = () => {
    f.onblur = f.onkeydown = f.oninput = f.onpaste = null;
    restoreView();
    for (const attr of ["role", "aria-label", "aria-multiline"])
      f.removeAttribute(attr);
    f.contentEditable = "false";
    f.classList.remove("writing");
    bar.classList.remove("editingBar");
    if (aborted) {
      a.v = original.v;
      f.textContent = original.v;
    }
    if (a.v === original.v) {
      a.fitNote = original.fitNote;
      styleType(f, a);
    } else {
      stack.push(before);
      if (stack.length > 80) stack.shift();
      redoLog = [];
    }
    f.textContent = a.v;
    fitSmall(f, a);
    if (items[i] === a) {
      save();
      // Preserve the font panel so a tap on a font or size field survives blur.
      if (sel === i && B.children[i]?.firstChild === f) {
        bar.replaceChildren(...controlsBeforeEdit);
        bar.scrollLeft = 0;
        if (aborted && mode === 2)
          L.querySelectorAll("span").forEach(
            (l) => (l.textContent = previewText(a)),
          );
      }
    }
  };
};
const basicKey = onkeydown;
onkeydown = (e) => {
  if (
    !ready ||
    turning ||
    e.isComposing ||
    e.keyCode == 229 ||
    document.querySelector("dialog[open]") ||
    e.target.isContentEditable ||
    e.target.matches("input,textarea,select")
  )
    return;
  let mod = e.ctrlKey || e.metaKey,
    k = e.key.toLowerCase();
  if (e.code == "Space" && !mod) {
    spaceDown = true;
    e.preventDefault();
    return;
  }
  if (mod && ["z", "y", "s", "+", "=", "-", "0"].includes(k)) {
    e.preventDefault();
    if (k == "s") save(true);
    else if (k == "y" || k == "z") backStep(k == "z" && !e.shiftKey);
    else scaleAt(k == "0" ? 1 : z * (k == "-" ? 0.85 : 1.18));
    return;
  }
  if (mod && k == "v" && stash) {
    e.preventDefault();
    let a = structuredClone(stash);
    a.x += 18;
    a.y += 18;
    addNormal(a);
    return;
  }
  if (sel >= 0) {
    if (
      (e.shiftKey && (e.code === "BracketRight" || k === "}")) ||
      (mod && k === "]")
    ) {
      e.preventDefault();
      lift();
      return;
    }
    if (mod && (k == "c" || k == "x")) {
      e.preventDefault();
      stash = structuredClone(items[sel]);
      if (k == "x") removeItem();
      return;
    }
    if (k == "enter" && textItem(items[sel]) && !e.target.matches("button")) {
      e.preventDefault();
      edit(sel);
      return;
    }
    if (k == "r" && !mod) {
      e.preventDefault();
      twist(e.shiftKey ? -90 : 90);
      return;
    }
  }
  basicKey(e);
};
