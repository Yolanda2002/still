let phone = matchMedia(
    "(max-width:820px),(max-height:540px) and (pointer:coarse)",
  ),
  drawer = document.querySelector("aside");
if (phone.matches) {
  drawer.insertAdjacentHTML("afterbegin", "<button id=trayX>收起 ↓</button>");
  drawer.classList.add("shut");
  function tray(open) {
    drawer.classList.toggle("shut", !open);
    fit();
  }
  trayX.onclick = () => tray(false);
  nav.addEventListener("click", () => {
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
    if (n == 1 && ready) tray(true);
  };
  const moSelect = select;
  select = function (i) {
    moSelect(i);
    if (i >= 0 && textItem(items[i])) {
      let b = bar.querySelector('[onclick="edit(sel)"]');
      if (b) bar.prepend(b);
      bar.scrollLeft = 0;
    }
  };
  edit = function (i) {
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
  B.addEventListener("dblclick", (e) => e.preventDefault());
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
    if (ready && args[0]) tray(true);
  };
  const mType = openTypes;
  openTypes = function (...args) {
    mType(...args);
  };
  bar.addEventListener("click", (e) => {
    if (e.target.textContent == "字体") tray(true);
  });
}
