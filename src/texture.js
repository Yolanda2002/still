document.documentElement.style.setProperty(
  "--texture",
  shelfEl.style.getPropertyValue("--grain") ||
    "linear-gradient(transparent,transparent)",
);
const origSpread = generateSpread,
  origFace360 = face;
face = function (a) {
  let f = origFace360(a);
  if (a.finish) f.classList.add(a.finish);
  return f;
};
const sets = [
  "整页转向",
  "双向阅读",
  "偏心分区",
  "跨脊摄影",
  "单图长信",
  "叠纱透页",
  "底片索引",
  "自由构图",
];
const names360 = [
  "纵幅海报 暗房双联 顶光长信 相片日历 静物小册 山海长卷",
  "对坐 两封信 横图侧记 侧写 背面题字 转角小景",
  "三七分界 倒置边栏 斜切信笺 窄幅手记 一大两小 半幅留光",
  "地平线 宽幅留白 方形取景 日落下沿 双行横渡 一张大图",
  "一枚邮票 题签 窗边慢信 短句和长诗 左下角 读完以后",
  "晨雾 双层纱窗 折叠信纸 透光薄页 浮动纸片 白昼投影",
  "接触印样 纵列 三连拍 相册页 四个瞬间 电影散场",
  "对角线 阶梯 开放边界 交错拼图 天空之下 靠边停泊",
].map((t) => t.split(" "));
const variants = ["原幅", "反向构图", "左侧留白", "上方留白", "轻装"];
for (let f = 0; f < 8; f++)
  for (let v = 0; v < 5; v++)
    for (let i = 0; i < 6; i++)
      galleryNames.push(names360[f][i] + " · " + variants[v]);
const letters = [
  "走到海边的时候，风已经小了。\n我把鞋提在手里，沿着潮水留下的细线，慢慢往回走。\n\n有些日子不需要记住日期，只要记住当时的光。",
  "今天没有出门。窗帘在风里慢慢鼓起来，又落下。\n\n我坐在原来的位置，读了几页书，等光从桌子的这一头移到另一头。",
  "山里起雾的时候，远处的树一点一点淡下去。\n\n在路边坐了一会儿，听见水声，还有脚下松针的轻响。",
  "剪短了花枝，把玻璃瓶往窗边移了一点。\n花和影子之间，多出了一小片明亮的空白。\n\n今天想把这片空白也留下来。",
  "没有照着地图走。拐过两条街，遇到一家快打烊的小店。\n\n后来我记住的，是门上那只轻轻响动的风铃。",
];
const enLines = [
  "The sea was quiet today. I walked along the edge of the water until the tide erased our footprints.",
  "A little light came through the linen. I left the window open and turned another page.",
  "Beyond the trees, a line of blue. We stopped for a while and listened to the river.",
  "A small glass vase, a few wildflowers, and the space between them.",
  "There was a little street I had never seen before. I followed the sound of a bell.",
];
generateSpread = function (id) {
  if (id < 60) return origSpread(id);
  let n = id - 60,
    F = Math.floor(n / 30),
    V = Math.floor((n % 30) / 6),
    C = n % 6,
    K = (C + V * 2 + [0, 1, 2, 0, 3, 0, 4, 2][F]) % 5,
    A = [],
    photos = groupsPic[K],
    ix = 0;
  let clockwise = F === 0;
  function addBox(a, rx, ry, rw, rh, side = false) {
    let x = rx,
      y = ry,
      w = rw,
      h = rh;
    if (clockwise) {
      x = ry;
      y = 700 - rx - rw;
      w = rh;
      h = rw;
      side = true;
    }
    if (V == 1) {
      if (clockwise) y = 700 - y - h;
      else x = 960 - x - w;
    }
    let ax = [1, 0.97, 0.825, 0.96, 0.82][V],
      ay = [1, 0.97, 0.96, 0.825, 0.82][V];
    x = x * ax + [0, 14, 146, 18, 70][V];
    y = y * ay + [0, 10, 10, 104, 39][V];
    w *= ax;
    h *= ay;
    a.w = side ? h : w;
    a.h = side ? w : h;
    a.x = x + (w - a.w) / 2;
    a.y = y + (h - a.h) / 2;
    a.r = (a.r || 0) - (side ? 90 : 0);
    if (a.size) a.size *= Math.min(ax, ay);
    A.push(a);
    return a;
  }
  function P(x, y, w, h, side = false, d = 9, r = 0) {
    let q = ix++;
    let slots = Array.from({ length: 9 }, (_, j) => photos[(q + j) % 4]);
    return addBox(
      { ...obj("photo", slots[0], 0, 0, 0, 0, r), slots, design: d },
      x,
      y,
      w,
      h,
      side,
    );
  }
  function G(x, y, w, h, type = "veil", r = 0, o = 0.88) {
    return addBox(
      { ...obj("paper", 0, 0, 0, 0, 0, r, o), finish: type },
      x,
      y,
      w,
      h,
    );
  }
  function T(x, y, w, r = -4, side = false) {
    return addBox(
      obj("tape", banners[K], 0, 0, 0, 0, r, 0.85),
      x,
      y,
      side ? 32 : w,
      side ? w : 32,
      side,
    );
  }
  function W(x, y, w, h, side = false, kind = 0) {
    let wide = side ? h : w,
      tall = side ? w : h,
      script = kind == 1,
      caption = kind == 2,
      english = kind == 3;
    let sz = script
      ? Math.min(46, wide * 0.122, tall * 0.54)
      : caption
        ? 13
        : english
          ? 26
          : 21;
    let value = script
      ? titlesEN[K]
      : caption
        ? "Nº 0" +
          (K + 1) +
          "    /    " +
          ["SHORE", "ROOM", "HILLS", "FLORA", "WALK"][K]
        : english
          ? enLines[K]
          : letters[K];
    if (!script && !caption && tall < 190)
      value = english ? value.split(".")[0] + "." : notes[K];
    let font = script
      ? ["Allura", "Parisienne", "GreatVibes", "Italianno", "Allura"][V]
      : caption
        ? "Baskerville"
        : english
          ? "Snell Roundhand"
          : ["LongCang", "MaShanZheng", "Kaiti SC", "ZhiMangXing", "LongCang"][
              V
            ];
    return addBox(
      {
        ...wordsAt(value, 0, 0, 0, 0, sz, font),
        leading: caption ? 1.35 : script ? 1.42 : 1.6,
        space: caption ? 1.4 : 0,
        ink: V == 2 ? "#384959" : "#403b34",
        fitNote: true,
      },
      x,
      y,
      w,
      h,
      side,
    );
  }
  function H(x, y, w = 370, h = 78) {
    W(x, y, w, h, false, 1);
  }
  function R(x, y, w, h, kind = 0) {
    W(x, y, w, h, true, kind);
  }
  function N(x, y, w, h) {
    W(x, y, w, h, false, 3);
  }
  function S(x, y, w = 190) {
    W(x, y, w, 28, false, 2);
  }
  let designs = [
    [
      () => {
        P(54, 47, 592, 494);
        H(62, 568, 575);
        W(68, 675, 548, 214);
      },
      () => {
        P(48, 88, 290, 334);
        P(353, 88, 290, 334);
        S(50, 458);
        N(100, 539, 487, 277);
      },
      () => {
        H(98, 67, 510);
        W(99, 193, 494, 308);
        P(88, 568, 518, 308);
        T(249, 543, 151);
      },
      () => {
        P(64, 70, 563, 225, false, 15);
        W(74, 343, 545, 265);
        P(355, 659, 261, 216);
        S(71, 794);
      },
      () => {
        P(124, 95, 451, 521, false, 0);
        T(259, 77, 153);
        N(100, 665, 507, 209);
      },
      () => {
        P(45, 56, 610, 799);
        G(84, 588, 516, 216, "tracing");
        H(119, 615, 434);
        W(122, 715, 420, 76);
      },
    ],
    [
      () => {
        P(55, 62, 360, 295);
        W(62, 394, 348, 250);
        P(524, 76, 199, 542, true);
        R(750, 81, 143, 526, 3);
      },
      () => {
        H(70, 60);
        N(67, 177, 330, 350);
        R(515, 107, 293, 489);
        P(830, 118, 84, 408, true, 15);
      },
      () => {
        P(55, 85, 376, 405);
        S(61, 525);
        R(522, 69, 65, 480, 1);
        R(625, 75, 242, 530);
        T(868, 355, 193, 2, true);
      },
      () => {
        W(76, 85, 303, 252);
        P(75, 379, 321, 237);
        P(544, 102, 286, 292, true, 0);
        R(562, 432, 246, 193);
      },
      () => {
        P(68, 86, 336, 440, false, 0);
        T(137, 70, 172);
        R(526, 65, 280, 555, 3);
        R(833, 130, 57, 360, 1);
      },
      () => {
        P(66, 79, 314, 139, false, 15);
        N(65, 246, 316, 338);
        G(530, 64, 327, 548);
        P(561, 104, 130, 459, true, 15);
        R(713, 119, 115, 423);
      },
    ],
    [
      () => {
        P(45, 62, 605, 389);
        N(55, 473, 563, 176);
        R(694, 68, 205, 544);
      },
      () => {
        R(47, 111, 156, 484, 3);
        P(239, 78, 651, 337);
        H(255, 437, 472);
        W(258, 535, 592, 106);
      },
      () => {
        P(72, 85, 517, 526);
        G(470, 124, 370, 439, "tracing", 3);
        R(537, 164, 255, 359);
        S(91, 631);
      },
      () => {
        H(59, 54, 555);
        W(66, 172, 518, 218);
        P(66, 440, 531, 162, false, 15);
        P(645, 67, 161, 536, true);
        R(827, 112, 70, 406, 1);
      },
      () => {
        P(51, 60, 511, 521);
        P(601, 57, 290, 174, true);
        R(616, 256, 251, 337);
        S(57, 605);
      },
      () => {
        R(58, 80, 215, 512);
        P(318, 55, 575, 505);
        T(360, 44, 176);
        S(674, 600);
      },
    ],
    [
      () => {
        P(34, 134, 892, 322);
        H(62, 481, 392);
        W(495, 494, 393, 139);
        S(66, 78);
      },
      () => {
        P(114, 208, 730, 281);
        H(90, 75, 525);
        N(372, 512, 476, 152);
      },
      () => {
        P(246, 68, 470, 523);
        R(124, 122, 68, 397, 1);
        R(754, 107, 139, 472, 3);
      },
      () => {
        W(62, 64, 376, 229);
        H(547, 109, 337);
        P(24, 337, 912, 309);
      },
      () => {
        P(76, 58, 804, 209);
        P(76, 282, 804, 210);
        N(220, 512, 595, 153);
      },
      () => {
        P(29, 37, 902, 622);
        G(531, 377, 337, 227, "tracing");
        H(558, 401, 266);
        W(558, 493, 278, 95);
      },
    ],
    [
      () => {
        P(119, 128, 137, 163, false, 4);
        H(96, 348, 345);
        W(517, 106, 334, 482);
      },
      () => {
        H(118, 94, 613, 103);
        N(129, 230, 465, 343);
        P(651, 302, 189, 222, false, 0);
      },
      () => {
        P(62, 74, 262, 352);
        T(86, 57, 127);
        N(376, 120, 468, 328);
        S(383, 496);
      },
      () => {
        P(360, 70, 222, 177);
        H(296, 271, 468);
        W(197, 381, 568, 243);
      },
      () => {
        P(75, 451, 195, 168);
        N(100, 81, 295, 313);
        W(529, 129, 337, 433);
      },
      () => {
        H(81, 75, 365);
        W(88, 194, 302, 410);
        P(588, 143, 221, 289);
        S(590, 474);
      },
    ],
    [
      () => {
        P(73, 74, 599, 480);
        G(334, 47, 449, 567, "veil", -3);
        G(467, 107, 392, 497, "tracing", 2);
        W(529, 192, 278, 346);
        T(495, 91, 161);
      },
      () => {
        P(166, 74, 432, 540);
        G(277, 121, 413, 524, "screen", -2);
        G(391, 92, 361, 497, "veil", 3);
        R(580, 117, 206, 418, 3);
        S(63, 82);
      },
      () => {
        P(64, 97, 326, 418);
        P(503, 173, 325, 375);
        G(187, 66, 585, 519, "tracing", -2);
        G(228, 114, 564, 465, "screen", 2, 0.64);
        N(297, 173, 362, 368);
      },
      () => {
        P(66, 56, 816, 354);
        G(48, 254, 852, 323, "veil");
        G(132, 337, 676, 258, "tracing");
        H(158, 352, 540);
        W(164, 455, 579, 104);
      },
      () => {
        P(99, 129, 504, 409);
        G(308, 76, 294, 492, "screen", 3);
        G(518, 134, 305, 445, "tracing", -4);
        P(557, 161, 203, 137);
        W(553, 328, 237, 204);
        T(550, 116, 111, 6);
      },
      () => {
        P(273, 61, 513, 511);
        G(103, 104, 420, 510, "veil", -2);
        G(64, 158, 372, 410, "tracing", 2);
        N(99, 195, 299, 336);
        R(826, 93, 59, 432, 1);
      },
    ],
    [
      () => {
        P(57, 65, 570, 352, false, 20);
        R(716, 86, 150, 495);
        H(65, 475, 521);
      },
      () => {
        P(71, 49, 202, 598, false, 16);
        H(339, 91, 452);
        N(352, 228, 442, 325);
      },
      () => {
        P(47, 226, 860, 248, false, 15);
        S(62, 172);
        W(325, 506, 491, 125);
      },
      () => {
        P(83, 74, 357, 473, false, 17);
        P(490, 133, 361, 212);
        W(503, 395, 337, 223);
      },
      () => {
        for (let i = 0; i < 4; i++) P(64 + i * 211, 76, 193, 161);
        N(98, 298, 321, 255);
        W(546, 322, 318, 288);
      },
      () => {
        P(53, 393, 851, 213, false, 22);
        H(72, 62, 476);
        N(391, 157, 487, 179);
      },
    ],
    [
      () => {
        P(51, 49, 352, 332);
        P(531, 316, 365, 316);
        H(504, 85, 351);
        N(81, 416, 336, 214);
      },
      () => {
        for (let i = 0; i < 3; i++) P(58 + i * 283, 67 + i * 137, 272, 242);
        W(68, 386, 256, 264);
        S(615, 95);
      },
      () => {
        P(0, 87, 570, 432);
        R(612, 100, 265, 488);
        S(61, 550);
      },
      () => {
        P(68, 52, 426, 319);
        P(404, 280, 430, 307, false, 0, -3);
        T(518, 273, 159);
        W(66, 414, 293, 212);
        S(592, 114);
      },
      () => {
        P(86, 61, 776, 164);
        H(300, 255, 458);
        N(123, 365, 303, 271);
        W(541, 352, 282, 280);
      },
      () => {
        P(583, 44, 377, 608);
        P(62, 66, 291, 179);
        W(82, 312, 382, 300);
        T(522, 139, 141);
      },
    ],
  ];
  designs[F][C]();
  if (V == 2 && F != 4) {
    let tag = W(22, 165, 46, 358, true, 2);
    Object.assign(tag, { x: -98, y: 329, w: 350, h: 42, r: -90 });
    tag.ink = "#63777d";
    tag.space = 3;
    tag.size = 14;
  }
  if (V == 3 && !clockwise) {
    let tag = addBox(obj("tape", 6, 0, 0, 0, 0, -2, 0.65), 22, 33, 182, 36);
    Object.assign(tag, { x: 52, y: 29, w: 186, h: 38, r: -2 });
  }
  if (V == 4) {
    let caption = wordsAt(
      "FIELD NOTES     /     " +
        String(C + 1).padStart(2, "0") +
        "                         " +
        titlesEN[K].toUpperCase(),
      78,
      637,
      800,
      35,
      13,
      "Baskerville",
    );
    caption.space = 3;
    caption.r = 0;
    if (clockwise) {
      caption.w = 550;
      caption.x = 600;
      caption.y = 333;
      caption.r = -90;
    }
    A.push(caption);
  }
  return A;
};
