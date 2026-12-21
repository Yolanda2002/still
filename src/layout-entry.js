document
  .querySelector(".shead .darkbtn")
  .insertAdjacentHTML(
    "beforebegin",
    '<button id="fromLayout" onclick="launchG(\'create\')">▦　从排版新建</button>',
  );
desk.insertAdjacentHTML(
  "beforeend",
  '<button id="topLayouts" onclick="launchG()">▦　选排版</button>',
);
const chooseOld = chooseSpread.onclick,
  proofOld = openProof,
  groupOld = showGroup;
showGroup = function (...args) {
  groupOld(...args);
  if (routeG == "create")
    guide.textContent = "先挑喜欢的版式，再为新手帐起名、选封面。";
};
openProof = function (...args) {
  proofOld(...args);
  if (routeG == "create") chooseSpread.textContent = "用此排版新建";
};
chooseSpread.onclick = () => {
  if (routeG != "create") return chooseOld();
  proof.close();
  gallery.close();
  bookForm();
  planId = chosenProof + 6;
  previewBook();
  updateMore();
  nameIn.focus();
};
guideButtons[0].querySelector("span").textContent =
  "书架顶部点「从排版新建」，先挑版式再选封面。已有手帐可以点上方「选排版」添加新跨页。";
