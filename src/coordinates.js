const regularLocate = locate;
locate = function () {
  if (!view90) {
    edges.forEach((e) => {
      e.style.width = "";
      e.classList.remove("rotEdge");
    });
    regularLocate();
    return;
  }
  let r = B.getBoundingClientRect(),
    d = desk.getBoundingClientRect();
  edges.forEach((e, i) => {
    e.hidden = !i && !page;
    e.classList.add("rotEdge");
    Object.assign(e.style, {
      width: r.width - 28 + "px",
      height: "20px",
      top: (i ? r.bottom - 16 : r.top - 4) - d.top + "px",
      left: r.left - d.left + 14 + "px",
    });
  });
};
edges.forEach((e) => {
  for (let prop of ["onpointerdown", "onpointermove", "onpointerup"]) {
    let fn = e[prop];
    e[prop] = (ev) =>
      fn(
        view90
          ? {
              pointerId: ev.pointerId,
              preventDefault: () => ev.preventDefault(),
              clientX: ev.clientY,
              clientY: -ev.clientX,
            }
          : ev,
      );
  }
});
const rotateFit = fit;
fit = function () {
  rotateFit();
  if (view90) locate();
};
onresize = fit;
const normalKey = onkeydown;
onkeydown = (e) => {
  if (
    view90 &&
    ready &&
    !turning &&
    sel >= 0 &&
    !e.target.isContentEditable &&
    !e.target.matches("input,select,textarea") &&
    !document.querySelector("dialog[open]") &&
    e.key.startsWith("Arrow")
  ) {
    let m = e.shiftKey ? 10 : 1;
    e.preventDefault();
    change((a) => {
      if (e.key == "ArrowUp") a.x -= m;
      if (e.key == "ArrowDown") a.x += m;
      if (e.key == "ArrowLeft") a.y += m;
      if (e.key == "ArrowRight") a.y -= m;
    });
    return;
  }
  normalKey(e);
};
