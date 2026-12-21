const tipsKey = "guideSeen." + dbNameGuide(),
  guideButtons = [...document.querySelectorAll("#guideBook .gSteps button")];
function dbNameGuide() {
  return location.pathname.split("/").slice(-2).join("/");
}
let guideMotion = [],
  stepIndex = 0,
  gPaused = false,
  gEnded = false,
  guideSheet = null;
const noMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
header.firstElementChild.insertAdjacentHTML(
  "beforeend",
  '<button class="walkLink" onclick="openGuide()">▷ 教程</button>',
);
function openGuide() {
  if (!library.length || turning || guideBook.open) return;
  let m = active || library[0];
  guideDest.textContent =
    "从《" + m.name + "》开始。演示不会改动手帐，内容保存在本机浏览器。";
  guideBook.showModal();
  guideBook.scrollTop = 0;
  gPaused = noMotion;
  guideStep(0);
}
function resizeGuide() {
  if (!guideSheet || !guideBook.open) return;
  let s = Math.min(
    (guideStage.clientWidth - 46) / 960,
    (guideStage.clientHeight - 66) / 700,
  );
  guideSheet.style.transform = "translateY(-5px) scale(" + s + ")";
}
window.addEventListener("resize", resizeGuide);
function clearGuide() {
  for (let a of guideMotion) {
    a.onfinish = null;
    a.cancel();
  }
  guideMotion = [];
  guideStage.replaceChildren();
  guideButtons.forEach((b) => b.querySelector(".clockLine")?.remove());
}
function guideStep(n) {
  clearGuide();
  gEnded = false;
  stepIndex = n;
  guidePlay.textContent = gPaused ? "继续播放" : "暂停";
  guideButtons.forEach((b, i) => b.classList.toggle("isHere", i == n));
  const title = wordsAt("A quiet morning", 513, 108, 415, 110, 48, "Allura"),
    line = wordsAt(
      "今天的阳光很好。\n我把窗户打开，\n让房间里也有一点海风。",
      526,
      256,
      356,
      316,
      29,
      "LongCang",
    );
  let a = [
    {
      ...obj("photo", n == 2 ? 46 : 36, 65, 106, 335, 451, -2),
      design: 0,
      slots: [n == 2 ? 46 : 36],
    },
    title,
    line,
    obj("tape", 0, 138, 81, 196, 45, -8),
  ];
  if (n == 2)
    a = [
      { ...obj("photo", 46, 98, 103, 413, 457), design: 9, slots: [46] },
      { ...obj("paper", 0, 389, 117, 436, 467, 2, 0.87), finish: "veil" },
      obj("tape", 1, 193, 77, 222, 52, -7),
      wordsAt(
        "花开的时候，\n记得慢一点。",
        564,
        250,
        258,
        189,
        34,
        "MaShanZheng",
      ),
    ];
  guideSheet = sheet(a);
  guideSheet.classList.add("stageSheet");
  guideStage.append(guideSheet);
  resizeGuide();
  let [photo, second, third, fourth] = guideSheet.children;
  let label = document.createElement("span");
  label.id = "guideLabel";
  label.textContent = [
    "排版　→　预览　→　插入新跨页",
    "点照片换图　·　双击文字改写",
    "照片　＋　纱纸　＋　胶带　＋　文字",
  ][n];
  guideStage.append(label);
  const animate = (el, keys, delay, duration, linear = false) => {
    let a = el.animate(keys, {
      fill: "both",
      delay,
      duration,
      easing: linear ? "linear" : "ease-in-out",
    });
    guideMotion.push(a);
    return a;
  };
  const land = (el, t, x, y) =>
    animate(
      el,
      [
        { opacity: 0, translate: x + "px " + y + "px" },
        { opacity: 1, translate: "0 0" },
      ],
      t,
      620,
    );
  function tap(x, y, t) {
    let dot = document.createElement("div");
    dot.className = "pointerDot";
    dot.style.cssText = "left:" + x + "px;top:" + y + "px";
    guideSheet.append(dot);
    animate(
      dot,
      [
        { opacity: 0, scale: 1.7 },
        { opacity: 1, scale: 0.85 },
        { opacity: 0, scale: 1.35 },
      ],
      t,
      560,
    );
  }
  if (n == 0) {
    let tray = document.createElement("div");
    tray.style.cssText =
      "position:absolute;inset:0;background:#f4f2ec;z-index:4;display:flex;align-items:center;justify-content:space-evenly";
    for (let id of [150, 181, 90]) tray.append(tiny(generateSpread(id), 275));
    let pick = tray.children[1];
    pick.style.outline = "5px solid #86796f";
    pick.style.outlineOffset = "8px";
    guideSheet.append(tray);
    tap(470, 336, 540);
    animate(
      tray,
      [
        { opacity: 1, scale: 1 },
        { opacity: 0, scale: 1.2 },
      ],
      1100,
      420,
    );
    [photo, second, third, fourth].forEach((el, i) =>
      land(el, 1290 + 135 * i, 0, 34),
    );
  } else if (n == 1) {
    let after = photo.cloneNode(true);
    after.querySelector("i").style.backgroundImage = "url(" + pics[38] + ")";
    photo.after(after);
    tap(210, 290, 250);
    land(after, 702, 0, 0);
    tap(579, 277, 1800);
    tap(579, 277, 2020);
    let f = third.firstChild;
    let updated = f.cloneNode();
    updated.textContent = "沿着海岸慢慢走，\n直到浪花抹去脚印。";
    updated.style.position = "absolute";
    updated.style.inset = 0;
    third.append(updated);
    animate(f, [{ opacity: 1 }, { opacity: 0 }], 2250, 200);
    animate(
      updated,
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      2480,
      1450,
    );
  } else {
    land(photo, 120, -90, 60);
    land(second, 1050, 165, 0);
    land(third, 1970, -85, -125);
    land(fourth, 3010, 0, 36);
    tap(345, 105, 2600);
  }
  let lineClock = document.createElement("div");
  lineClock.className = "clockLine";
  guideButtons[n].append(lineClock);
  let clock = animate(
    lineClock,
    [{ scale: "0 1" }, { scale: "1 1" }],
    0,
    6700,
    true,
  );
  clock.onfinish = () => {
    if (!guideBook.open) return;
    if (n < 2) guideStep(n + 1);
    else {
      gEnded = true;
      guidePlay.textContent = "重新播放";
    }
  };
  if (gPaused)
    guideMotion.forEach((a) => {
      a.pause();
      a.currentTime = 4800;
    });
}
function playGuide() {
  if (gEnded) {
    gPaused = false;
    guideStep(0);
    return;
  }
  gPaused = !gPaused;
  guideMotion.forEach((a) => (gPaused ? a.pause() : a.play()));
  guidePlay.textContent = gPaused ? "继续播放" : "暂停";
}
guideBook.onclose = () => {
  clearGuide();
  try {
    localStorage.setItem(tipsKey, "yes");
  } catch {}
};
function startWriting(template) {
  guideBook.close();
  let m = active || library[0];
  if (!active) openVolume(m);
  function enter() {
    if (active !== m) return;
    if (!ready) {
      requestAnimationFrame(enter);
      return;
    }
    if (template) {
      panel(4);
      launchG();
    } else {
      panel(1);
      beginCurl(1, true, 0);
      finishCurl(true);
    }
  }
  enter();
}
const shelfWithGuide = drawShelf;
let checkedGuide = false;
drawShelf = function () {
  shelfWithGuide();
  if (checkedGuide) return;
  checkedGuide = true;
  let seen = false;
  try {
    seen = localStorage.getItem(tipsKey) == "yes";
  } catch {}
  if (!seen && shelfEl.hidden === false) openGuide();
};
