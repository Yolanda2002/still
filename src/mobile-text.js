if (phone.matches) {
  innerLesson[2][2] =
    "轻点想改的字，直接在纸上输入。点「完成」收起键盘，点「取消」恢复原文。";
  innerLesson[9] = [
    "操作",
    "触屏操作",
    "点底部工具，再点「展开」浏览更多素材。也能上下拖动面板标题，点「收起」回到整页。",
    "点底部加减号缩放，点百分比复位。放大后在空白处拖动可移动视野。",
    "点「保存」确认本机保存时间。「导出」可以把这本手帐带到其他设备阅读。",
    "回到手帐",
    9,
  ];
  outerLesson[0][4] = "点「换一种看看」预览不同样式，也可以直接去换封面。";
}

// Keep the live text on the paper. Only the viewport changes while typing.
function focusWriting(f) {
  if (!phone.matches) return () => {};
  const previous = B.style.translate,
    viewport = window.visualViewport;
  let frame = 0,
    dx = 0,
    dy = 0,
    first = true;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(reveal);
  };
  function reveal() {
    if (!f.isConnected || document.activeElement !== f) return;
    const deskBox = desk.getBoundingClientRect();
    const top =
      Math.max(bar.getBoundingClientRect().bottom, viewport?.offsetTop || 0) +
      12;
    const bottom =
      Math.min(
        deskBox.bottom,
        (viewport?.offsetTop || 0) + (viewport?.height || innerHeight),
      ) - 14;
    const left = deskBox.left + 16,
      right = deskBox.right - 16;
    if (bottom <= top) return;
    const font = parseFloat(getComputedStyle(f).fontSize);
    const factor = Math.max(s, Math.min(1.25, 17 / font));
    B.style.setProperty("--s", factor);
    const rect = f.getBoundingClientRect();
    const selected = getSelection();
    if (first) {
      dx += (left + right - rect.left - rect.right) / 2;
      dy += (top + bottom - rect.top - rect.bottom) / 2;
      first = false;
      B.style.translate = dx + "px " + dy + "px";
    }
    if (!selected.rangeCount || !f.contains(selected.focusNode)) return;
    const caret = document.createRange();
    caret.setStart(selected.focusNode, selected.focusOffset);
    caret.collapse(true);
    const r = caret.getBoundingClientRect();
    if (!r.height && !r.width) return;
    dx += Math.max(0, left - r.left) + Math.min(0, right - r.right);
    dy += Math.max(0, top - r.top) + Math.min(0, bottom - r.bottom);
    B.style.translate = dx + "px " + dy + "px";
  }
  function recenter() {
    first = true;
    schedule();
  }
  f.addEventListener("journalturn", recenter);
  const observer = new ResizeObserver(schedule);
  observer.observe(desk);
  document.addEventListener("selectionchange", schedule);
  viewport?.addEventListener("resize", schedule);
  viewport?.addEventListener("scroll", schedule);
  f.addEventListener("input", schedule);
  schedule();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    f.removeEventListener("journalturn", recenter);
    document.removeEventListener("selectionchange", schedule);
    viewport?.removeEventListener("resize", schedule);
    viewport?.removeEventListener("scroll", schedule);
    f.removeEventListener("input", schedule);
    B.style.translate = previous;
    fit();
  };
}
