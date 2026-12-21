const beforeTune = select;
select = function (i) {
  beforeTune(i);
  let a = items[i],
    angle = bar.querySelector("#angle");
  if (!a || !angle) return;
  let minus = bar.querySelector('[onclick^="resize("]'),
    plus = minus?.nextElementSibling;
  if (!minus || !plus) return;
  let scaleGroup = document.createElement("div"),
    turnGroup = document.createElement("div");
  scaleGroup.className = "tune";
  turnGroup.className = "tune turn";
  scaleGroup.innerHTML =
    '<label for="itemSize">缩放</label><button title="缩小" aria-label="缩小">−</button><input id=itemSize type=range step=1 aria-label="元素缩放百分比"><button title="放大" aria-label="放大">＋</button><button class=readout title="恢复原大小"></button>';
  minus.before(scaleGroup);
  minus.remove();
  plus.remove();
  let deg = bar.querySelector("#deg");
  angle.before(turnGroup);
  turnGroup.innerHTML = '<label for="angle">旋转</label>';
  turnGroup.append(angle, deg);
  deg.className = "readout";
  deg.title = "点按归零";
  deg.tabIndex = 0;
  deg.role = "button";
  deg.onclick = () => {
    remember();
    rotateTo(0);
    save();
  };
  deg.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      deg.click();
    }
  };
  let slider = scaleGroup.querySelector("input"),
    [less, more, readout] = scaleGroup.querySelectorAll("button");
  let start =
    a.scaleRef && Math.abs(a.w / a.scaleRef.w - a.h / a.scaleRef.h) < 0.001
      ? a.scaleRef
      : { w: a.w, h: a.h };
  const sync = () => {
    let p = Math.round((100 * a.w) / start.w);
    slider.min = Math.min(
      p,
      Math.max(5, Math.ceil(1800 / Math.min(start.w, start.h))),
    );
    let c = Math.abs(Math.cos((a.r * Math.PI) / 180)),
      sn = Math.abs(Math.sin((a.r * Math.PI) / 180));
    slider.max = Math.max(
      100,
      p,
      Math.min(
        400,
        Math.floor(
          100 *
            Math.min(
              956 / (start.w * c + start.h * sn),
              696 / (start.w * sn + start.h * c),
            ),
        ),
      ),
    );
    slider.value = p;
    readout.textContent = p + "%";
    less.disabled = p <= +slider.min;
    more.disabled = p >= +slider.max;
  };
  function adjust(percent) {
    let p = Math.max(+slider.min, Math.min(+slider.max, percent)) / 100,
      w = start.w * p,
      h = start.h * p;
    let cx = a.x + a.w / 2,
      cy = a.y + a.h / 2,
      c = Math.abs(Math.cos((a.r * Math.PI) / 180)),
      sn = Math.abs(Math.sin((a.r * Math.PI) / 180)),
      dx = (w * c + h * sn) / 2,
      dy = (w * sn + h * c) / 2;
    if (textItem(a)) {
      a.size = (point(a) * w) / a.w;
      a.fitNote = false;
      styleType(B.children[i].firstChild, a);
    }
    Object.assign(a, {
      scaleRef: start,
      w,
      h,
      x: Math.max(dx, Math.min(960 - dx, cx)) - w / 2,
      y: Math.max(dy, Math.min(700 - dy, cy)) - h / 2,
    });
    pos(B.children[i], a);
    sync();
  }
  let busy = false;
  slider.oninput = () => {
    if (!busy) {
      remember();
      busy = true;
    }
    adjust(+slider.value);
  };
  slider.onchange = () => {
    busy = false;
    save();
    if (textItem(a) && mode == 2) openTypes(typeGroup, true);
  };
  function step(v) {
    remember();
    adjust(v);
    slider.onchange();
  }
  less.onclick = () => step(+slider.value - 10);
  more.onclick = () => step(+slider.value + 10);
  readout.onclick = () => step(100);
  angle.addEventListener("input", sync);
  sync();
};
