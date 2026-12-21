// Keep the common actions in the small selection bar.
const moreTools = document.createElement("div");
moreTools.id = "moreTools";
moreTools.hidden = true;
document.body.append(moreTools);
function closeTools() {
  moreTools.hidden = true;
  bar.querySelector(".moreToggle")?.setAttribute("aria-expanded", "false");
}
document.addEventListener(
  "pointerdown",
  (e) => {
    if (!e.target.closest("#moreTools,.moreToggle")) closeTools();
  },
  true,
);
window.addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" && !moreTools.hidden) {
      e.stopImmediatePropagation();
      closeTools();
      bar.querySelector(".moreToggle")?.focus();
    }
  },
  true,
);
window.addEventListener("resize", closeTools);
const priorControls = select;
select = function (i) {
  closeTools();
  priorControls(i);
  const a = items[i];
  if (!a) return;
  const more = document.createElement("button");
  more.className = "moreToggle";
  more.textContent = "•••";
  more.title = "更多操作";
  more.setAttribute("aria-label", "更多操作");
  more.setAttribute("aria-expanded", "false");
  moreTools.innerHTML =
    '<label>透明度 <input aria-label="透明度" type="range" min="10" max="100"><output></output></label><div class="layerActions"></div>';
  const slider = moreTools.querySelector("input"),
    out = moreTools.querySelector("output");
  slider.value = Math.round((a.o ?? 1) * 100);
  out.value = slider.value + "%";
  slider.oninput = () => {
    remember();
    fade(slider.value);
    out.value = slider.value + "%";
  };
  slider.onchange = () => {
    if (finishStep()) save();
  };
  for (const b of bar.querySelectorAll(
    'button[onclick^="layer("],button[onclick="lift()"]',
  ))
    moreTools.lastChild.append(b);
  more.onclick = () => {
    if (!moreTools.hidden) return closeTools();
    moreTools.hidden = false;
    more.setAttribute("aria-expanded", "true");
    const rect = more.getBoundingClientRect();
    moreTools.style.top = rect.bottom + 9 + "px";
    moreTools.style.left =
      Math.max(
        8,
        Math.min(innerWidth - 8, rect.right) - moreTools.offsetWidth,
      ) + "px";
  };
  bar.append(more);
};

// A separate control stays reachable even when another image covers the selection.
const frontChip = document.createElement("button");
frontChip.id = "frontChip";
frontChip.hidden = true;
frontChip.innerHTML =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2h12M4 9l4-4 4 4M8 5v9"/></svg>置顶';
frontChip.title = "移到最上层 · Shift + ]";
frontChip.onclick = () => lift();
desk.append(frontChip);
function placeFrontChip() {
  const el = B.children[sel];
  frontChip.hidden =
    !ready ||
    !el ||
    sel === items.length - 1 ||
    turning ||
    !!drag?.go ||
    !!spin ||
    !!scaling ||
    bar.classList.contains("editingBar");
  if (frontChip.hidden) return;
  const r = el.getBoundingClientRect(),
    d = desk.getBoundingClientRect();
  let x = r.right - d.left - 67,
    y = r.top - d.top - 43;
  if (y < 50) y = r.bottom - d.top + 12;
  if (y > d.height - 80) y = r.top - d.top + 14;
  frontChip.style.left = Math.min(d.width - 72, Math.max(8, x)) + "px";
  frontChip.style.top = Math.min(d.height - 75, Math.max(48, y)) + "px";
}
new MutationObserver(placeFrontChip).observe(B, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["style", "class"],
});
new ResizeObserver(placeFrontChip).observe(desk);
window.addEventListener("pointerup", () =>
  requestAnimationFrame(placeFrontChip),
);
window.addEventListener("pointercancel", () =>
  requestAnimationFrame(placeFrontChip),
);
B.addEventListener("contextmenu", (e) => {
  const item = e.target.closest(".item");
  if (!item || e.target.isContentEditable || turning) return;
  e.preventDefault();
  const i = [...B.children].indexOf(item);
  if (i < 0) return;
  if (i !== sel) select(i);
  moreTools.hidden = false;
  bar.querySelector(".moreToggle")?.setAttribute("aria-expanded", "true");
  moreTools.style.left =
    Math.max(6, Math.min(e.clientX, innerWidth - moreTools.offsetWidth - 6)) +
    "px";
  moreTools.style.top =
    Math.max(6, Math.min(e.clientY, innerHeight - moreTools.offsetHeight - 6)) +
    "px";
});
