const Module = require("module");
const path = require("path");
const root = path.join(__dirname);

const orig = Module.prototype.require;
Module.prototype.require = function(id) {
  if (id.startsWith("scripts/")) {
    return orig.call(this, path.join(root, id + ".js"));
  }
  return orig.apply(this, arguments);
};

const formKeyboard = require("scripts/form-keyboard");

function assert(cond, msg) {
  if (!cond) throw new Error(msg || "assert failed");
}

const opened = formKeyboard.createSession();
assert(formKeyboard.onOpenAttempt(opened) === "focus-amount", "打开记一笔应聚焦金额并弹出键盘");
assert(opened.autoFocused === true, "打开后记为已自动聚焦");
assert(formKeyboard.onOpenAttempt(opened) === "focus-amount", "金额输入期间单元格重建仍保持键盘");

const typing = formKeyboard.createSession();
formKeyboard.onOpenAttempt(typing);
assert(formKeyboard.onNoteEditing(typing) === "ignore", "开始输入备注时不主动改焦点");
assert(typing.editingNote === true, "记下正在输入备注");
assert(formKeyboard.onOpenAttempt(typing) === "ignore", "输入备注时不要再弹出金额键盘");

const typed = formKeyboard.createSession();
formKeyboard.onOpenAttempt(typed);
formKeyboard.onNoteEditing(typed);
assert(formKeyboard.onNoteSettled(typed) === "dismiss", "备注输入结束后应收起键盘");
assert(typed.settled === true, "输入备注后记为已完成");
assert(typed.editingNote === false, "输入结束后不再处于编辑");
assert(formKeyboard.onOpenAttempt(typed) === "ignore", "输入备注后不要再弹出键盘");

const picked = formKeyboard.createSession();
formKeyboard.onOpenAttempt(picked);
assert(formKeyboard.onNoteSettled(picked) === "dismiss", "选择常用备注后应收起键盘");
assert(formKeyboard.onOpenAttempt(picked) === "ignore", "选择备注后不要再弹出键盘");

const settledFirst = formKeyboard.createSession();
formKeyboard.onNoteSettled(settledFirst);
assert(formKeyboard.onOpenAttempt(settledFirst) === "ignore", "备注已完成后不能再自动聚焦");

console.log("form-keyboard tests passed");
