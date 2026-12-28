desk.insertAdjacentHTML(
  "beforeend",
  '<button id="topLayouts" onclick="launchG()">▦　选排版</button>',
);
const openSettings = bookForm;
const customize = document.createElement("button");
customize.type = "button";
customize.id = "customize";
customize.onclick = () => {
  editor.classList.remove("quickStart");
  customize.hidden = true;
  editor.scrollTop = 0;
};
catIn.after(customize);
bookForm = function (m = null) {
  editor.classList.toggle("quickStart", !m);
  customize.hidden = !!m;
  customize.textContent = "自选封面与内页";
  openSettings(m);
  formactions.lastElementChild.textContent = m ? "保存手帐" : "开始记录";
  if (!m) nameIn.focus({ preventScroll: true });
};
