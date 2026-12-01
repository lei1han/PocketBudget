function createSession() {
  return {
    autoFocused: false,
    editingNote: false,
    settled: false
  };
}

function onOpenAttempt(session) {
  if (!session || session.settled || session.editingNote) return "ignore";
  session.autoFocused = true;
  return "focus-amount";
}

function onNoteEditing(session) {
  if (session) session.editingNote = true;
  return "ignore";
}

function onNoteSettled(session) {
  if (session) {
    session.editingNote = false;
    session.settled = true;
  }
  return "dismiss";
}

module.exports = {
  createSession,
  onOpenAttempt,
  onNoteEditing,
  onNoteSettled
};
