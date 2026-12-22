const outerLesson = [
  [
    "换封面",
    "从封面开始",
    "点书架上本子下方的「换封面」。素材只在预览里变化，点「保存手帐」才会生效。",
    "挑一个布面颜色，再选素面、贴照或开窗。选「主图」可从相册导入自己的照片。",
    "点左边的「换一种」先看效果，也可以直接去换封面。",
    "去换封面",
  ],
  [
    "书名",
    "把名字写在封面上",
    "改「本子名称」，再展开「书名设计」。",
    "在预览上拖动书名。选横排或竖排，调字体、字号、字距和墨色。书名会避开照片窗口。",
    "看不清时点「底签」。想留白，取消勾选「书名」即可。",
    "设计书名",
  ],
  [
    "贴饰",
    "先试贴，再决定",
    "选「胶带」「贴纸」或「小照」，连续点图案可以原位替换。",
    "在封面预览上拖动位置，用加减号、旋转调整。点「保留并加下一张」再叠一层。",
    "试乱了就撤销或恢复原封面。点「取消」退出时，书架不会变。",
    "去试贴",
  ],
  [
    "内页",
    "选纸，也选第一张版式",
    "在「整本纸张」里选白笺、点阵或方格，预览会跟着变化。",
    "「新页默认版式」只影响以后添加的页面，已有内容保留。",
    "想先挑排版？点书架顶部「从排版新建」，挑好再命名和选封面。",
    "从排版新建",
  ],
  [
    "打开手帐",
    "翻开你的本子",
    "点封面进入手帐。第一次打开，会有一份单独的内页教程。",
    "书架上方可以按分类筛选。点「新建手帐」能另起一本。",
    "日记保存在当前浏览器里。请用同一台设备和浏览器打开，避免清除网站数据。",
    "打开手帐",
  ],
];
const innerLesson = [
  [
    "排版",
    "先挑一个喜欢的构图",
    "点画布上方「选排版」，从单图长信、叠纱、跨页等系列里挑一款。",
    "点缩略图看大图。侧向版式可以转 90° 预览。",
    "点「插入新跨页」保留原页。空白页上点「套用到当前页」就能直接开始改。",
    "去选排版",
    4,
  ],
  [
    "照片",
    "换成自己的照片",
    "点已有照片或相框中的一格，选内置照片或从本机替换。",
    "想另外放一张，打开「照片」再选图。点「导入照片」可一次选多张。",
    "拖动照片换位置。拖角自由调整，按住 Shift 拖角等比缩放。拖边点单独改宽或高。",
    "打开照片",
    1,
  ],
  [
    "文字",
    "把示例换成自己的话",
    "点击想改的位置，在纸上直接输入。点「完成」后，拖动文字框可以移位。",
    "在「文字」里加中英文、横排或竖排。转本后新文字会顺着眼前的方向。",
    "选中文字块后，可调字体、对齐、字距、行距、墨色和框的宽高。",
    "打开文字",
    2,
  ],
  [
    "相框",
    "让每一格都不一样",
    "点「相框」挑单张、双联或多格。相框会放进当前页。",
    "点某一格或格子编号，再选照片。换好后会自动切到下一格。",
    "点「换框」保留照片，点「取景」调整画面裁切位置。",
    "打开相框",
    7,
  ],
  [
    "胶带",
    "贴一小截胶带",
    "点「胶带」，按淡色、电影、花植等分类浏览。点图案即可贴到纸上。",
    "拖到照片边缘，拉左右把手调长度。拖圆柄自由旋转，轻点一次转 90°。",
    "点「•••」调低透明度，让纸面透出来。盖住字时，点「下移」。",
    "挑胶带",
    0,
  ],
  [
    "纱纸",
    "让照片透过纸面",
    "先放一张照片，再从「纱纸」里选透明纸。",
    "拉边缘把纸铺开，留出一部分底图。点「•••」拖动透明度滑杆比较层次。",
    "再放一张稍微错开的纸，最后把文字移到上面。",
    "挑纱纸",
    3,
  ],
  [
    "贴纸",
    "一枚邮票或一张票根",
    "点「贴纸」挑一枚喜欢的邮票、蜡封或票据。",
    "拖到照片边缘，转一点角度。点选后可以复制、缩放或删除。",
    "不用每处都放满，留一块空白给今天的文字。",
    "挑贴纸",
    5,
  ],
  [
    "图层",
    "找到被遮住的东西",
    "点「图层」，列表上方是靠前的元素。直接从列表点选被盖住的那一层。",
    "拖动左侧手柄调整图层，拖到第一行即可置顶。也可以点选中框旁的「置顶」，或按 Shift + ]。",
    "想比较效果，可以撤销后再重做。",
    "打开图层",
    6,
  ],
  [
    "翻页",
    "翻到新的一页",
    "点右页边或往左拖。到最后一页，会翻出空白页，点「写点什么」或「选个排版」。",
    "点「页览」按缩略图跳页，或插入一组新跨页。「加页」沿用本子的默认版式。",
    "点「转本 90°」侧向阅读，转本后从下边向上翻。点「＋ 日期」添加可移动的日期。",
    "打开页览",
    8,
  ],
  [
    "操作",
    "鼠标和键盘",
    "滚轮缩放，按住空格拖动画布。方向键微调，按住 Shift 加大步长。按 R 旋转，按 [ 或 ] 调层级。",
    "选中元素后用 ⌘ / Ctrl 加 C、X、V、D 复制、剪切、粘贴或再制一份。Delete 或退格删除，⌘ / Ctrl 加 Z 撤销，加 Shift 重做。",
    "编辑文字时回车换行，⌘ / Ctrl 加回车完成，Esc 取消。输入中的退格键只删除文字。",
    "回到手帐",
    9,
  ],
];
let inBook = false,
  lessonIndex = 0,
  demoAlt = false,
  demoTimer = 0,
  openTeaching = false;
const shelfSeen = "still.shelf.lesson2." + tipsKey,
  insideSeen = "still.inside.lesson2." + tipsKey;
function didSee(k) {
  try {
    return localStorage.getItem(k) === "yes";
  } catch {
    return false;
  }
}
function markSeen(k) {
  try {
    localStorage.setItem(k, "yes");
  } catch {}
}
function lessonDemo() {
  showCase.replaceChildren();
  let i = lessonIndex,
    alt = demoAlt;
  if (!inBook && i != 3) {
    let d = {
      kind: i == 0 ? (alt ? 3 : 1) : i == 2 ? 1 : 2,
      pic: alt ? 46 : 36,
      show: true,
      stickers: [],
    };
    if (i == 1)
      d.letter = {
        ...defaultLetter(d),
        x: alt ? 91 : 52,
        y: alt ? 44 : 80,
        vert: alt,
        back: alt,
        font: "MaShanZheng",
      };
    if (i == 2)
      d.stickers = [
        { type: 0, id: alt ? 1 : 2, w: 61, x: 16, y: 11, r: alt ? 7 : -6 },
        ...(alt ? [{ type: 1, id: 2, w: 28, x: 65, y: 52, r: 10 }] : []),
      ];
    showCase.append(
      makeCover({ name: "日常手帐", skin: alt ? 1 : 0, deco: d }),
    );
  } else {
    let a = newPage(1),
      p = a[1],
      w = a[3];
    if (!inBook || i == 0) a = generateSpread(alt ? 180 : 150);
    if (i == 1) p.v = alt ? 39 : 36;
    if (i == 2) {
      w.v = alt
        ? "今天的风很轻。\n\n沿着长长的海岸，走了很久。"
        : "写下今天的心情…";
      w.size = 30;
      w.font = alt ? "MaShanZheng" : "LongCang";
      p.v = 38;
    }
    if (i == 3)
      a = [
        {
          ...setDesign(alt ? 17 : 10),
          x: 94,
          y: 87,
          w: 772,
          h: 510,
          slots: [38, 42, 46],
        },
      ];
    if (i == 4) {
      a[2].v = alt ? 2 : 0;
      a[2].w = 260;
      a[2].h = 60;
      a[2].r = alt ? 7 : -9;
    }
    if (i == 5) a = alt ? generateSpread(180) : generateSpread(180).slice(0, 2);
    if (i == 6)
      a.push(obj("stamp", alt ? 4 : 2, 293, 408, 193, 204, alt ? 9 : -5));
    if (i == 7) {
      let t = obj("tape", 1, 483, 140, 434, 124, -4),
        u = wordsAt("一段小小的日常", 530, 148, 380, 150, 45, "MaShanZheng");
      a.splice(3, 1, ...(alt ? [t, u] : [u, t]));
    }
    if (i == 8) a = generateSpread(alt ? 60 : 120);
    let q = sheet(a);
    if (!inBook) q.style.setProperty("--page-bg", pageBackground(alt ? 2 : 4));
    showCase.append(q);
    let rotate = inBook && i == 8 && alt,
      sc = Math.min(
        (showCase.clientWidth - 34) / (rotate ? 700 : 960),
        (showCase.clientHeight - 67) / (rotate ? 960 : 700),
      );
    q.style.transform =
      "translateY(-12px) rotate(" +
      (rotate ? 90 : 0) +
      "deg) scale(" +
      sc +
      ")";
  }
  let visual = showCase.firstChild;
  if (!noMotion)
    visual.animate(
      [
        { opacity: 0.4, translate: "0 5px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 380 },
    );
  let b = document.createElement("button");
  b.id = "lessonView";
  inkButton(b, "rotate", "换一种看看");
  b.onclick = () => {
    clearInterval(demoTimer);
    demoAlt = !demoAlt;
    lessonDemo();
  };
  showCase.append(b);
}
function lessonPage(i) {
  clearInterval(demoTimer);
  lessonIndex = i;
  let list = inBook ? innerLesson : outerLesson,
    row = list[i];
  demoAlt = false;
  lessonTopName.textContent = inBook ? "内页教程" : "封面教程";
  lessonCount.textContent = i + 1 + " / " + list.length;
  lessonTabs.innerHTML = list
    .map(
      (x, j) =>
        '<button class="' +
        (i == j ? "current" : "") +
        '" onclick="lessonPage(' +
        j +
        ')">' +
        x[0] +
        "</button>",
    )
    .join("");
  lessonInfo.innerHTML =
    "<h2>" +
    row[1] +
    "</h2>" +
    row
      .slice(2, 5)
      .map((v, j) => "<p><i>0" + (j + 1) + "</i>" + v + "</p>")
      .join("");
  lessonGo.textContent = row[5];
  goBackLesson.disabled = i == 0;
  goNextLesson.disabled = i == list.length - 1;
  lesson.scrollTop = 0;
  const currentTab = lessonTabs.children[i];
  currentTab.setAttribute("aria-current", "step");
  lessonTabs.scrollLeft =
    currentTab.offsetLeft -
    lessonTabs.offsetLeft -
    (lessonTabs.clientWidth - currentTab.offsetWidth) / 2;
  lessonDemo();
  if (!noMotion)
    demoTimer = setInterval(() => {
      demoAlt = !demoAlt;
      lessonDemo();
    }, 3100);
}
function lessons(inside, i = 0) {
  if (turning || lesson.open || document.querySelector("dialog[open]")) return;
  inBook = inside;
  lesson.showModal();
  lessonPage(i);
  markSeen(inside ? insideSeen : shelfSeen);
}
lesson.onclose = () => clearInterval(demoTimer);
openGuide = function () {
  if (active) lessons(true);
};
lessonGo.onclick = () => {
  let m = library.find((a) => !category || a.cat == category) || library[0],
    i = lessonIndex;
  lesson.close();
  if (!inBook) {
    if (i == 3) return launchG("create");
    if (i == 4) return openVolume(m);
    bookForm(m);
    if (i == 1) {
      titleKit.open = true;
      letterUI();
    }
    if (i == 2) palette(0);
    return;
  }
  let id = innerLesson[i][6];
  if (id == 4) return launchG();
  if (id == 8) return folioView();
  if (id == 9) return;
  nav.children[id].click();
};
const shelfLessonsBase = shelfWithGuide;
drawShelf = shelfLessonsBase;
const volTutorial = openVolume,
  lessonReset = resetPage;
openVolume = function (m) {
  openTeaching = !didSee(insideSeen);
  volTutorial(m);
};
resetPage = function () {
  lessonReset();
  if (!openTeaching || !active) return;
  openTeaching = false;
  let m = active;
  setTimeout(() => {
    if (
      m === active &&
      sel < 0 &&
      !document.querySelector("dialog[open]") &&
      ready &&
      !turning &&
      !didSee(insideSeen)
    )
      lessons(true);
  }, 980);
};
const modHeading = document.createElement("div");
modHeading.className = "moduleHeading";
$("title").before(modHeading);
modHeading.append($("title"));
modHeading.insertAdjacentHTML(
  "beforeend",
  '<button id=moduleHelp type=button aria-label="查看当前工具用法">用法</button>',
);
moduleHelp.onclick = () =>
  lessons(
    true,
    Math.max(
      0,
      innerLesson.findIndex((a) => a[6] === mode),
    ),
  );
document.querySelector(".topline .walkLink")?.remove();
window.addEventListener("resize", () => {
  if (lesson.open) lessonDemo();
});
