inkButton(header.querySelector("strong button"), "back", "书架");
inkButton(header.querySelector("[title=撤销]"), "undo", "");
inkButton(header.querySelector("[title=重做]"), "redo", "");
inkButton(header.querySelector("[title=保存]"), "save", "保存");
inkButton(exportBook, "out", "导出");
bookMenu.title = "更多手帐操作";
inkButton(bookMenu, "more", "");
inkButton(fromLayout, "layout", "从排版新建");
inkButton(fromLayout.nextElementSibling, "add", "新建手帐");
inkButton(topLayouts, "layout", "选排版");
inkButton(viewTurn, "rotate", "转本 90°");
inkButton(goBackLesson, "back", "上一步");
inkButton(goNextLesson, "next", "下一步", true);
const proofButtons = proof.querySelectorAll(".proofHead button");
inkButton(proofButtons[0], "back", "返回图册");
inkButton(proofButtons[1], "back", "上一款");
inkButton(proofButtons[2], "next", "下一款", true);
inkButton(proofButtons[3], "rotate", "转 90°");
for (const button of document.querySelectorAll(
  ".lessonTop button,#folio h2 button,#edition .exit",
)) {
  button.title = "关闭";
  inkButton(button, "closer", "");
}
