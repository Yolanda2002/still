let pages = [],
  page = 0,
  target = null,
  turning = false,
  key = "",
  ready = false;
const foot = document.querySelector("footer"),
  oldFace = face,
  oldPanel = panel,
  oldSelect = select,
  oldRender = render;
function controls() {
  foot.innerHTML =
    btn("−", "zoom(-.1)") +
    '<button id=pct onclick="z=1;fit()">' +
    Math.round(z * 100) +
    "%</button>" +
    btn("＋", "zoom(.1)") +
    "│" +
    btn("✧ 排版", "panel(4)") +
    "│" +
    btn("‹", "turn(-1)") +
    " " +
    (page + 1) +
    " / " +
    pages.length +
    " " +
    btn("›", "turn(1)") +
    btn("＋ 加页", "turn(1,true)");
  foot.children[4].disabled = !page;
  foot.children[5].disabled = page >= pages.length - 1;
}
let saveTimer;
function reportSave(ok) {
  clearTimeout(saveTimer);
  statusText.textContent = ok
    ? "✓ 已保存到本机 · " + new Date().toTimeString().slice(0, 8)
    : "保存失败，请检查本机空间";
  statusText.classList.toggle("failed", !ok);
  statusText.classList.add("visible");
  if (ok) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      statusText.animate(
        [
          { opacity: 0, transform: "translateY(-4px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        180,
      );
    saveTimer = setTimeout(() => statusText.classList.remove("visible"), 2300);
  }
}
save = function (manual = false) {
  if (!ready) return;
  pages[page] = items;
  const book = key;
  try {
    let tx = journalStore.saveBook(key, { pages, page });
    tx.oncomplete = () => {
      if (
        ready &&
        key === book &&
        (manual || statusText.classList.contains("failed"))
      )
        reportSave(true);
    };
    tx.onabort = () => reportSave(false);
  } catch (err) {
    reportSave(false);
    console.error(err);
  }
};
function resetPage() {
  stack = [];
  sel = -1;
  target = null;
  if (mode == 1) panel(1);
  render();
  controls();
  save();
}
function turn(dir, plus = false) {
  if (turning || !ready || (!plus && !pages[page + dir])) return;
  select(-1);
  save();
  let leaf = document.createElement("div"),
    forward = dir > 0;
  leaf.className = "leaf";
  leaf.style.cssText =
    "width:480px;height:700px;left:" +
    (forward ? 480 : 0) +
    "px;transform-origin:" +
    (forward ? "left" : "right");
  let front = document.createElement("div");
  front.style.left = forward ? "-480px" : "0";
  front.innerHTML = B.innerHTML;
  leaf.append(front);
  if (plus)
    pages.splice(page + 1, 0, [
      obj("label", key.replaceAll("-", " . "), 60, 44, 350, 38),
    ]);
  page += dir;
  items = pages[page];
  resetPage();
  B.append(leaf);
  turning = true;
  leaf.animate(
    [
      { transform: "perspective(1700px) rotateY(0)" },
      {
        transform: "perspective(1700px) rotateY(" + -dir * 178 + "deg)",
        opacity: 1,
        offset: 0.94,
      },
      { opacity: 0, transform: "rotateY(180deg)" },
    ],
    { duration: 620, easing: "ease-in-out" },
  ).onfinish = () => {
    leaf.remove();
    turning = false;
  };
}
function layer(d) {
  let j = Math.min(items.length - 1, Math.max(0, sel + d));
  change(() => {
    items.splice(j, 0, items.splice(sel, 1)[0]);
    sel = j;
  });
}
function rotateTo(n) {
  let a = items[sel];
  a.r = Number(n);
  pos(B.children[sel], a);
  const knob = B.children[sel].querySelector(".knob");
  if (knob) knob.dataset.angle = Math.round(a.r) + "°";
}
select = function (i) {
  oldSelect(i);
  if (i < 0) return;
  let a = items[i];
  bar.innerHTML = bar.innerHTML
    .replaceAll("&gt;", ">")
    .replace("upload(true)", "choose()")
    .replace(
      btn("置顶", "lift()"),
      btn("下移", "layer(-1)") +
        btn("上移", "layer(1)") +
        btn("置顶", "lift()"),
    );
  if (mode == 6) layers();
};
let spin,
  move = onpointermove,
  up = onpointerup;
B.addEventListener(
  "pointerdown",
  (e) => {
    let el = B.children[sel];
    if (!el || !e.target.closest(".knob") || !el.contains(e.target)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const b = el.getBoundingClientRect(),
      x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    remember();
    spin = {
      x,
      y,
      px: e.clientX,
      py: e.clientY,
      start:
        items[sel].r -
        (Math.atan2(e.clientY - y, e.clientX - x) * 180) / Math.PI,
    };
    e.target.setPointerCapture(e.pointerId);
  },
  true,
);
onpointermove = (e) => {
  if (!spin) return move(e);
  const { x, y, px, py, start } = spin;
  if (!spin.go && Math.hypot(e.clientX - px, e.clientY - py) < 4) return;
  spin.go = true;
  B.children[sel].querySelector(".knob").classList.add("turningKnob");
  let n = start + (Math.atan2(e.clientY - y, e.clientX - x) * 180) / Math.PI;
  const snap = Math.round(n / 90) * 90;
  if (e.shiftKey) n = Math.round(n / 15) * 15;
  else if (Math.abs(n - snap) < 3) n = snap;
  rotateTo(wrapDeg(n));
};
onpointerup = onpointercancel = (e) => {
  if (spin) {
    if (e.type === "pointercancel")
      rotateTo(JSON.parse(pendingStep.data)[sel].r);
    else if (!spin.go) rotateTo(wrapDeg(items[sel].r + 90));
    spin = null;
    finishStep();
    select(sel);
    save();
  }
  up(e);
};
onkeydown = (e) => {
  if (
    !ready ||
    editor.open ||
    e.target.isContentEditable ||
    ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)
  )
    return;
  let k = e.key;
  if ((e.metaKey || e.ctrlKey) && k.toLowerCase() == "z") {
    e.preventDefault();
    undo();
    return;
  }
  if (k == "Escape") {
    select(-1);
    panel(mode);
    return;
  }
  if (sel < 0) return;
  let delta = e.shiftKey ? 10 : 1,
    fn = {
      Backspace: removeItem,
      Delete: removeItem,
      "[": () => layer(-1),
      "]": () => layer(1),
      ArrowLeft: () => change((a) => (a.x -= delta)),
      ArrowRight: () => change((a) => (a.x += delta)),
      ArrowUp: () => change((a) => (a.y -= delta)),
      ArrowDown: () => change((a) => (a.y += delta)),
    }[k];
  if (fn) {
    e.preventDefault();
    fn();
  }
};
function choose() {
  panel(1, 0, items[sel]);
}
function swap(v) {
  if (target && items.includes(target)) {
    let a = target;
    change(() => {
      a.v = v;
      delete a.ratio;
      sel = items.indexOf(a);
    });
    panel(1);
  } else add(obj("photo", v, 100, 120, 320, 320));
}
function layers() {
  L.replaceChildren();
  items.forEach((a, i) => {
    let b = document.createElement("button");
    b.className = "row " + (sel == i ? "on" : "");
    b.textContent =
      i +
      1 +
      " · " +
      ({
        photo: "相片",
        film: "胶片",
        stamp: "贴纸",
        paper: "纱纸",
        tape: "胶带",
      }[a.k] || String(a.v).slice(0, 9));
    b.classList.add("layerRow");
    const grip = document.createElement("span");
    grip.className = "layerGrip";
    grip.textContent = "⠿";
    grip.title = "拖到第一行即可置顶";
    b.prepend(grip);
    grip.onpointerdown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      grip.setPointerCapture(e.pointerId);
      const rows = [...L.children];
      let next = i;
      const clear = () =>
        rows.forEach((row) => row.classList.remove("dropBefore", "dropAfter"));
      grip.onpointermove = (ev) => {
        clear();
        const pane = L.parentNode,
          box = pane.getBoundingClientRect();
        if (ev.clientY < box.top + 32) pane.scrollTop -= 18;
        if (ev.clientY > box.bottom - 32) pane.scrollTop += 18;
        const over = rows.findIndex(
          (row) => ev.clientY < row.getBoundingClientRect().bottom,
        );
        next = over < 0 ? 0 : rows.length - 1 - over;
        if (next !== i)
          rows[rows.length - 1 - next].classList.add(
            next > i ? "dropBefore" : "dropAfter",
          );
      };
      grip.onpointerup = () => {
        clear();
        grip.onpointermove = null;
        if (items[i] !== a) return;
        select(i);
        if (next !== i) layer(next - i);
      };
      grip.onpointercancel = () => {
        clear();
        grip.onpointermove = null;
      };
    };
    b.onclick = () => select(i);
    L.prepend(b);
  });
}
render = function () {
  oldRender();
  if (mode == 6) layers();
};
face = function (a) {
  if (a.k != "stamp") return oldFace(a);
  let f = document.createElement("div");
  f.className = "stamp";
  f.style.backgroundImage = "url(" + stamps[a.v] + ")";
  return f;
};
nav.insertAdjacentHTML(
  "beforeend",
  btn(
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M10 3Q11 11 19 12Q11 13 10 21Q9 13 2 12Q9 11 10 3ZM19 2V8M16 5H22"/></svg>贴纸',
    "panel(5)",
  ) +
    btn(
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7L12 3L21 7L12 11ZM3 12L12 16L21 12M3 17L12 21L21 17"/></svg>图层',
      "panel(6)",
    ),
);
let stamps = [
  "assets/stickers/024.5e41cb1cbaed.webp",
  "assets/stickers/025.ace7eb2d3ee3.webp",
  "assets/stickers/026.f516f0daeeaa.webp",
  "assets/stickers/027.c0f66d0b6c84.webp",
  "assets/stickers/028.42a12719d5f7.webp",
  "assets/stickers/029.3ebcebd53a9e.webp",
  "assets/stickers/030.e1a1fca8ebd5.webp",
  "assets/stickers/031.7d1d5018dc91.webp",
  "assets/stickers/032.be78281e2a99.webp",
  "assets/stickers/033.e51652f88d27.webp",
  "assets/stickers/034.1e982ba95fb1.webp",
  "assets/stickers/035.7390fb81bbe7.webp",
];
pics.push(
  ...[
    "assets/photos/036.9dcc11d5c2c7.webp",
    "assets/photos/037.2b203bda8895.webp",
    "assets/photos/038.4f04b33aa31f.webp",
    "assets/photos/039.02db415c142c.webp",
    "assets/photos/040.8ea664c2d58a.webp",
    "assets/photos/041.c3929f7a1254.webp",
    "assets/photos/042.8c21c2e10779.webp",
    "assets/photos/043.8448e29eca36.webp",
    "assets/photos/044.604a741a522f.webp",
    "assets/photos/045.2d5980c45644.webp",
    "assets/photos/046.5532d065c4f2.webp",
    "assets/photos/047.fd4c16a8385c.webp",
    "assets/photos/048.ec38c9a4d3f9.webp",
    "assets/photos/049.b3713beb6790.webp",
    "assets/photos/050.31ac2fb2248e.webp",
    "assets/photos/051.f21d295f49e1.webp",
    "assets/photos/052.74f32aa60798.webp",
    "assets/photos/053.2381cc10698c.webp",
    "assets/photos/054.b5ae08b4a2d0.webp",
    "assets/photos/055.f4ca28cbf4c9.webp",
    "assets/photos/056.3c5c4aadecd3.webp",
    "assets/photos/057.2e53d642591f.webp",
    "assets/photos/058.d84e5764204e.webp",
    "assets/photos/059.0017cc9a4547.webp",
  ],
);
tapes.push(
  ...[
    "assets/tapes/060.3321a51e9dda.webp",
    "assets/tapes/061.5429e718162d.webp",
    "assets/tapes/062.fc66394a126c.webp",
    "assets/tapes/063.d96c5eb55a29.webp",
    "assets/tapes/064.95348b543e1e.webp",
    "assets/tapes/065.92d182290500.webp",
    "assets/tapes/066.547290b98b73.webp",
    "assets/tapes/067.dc887b6b5cdc.webp",
    "assets/tapes/068.b26101edbf3d.webp",
    "assets/tapes/069.dc1dc2829eff.webp",
    "assets/tapes/070.f3f3a9c09aa9.webp",
    "assets/tapes/071.28e18c12299c.webp",
    "assets/tapes/072.0476bc9c82ba.webp",
    "assets/tapes/073.91f068bdcf22.webp",
    "assets/tapes/074.f9b513dfac89.webp",
    "assets/tapes/075.2bae772816ee.webp",
    "assets/tapes/076.04b16fc6aba5.webp",
    "assets/tapes/077.532cb2c6e87b.webp",
    "assets/tapes/078.5cd34b5b2a1f.webp",
    "assets/tapes/079.60471ea8fe5e.webp",
    "assets/tapes/080.4412878f2bd7.webp",
    "assets/tapes/081.6147508b1e61.webp",
    "assets/tapes/082.ecc373f4ec1f.webp",
    "assets/tapes/083.1dbdfe7f69b4.webp",
  ],
  ...pics.slice(12),
);
for (let i = 0; i < 36; i++) films.push([i, (i + 1) % 36, (i + 2) % 36]);
let patternStart = tapes.length;
for (let color of [
  "#fbefd6",
  "#657c70",
  "#28364d",
  "#ad6551",
  "#d0af80",
  "#e6c6c6",
  "#d8dfca",
  "#594641",
])
  for (let symbol of [
    "✦   ·   ☾   ·   ",
    "❀    ❧    ",
    "♡   ·   ♡   ",
    "✧   ✴   ",
    "⌁  ◇  ",
    "✈   ┄   ",
    "♩  ♫   ",
  ]) {
    let c = document.createElement("canvas");
    c.width = 900;
    c.height = 150;
    let x = c.getContext("2d");
    x.fillStyle = color;
    x.fillRect(0, 0, 900, 150);
    let grad = x.createLinearGradient(0, 0, 240, 150);
    ["#906324", "#ffdf88", "#a97121", "#ffe29c", "#b48034"].forEach((v, i) =>
      grad.addColorStop(i / 4, v),
    );
    x.fillStyle = grad;
    x.font = "54px serif";
    x.fillText(symbol.repeat(15), 8, 92);
    tapes.push(c.toDataURL());
  }
let sources = [
  "https://www.pexels.com/photo/opened-white-window-with-sheer-curtain-3255244/",
  "https://www.pexels.com/photo/minimalist-coffee-cup-and-book-in-soft-morning-light-35962928/",
  "https://www.pexels.com/photo/pastel-coloured-seascape-with-waves-foam-and-reflection-17832522/",
  "https://www.pexels.com/photo/calm-beach-at-sunset-with-pastel-skies-36478276/",
  "https://www.pexels.com/photo/white-flowers-in-white-ceramic-vase-on-a-window-sill-9566058/",
  "https://www.pexels.com/photo/minimalist-white-stairs-in-natural-light-37311117/",
  "https://www.pexels.com/photo/foggy-mountain-landscape-14871529/",
  "https://www.pexels.com/photo/a-plant-shadow-on-white-wall-6739225/",
  "https://www.pexels.com/photo/a-beach-with-sand-and-water-at-sunset-27741479/",
  "https://www.pexels.com/photo/a-white-flowers-on-a-glass-vase-6962863/",
  "https://www.pexels.com/photo/white-flowers-in-a-flower-vase-8737343/",
  "https://www.pexels.com/photo/white-flowers-in-white-ceramic-vase-11216338/",
  "https://www.pexels.com/photo/foggy-mountains-4344433/",
  "https://www.pexels.com/photo/a-foggy-landscape-with-trees-and-mountains-18780513/",
  "https://www.pexels.com/photo/candid-street-scene-in-osaka-japan-30802681/",
  "https://www.pexels.com/photo/shadow-of-a-plant-on-a-white-wall-5732073/",
  "https://www.pexels.com/photo/curtain-and-window-at-dusk-13371944/",
  "https://www.pexels.com/photo/elegant-sheer-curtains-on-a-sunlit-window-36586178/",
  "https://www.pexels.com/photo/view-of-bright-setting-sun-behind-a-window-with-a-curtain-19802128/",
  "https://www.pexels.com/photo/coffee-and-book-on-wooden-table-with-sunlight-37438637/",
  "https://www.pexels.com/photo/person-reading-a-book-outdoors-on-a-sunny-day-35259591/",
  "https://www.pexels.com/photo/cup-of-coffee-and-book-on-wooden-table-37438636/",
  "https://www.pexels.com/photo/sea-and-beach-during-sunset-4321207/",
  "https://www.pexels.com/photo/minimalist-indoor-staircase-with-soft-lighting-31284700/",
  "https://www.pexels.com/photo/minimalist-concrete-staircase-with-dramatic-light-35187101/",
  "https://www.pexels.com/photo/minimalist-industrial-staircase-with-street-light-31601955/",
  "https://www.pexels.com/photo/foggy-landscape-of-mountains-17045417/",
  "https://www.pexels.com/photo/people-walking-on-a-street-in-japan-17123422/",
  "https://www.pexels.com/photo/quiet-street-scene-in-urban-japan-28643808/",
  "https://www.pexels.com/photo/lively-tokyo-street-scene-with-pedestrians-37010871/",
  "https://www.pexels.com/photo/plant-and-shadow-on-wall-17877157/",
  "https://www.pexels.com/photo/a-shadow-of-a-plant-on-a-wall-5329007/",
];
pics.push(
  ...[
    "assets/photos/084.f15d8e5b6e67.webp",
    "assets/photos/085.09539667c71a.webp",
    "assets/photos/086.086b3087c523.webp",
    "assets/photos/087.69a2927e0d25.webp",
    "assets/photos/088.c8a5c56654ee.webp",
    "assets/photos/089.8d4f65fbdced.webp",
    "assets/photos/090.01299e5ae8f1.webp",
    "assets/photos/091.cc1aafe02bca.webp",
    "assets/photos/092.acc4b1c2e000.webp",
    "assets/photos/093.83e8eab3657e.webp",
    "assets/photos/094.ab9631bc2dca.webp",
    "assets/photos/095.c21f2ec38aa4.webp",
    "assets/photos/096.ae0b78afcd78.webp",
    "assets/photos/097.2eff631e1041.webp",
    "assets/photos/098.44ac724f5929.webp",
    "assets/photos/099.a68d0949e26a.webp",
    "assets/photos/100.644b836f8040.webp",
    "assets/photos/101.f70b00f3d278.webp",
    "assets/photos/102.3bf2d990d553.webp",
    "assets/photos/103.5e77ba3009e0.webp",
    "assets/photos/104.55a2cf2a84dd.webp",
    "assets/photos/105.069bd1cc5b99.webp",
    "assets/photos/106.40a328e209c6.webp",
    "assets/photos/107.7c1d2138ed2d.webp",
    "assets/photos/108.6afa9c321113.webp",
    "assets/photos/109.61b9ff234260.webp",
    "assets/photos/110.9d856c5a6c7d.webp",
    "assets/photos/111.88e2c14a01cc.webp",
    "assets/photos/112.610fac1e10df.webp",
    "assets/photos/113.c118f839fc03.webp",
    "assets/photos/114.44161a143fea.webp",
    "assets/photos/115.2140b518a811.webp",
  ],
);
tapes.push(...pics.slice(36));
for (let i = 0; i < 32; i++)
  films.push([36 + i, 36 + ((i + 1) % 32), 36 + ((i + 2) % 32)]);
function seq(i, n) {
  return Array.from({ length: n }, (_, j) => i + j);
}
panel = function (n, g = 0, t = null) {
  target = t;
  L.className = "";
  if ([2, 3, 4].includes(n)) {
    oldPanel(n, g);
    if (n == 4)
      L.insertAdjacentHTML("afterbegin", btn("✧ 自动排版", "layout(0)"));
    return;
  }
  mode = n;
  [...nav.children].forEach((e, i) => (e.className = i == n ? "on" : ""));
  L.replaceChildren();
  L.parentNode.scrollTop = 0;
  tabs.innerHTML = "";
  $("title").textContent = [
    "和纸胶带 · " + (tapes.length + films.length),
    t ? "选择替换照片" : "摄影图集",
    "",
    "",
    "",
    "复古贴纸",
    "图层 · 从上到下",
  ][n];
  if (n == 6) return layers();
  function tile(a, h, fn) {
    let b = document.createElement("button"),
      f = face(a);
    f.style.height = h + "px";
    b.append(f);
    b.onclick = fn || (() => add(a));
    L.append(b);
  }
  if (n == 5) {
    L.className = "two";
    stamps.forEach((v, i) => tile(obj("stamp", i, 330, 230, 162, 162, -4), 98));
    return;
  }
  if (n == 1) {
    L.className = "two";
    L.innerHTML = btn(t ? "从本机替换" : "＋ 导入照片", "upload(!!target)");
    if (t) tabs.innerHTML = btn("取消换图", "panel(1)");
    tabs.innerHTML += ["实拍", "生成图"]
      .map((v, i) => btn(v, "panel(1," + i + ",target)"))
      .join("");
    tabs.lastChild.className = g ? "on" : "";
    tabs.lastChild.previousSibling.className = g ? "" : "on";
    seq(g ? 0 : 36, g ? 36 : 32).forEach((i) => {
      tile(obj("photo", i), 104, () => swap(i));
      if (!g) {
        let b = L.lastChild;
        b.style.position = "relative";
        let link = document.createElement("a");
        link.href = sources[i - 36];
        link.target = "_blank";
        link.rel = "noopener";
        link.title = "Pexels 摄影原页";
        link.textContent = "↗";
        link.style =
          "position:absolute;bottom:5px;right:5px;background:#fffc;color:#463b28;text-decoration:none;padding:2px 5px";
        link.onclick = (e) => e.stopPropagation();
        b.append(link);
      }
    });
    return;
  }
  let soft = seq(0, 16).flatMap((i) => [-43 - i, 128 + i]);
  let all = [
    -43,
    0,
    130,
    132,
    -48,
    129,
    135,
    24,
    25,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    ...seq(26, 22),
    ...seq(1, 41).map((i) => -i - 1),
    ...seq(12, 12),
    ...seq(48, 80),
    ...seq(0, 32)
      .map((i) => -43 - i)
      .filter((i) => i != -43 && i != -48),
    ...seq(128, 32).filter((i) => ![130, 132, 129, 135].includes(i)),
  ];
  let groups = [
    all,
    soft,
    seq(0, 74).map((i) => -i - 1),
    seq(72, 56),
    [0, 1, 2, 8, 11, 24, 28, 31, 37, 39, 47],
    [3, 5, 35, 40, 43, ...seq(12, 12), ...seq(48, 24), ...seq(128, 32)],
    [6, 26, 30, 33, 34, 41, 46],
    [4, 7, 9, 10, 25, 27, 29, 32, 36, 38, 42, 44, 45],
  ];
  tabs.innerHTML = [
    "全部",
    "淡色",
    "电影",
    "烫金",
    "花植",
    "风景",
    "复古",
    "纹样",
  ]
    .map((v, i) => btn(v, "panel(0," + i + ")"))
    .join("");
  tabs.children[g].className = "on";
  groups[g].forEach((i) =>
    tile(
      i < 0
        ? obj("film", -i - 1, 300, 300, 330, 112)
        : obj("tape", i, 320, 310, 286, 62),
      i < 0 ? 62 : 44,
    ),
  );
};
