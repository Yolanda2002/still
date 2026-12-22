let phone = matchMedia(
    "(max-width:820px),(max-width:1100px) and (pointer:coarse)",
  ),
  drawer = document.querySelector("aside");
{
  const tools = document.createElement("div");
  tools.id = "trayTools";
  tools.innerHTML =
    '<button id="traySize" aria-expanded="false">展开 ↑</button><button id="trayX">收起</button>';
  drawer.prepend(tools);
  tools.prepend(modHeading);
  new ResizeObserver(() =>
    drawer.style.setProperty("--nav-height", nav.offsetHeight + "px"),
  ).observe(nav);
  function expand(big) {
    drawer.classList.toggle("large", big);
    inkButton(traySize, big ? "down" : "up", big ? "缩小" : "展开", true);
    traySize.setAttribute("aria-expanded", big);
  }
  traySize.onclick = () => expand(!drawer.classList.contains("large"));
  let startY;
  tools.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    startY = e.clientY;
    tools.setPointerCapture(e.pointerId);
  });
  tools.addEventListener("pointerup", (e) => {
    if (startY == null) return;
    const dy = e.clientY - startY;
    startY = null;
    if (dy < -24) expand(true);
    if (dy > 24) {
      if (drawer.classList.contains("large")) expand(false);
      else tray(false);
    }
  });
  tools.onpointercancel = () => {
    startY = null;
  };
  phone.addEventListener("change", () => {
    tray(false);
    if (!phone.matches && ready) frames();
    requestAnimationFrame(fit);
  });

  drawer.classList.add("shut");
  function tray(open) {
    if (!open) expand(false);
    drawer.classList.toggle("shut", !open);
    fit();
  }
  trayX.onclick = () => tray(false);
  nav.addEventListener("click", () => {
    if (!phone.matches) return;
    tray(true);
    drawer.scrollTop = 0;
    requestAnimationFrame(fit);
  });
  const fullFit = fit;
  fit = function () {
    if (!phone.matches) return fullFit();
    s =
      Math.max(
        0.08,
        Math.min(
          (desk.clientWidth - 35) / (view90 ? 700 : 960),
          (desk.clientHeight - 112) / (view90 ? 960 : 700),
        ),
      ) * z;
    B.style.setProperty("--s", s);
    pct.textContent = Math.round(z * 100) + "%";
    locate();
  };
  onresize = fit;
  new ResizeObserver(() => fit()).observe(desk);
  const fullOpen = openVolume;
  openVolume = function (m) {
    tray(false);
    fullOpen(m);
  };
  const moPanel = panel;
  panel = function (n, ...args) {
    moPanel(n, ...args);
    if (phone.matches && n == 1 && ready) tray(true);
  };
  const moSelect = select;
  select = function (i) {
    moSelect(i);
    if (i >= 0 && textItem(items[i])) {
      let b = bar.querySelector('[onclick="edit(sel)"]');
      if (phone.matches && b) bar.prepend(b);
      bar.scrollLeft = 0;
    }
  };
  const desktopEdit = edit;
  edit = function (i) {
    if (!phone.matches) return desktopEdit(i);
    let a = items[i];
    if (!textItem(a) || writeDialog.open) return;
    mobileText.value = a.v;
    writeDialog.showModal();
    mobileText.focus();
    mobileText.select();
    textForm.onsubmit = (e) => {
      e.preventDefault();
      writeDialog.close();
      change(() => {
        a.v = mobileText.value;
      });
    };
  };
  const moAdd = add;
  add = function (a) {
    moAdd(a);
    tray(false);
  };
  B.addEventListener("dblclick", (e) => {
    if (phone.matches) e.preventDefault();
  });
  const moLaunch = launchG;
  launchG = function (...args) {
    moLaunch(...args);
  };
  const moInsert = insertTemplate;
  insertTemplate = function (id) {
    tray(false);
    moInsert(id);
  };
  const phoneFrames = frames;
  frames = function (...args) {
    phoneFrames(...args);
    if (phone.matches && ready && args[0]) tray(true);
  };
  const mType = openTypes;
  openTypes = function (...args) {
    mType(...args);
  };
  bar.addEventListener("click", (e) => {
    if (e.target.textContent == "字体") tray(true);
  });
}
