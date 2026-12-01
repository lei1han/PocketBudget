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

const t0 = 10000;
const pickedLate = formKeyboard.createSession();
formKeyboard.onNoteSettled(pickedLate, t0, true);
const armed = formKeyboard.planDelayedBlurs(pickedLate, 3, true);
assert(formKeyboard.shouldRunDelayedBlur(armed[1], pickedLate, 3) === true, "未再聚焦时应执行延迟收起");
assert(formKeyboard.shouldRunDelayedBlur(armed[1], pickedLate, 4) === false, "新开一笔后旧定时器不应收起键盘");
const other = formKeyboard.createSession();
other.settled = true;
other.focusEpoch = pickedLate.focusEpoch;
assert(formKeyboard.shouldRunDelayedBlur(armed[1], other, 3) === false, "另一张表单的定时器不能收起当前键盘");

formKeyboard.onNoteEditing(pickedLate);
assert(formKeyboard.shouldRunDelayedBlur(armed[1], pickedLate, 3) === false, "点进备注后不要再收起键盘");

const amountRestore = formKeyboard.createSession();
formKeyboard.onNoteSettled(amountRestore, t0, true);
const amountArmed = formKeyboard.planDelayedBlurs(amountRestore, 1, true);
formKeyboard.onAmountEditing(amountRestore, t0 + 100);
assert(amountRestore.focusEpoch === 0, "菜单关闭后短时间内的金额聚焦视为系统恢复");
assert(formKeyboard.shouldRunDelayedBlur(amountArmed[1], amountRestore, 1) === true, "系统恢复的金额键盘仍应被收起");
formKeyboard.onAmountEditing(amountRestore, t0 + 400);
assert(amountRestore.focusEpoch === 1, "恢复窗口之后点金额算用户操作");
assert(formKeyboard.shouldRunDelayedBlur(amountArmed[1], amountRestore, 1) === false, "用户再次点金额后不要收起键盘");

console.log("form-keyboard tests passed");
