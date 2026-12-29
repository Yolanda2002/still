// Export a read-only snapshot. No storage, editor code or other volumes go into the file.
header
  .querySelector("span")
  .insertAdjacentHTML(
    "beforeend",
    '<button id="exportBook">导出</button><button id="bookMenu" aria-label="更多手帐操作">•••</button>',
  );
document.body.insertAdjacentHTML(
  "beforeend",
  `<dialog id="actions"><button>本子设置</button><button>添加日期</button><button>重做</button><button>取消</button></dialog>
<dialog id="edition" aria-labelledby="editionTitle"><button class="exit">关闭</button><h2 id="editionTitle">导出这本手帐</h2>
<p id="progressNote" role="status"></p>
<button id="retryExport" hidden>重新导出</button><div id="editionChoices" hidden>
<a id="readFile" target="_blank" rel="noopener">翻阅预览 · 打印 / PDF</a>
<a id="takeFile">下载翻页手帐</a> <button id="sendFile" hidden>分享给朋友</button>
<p>下载的 HTML 可在电脑浏览器翻阅。发到手机，可在预览中点「打印 / PDF」另存为 PDF。</p>
<small>导出整本内容，仅供阅读。可编辑的原稿保留在当前浏览器。</small></div></dialog>`,
);
bookMenu.onclick = () => {
  actions.children[2].disabled = !redoLog.length;
  actions.showModal();
};
Array.from(actions.children).forEach(
  (b, i) =>
    (b.onclick = () => {
      actions.close();
      [() => bookForm(active), dateSticker, () => backStep(false)][i]?.();
    }),
);
edition.querySelector(".exit").onclick = () => edition.close();
let editionURL,
  editionRun = 0;
edition.onclose = () => {
  editionRun++;
  sendFile.onclick = null;
  if (editionURL) setTimeout(URL.revokeObjectURL.bind(URL, editionURL), 60000);
  editionURL = null;
};
function readEdition(fitWriting) {
  const all = Array.from(document.querySelectorAll(".folioPage")),
    stage = document.getElementById("stage"),
    counter = document.getElementById("counter");
  let idx = 0,
    busy = false,
    start = null;
  const fit = () =>
    (stage.style.transform =
      "translate(-50%,-50%) scale(" +
      Math.min((innerWidth - 22) / 960, (innerHeight - 102) / 700) +
      ")");
  window.onresize = fit;
  fit();
  function fitVisible() {
    for (const text of all[idx].querySelectorAll("[data-fit-size]"))
      fitWriting(text, Number(text.dataset.fitSize));
  }
  document.fonts?.addEventListener("loadingdone", fitVisible);
  function update() {
    counter.textContent = idx ? idx + " / " + (all.length - 1) : "封面";
    document.getElementById("back").disabled = !idx;
    document.getElementById("forward").disabled = idx === all.length - 1;
  }
  function turn(dir) {
    if (busy || !all[idx + dir]) return;
    const old = all[idx],
      next = all[(idx += dir)];
    next.hidden = false;
    fitVisible();
    update();
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || !old.animate) {
      old.hidden = true;
      return;
    }
    busy = true;
    const leaf = old.cloneNode(true);
    leaf.style.zIndex = 4;
    leaf.style.clipPath = dir > 0 ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)";
    stage.append(leaf);
    const duration = 560;
    old
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 280,
        fill: "forwards",
      })
      .finished.then(() => (old.hidden = true));
    next.animate([{ opacity: 0 }, { opacity: 1 }], { duration });
    leaf
      .animate(
        [
          { transform: "rotateY(0)" },
          { transform: "rotateY(" + -dir * 155 + "deg)", opacity: 0 },
        ],
        { duration, easing: "ease-in-out" },
      )
      .finished.then(() => {
        leaf.remove();
        old.getAnimations().forEach((a) => a.cancel());
        busy = false;
      });
  }
  update();
  document.getElementById("back").onclick = () => turn(-1);
  document.getElementById("forward").onclick = () => turn(1);
  document.getElementById("printBook").onclick = () => window.print();
  window.onkeydown = (e) => {
    if (e.key === "ArrowRight") turn(1);
    if (e.key === "ArrowLeft") turn(-1);
  };
  stage.onpointerdown = (e) => {
    start = e.clientX;
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointercancel = () => (start = null);
  stage.onpointerup = (e) => {
    if (start === null) return;
    const dx = e.clientX - start;
    start = null;
    turn(
      Math.abs(dx) > 25
        ? dx < 0
          ? 1
          : -1
        : !idx || e.clientX > innerWidth / 2
          ? 1
          : -1,
    );
  };
}
async function makeEdition() {
  pages[page] = items;
  const container = document.createElement("div");
  container.id = "stage";
  const cover = document.createElement("div");
  cover.className = "folioPage jacket";
  cover.append(makeCover(active));
  container.append(cover);
  const fonts = new Set([
    "LongCang",
    "Allura",
    coverDefaults(active).letter?.font,
  ]);
  const spreads = pages.map(arr => arr.slice());
  for (const arr of spreads) {
    const el = sheet(arr);
    el.classList.add("folioPage");
    el.hidden = true;
    container.append(el);
    arr.forEach((a) => {
      if (a.font) fonts.add(a.font);
    });
  }
  const titleNode = document.createElement("title");
  titleNode.textContent = active.name;
  let markup;
  const media = [...container.querySelectorAll("[style]")].filter(
    (el) => el.style.backgroundImage,
  );
  const backgrounds = media.map((el) => el.style.backgroundImage).join(" ");
  const style = Array.from(document.querySelectorAll("style")).find((s) =>
    s.textContent.includes(".mount"),
  );
  const root = document.documentElement.style;
  let css =
    style.textContent +
    "\n:root{--grain:" +
    shelfEl.style.getPropertyValue("--grain") +
    ";--texture:" +
    root.getPropertyValue("--texture") +
    ";--page-bg:" +
    pageBackground(active.paper || 0) +
    "}";
  const images = new Set(
    [...backgrounds.matchAll(/(?:blob:[^"'()\s]+|assets\/[\w./-]+\.webp)/g)]
      .map((m) => m[0])
      .filter((v) =>
        v.startsWith("blob:")
          ? Object.values(pics).includes(v)
          : /^(assets\/(photos|stickers|tapes)\/\d+\.[0-9a-f]+\.webp)$/.test(v),
      ),
  );
  async function embed(url) {
    const res = await fetch(url, {
      signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
    });
    if (!res.ok) throw Error("无法读取素材");
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  let fallback = false;
  const assets = [...images];
  const loaded = new Map();
  async function loadImage(url) {
    let data;
    try {
      data = await embed(url);
    } catch (error) {
      data = previewAssets[url];
      if (!data) throw error;
      fallback = true;
    }
    loaded.set(url, data);
  }
  for (let j = 0; j < assets.length; j += 3)
    await Promise.all(assets.slice(j, j + 3).map(loadImage));
  for (const [url, data] of loaded) {
    for (const node of media) {
      if (node.style.backgroundImage.includes(url))
        node.style.backgroundImage = node.style.backgroundImage.replaceAll(
          url,
          data,
        );
    }
  }
  for (const m of css.matchAll(
    /@font-face\s*\{[^}]*url\((assets\/fonts\/(\w+)\.[\w.]+)\)[^}]*\}/g,
  )) {
    if (!fonts.has(m[2])) {
      css = css.replace(m[0], "");
      continue;
    }
    try {
      css = css.replace(m[1], await embed(m[1]));
    } catch {
      css = css.replace(m[0], "");
      fallback = true;
    }
  }
  // Measure the actual spreads, including those that have not been opened yet.
  const overflow = [];
  container.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;inset:0";
  document.body.append(container);
  try {
    const sheets = Array.from(container.querySelectorAll(".folioPage.sheet"));
    sheets.forEach(el => el.hidden = false);
    void container.offsetHeight;
    await document.fonts.ready;
    sheets.forEach((el, i) => {
      spreads[i].forEach((a, j) => {
        if (!textItem(a)) return;
        const text = el.children[j].firstChild;
        if (a.fitNote) text.dataset.fitSize = point(a);
        if (!fitWriting(text, a.fitNote && point(a)) && !overflow.includes(i + 1))
          overflow.push(i + 1);
      });
      el.hidden = true;
    });
  } finally {
    container.remove();
    container.removeAttribute("style");
  }
  markup = container.outerHTML;
  const html =
    '<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; font-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'">' +
    titleNode.outerHTML +
    "<style>" +
    css +
    `
 body{background:#eeeae6;overflow:hidden}
 #stage{position:fixed;top:46%;left:50%;width:960px;height:700px;perspective:1700px;touch-action:pan-y;cursor:pointer}
 .folioPage{position:absolute;inset:0;width:960px;height:700px;pointer-events:none}
 .jacket:not([hidden]){display:grid;place-items:center}
 .jacket .cover{width:410px}
 .sheet{box-shadow:0 5px 0 #e5dace,0 8px 0 #bea992,0 23px 48px #37221129}
 #readingTools{position:fixed;display:flex;align-items:center;justify-content:center;gap:8px;bottom:calc(12px + env(safe-area-inset-bottom));width:100%;font:13px system-ui}
 #readingTools button{font:inherit;padding:12px 9px;background:#fffaf4}
 #readingTools{font:400 16px/1.3 var(--book-type);gap:6px}
 #readingTools button{white-space:nowrap;border-radius:6px}
 @media(max-width:360px){#readingTools{font-size:14px;gap:4px}#readingTools button{padding-inline:7px}}
 @page{size:960px 700px;margin:0}
 @media print{html,body{height:auto;overflow:visible;print-color-adjust:exact;-webkit-print-color-adjust:exact;background:white}
 #readingTools{display:none}#stage{position:static;transform:none!important;width:100%;height:auto;perspective:none}
 #stage .folioPage{position:relative;display:block!important;break-after:page;box-shadow:none;break-inside:avoid}
 #stage .jacket{display:grid!important}
 #stage .folioPage:last-child{break-after:auto}}
 </style><body>` +
    markup +
    '<div id="readingTools"><button id="back">上一页</button><span id="counter"></span><button id="forward">下一页</button><button id="printBook">打印 / PDF</button></div><script>(' +
    readEdition.toString() +
    ")(" + fitWriting.toString() + ")<\/script></body></html>";
  return {
    file: new File(
      [html],
      active.name.replace(/[/\\:*?"<>|]/g, "_") + ".html",
      { type: "text/html" },
    ),
    fallback, overflow, count: spreads.length,
  };
}
exportBook.onclick = () => {
  if (!edition.open) prepareEdition();
};
retryExport.onclick = prepareEdition;
async function prepareEdition() {
  if (!ready || turning) return;
  retryExport.hidden = true;
  progressNote.classList.remove("error");
  const run = ++editionRun;
  editionChoices.hidden = true;
  progressNote.textContent = "正在整理封面、照片和字体…";
  if (!edition.open) edition.showModal();
  try {
    const { file, fallback, overflow, count } = await makeEdition();
    if (run !== editionRun) return;
    editionURL = URL.createObjectURL(file);
    readFile.href = takeFile.href = editionURL;
    takeFile.download = file.name;
    sendFile.hidden = !navigator.canShare?.({ files: [file] });
    sendFile.onclick = async () => {
      try {
        await navigator.share({ files: [file] });
      } catch (e) {
        if (e.name !== "AbortError")
          progressNote.textContent = "当前浏览器无法分享，请下载文件。";
      }
    };
    progressNote.textContent =
      "封面和 " +
      count +
      " 组跨页已就绪。" +
      (overflow.length ? "第 " + overflow.join("、") + " 组跨页有文字没放下，可返回放大文字框或减小字号。" : "") +
      (fallback ? "部分高清素材或字体未加载，已使用预览图或备用字体。" : "");
    progressNote.classList.toggle("error", !!overflow.length);
    editionChoices.hidden = false;
  } catch (e) {
    if (run !== editionRun) return;
    retryExport.hidden = false;
    progressNote.classList.add("error");
    progressNote.textContent =
      "部分素材暂时无法读取。请检查网络后重新导出，原稿不会被修改。";
    console.error(e);
  }
}
