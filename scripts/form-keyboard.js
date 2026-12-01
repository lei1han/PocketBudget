const QUICK_BLUR_MS = 50;
const RESTORE_BLUR_MS = 350;

function createSession() {
  return {
    autoFocused: false,
    editingNote: false,
    settled: false,
    focusEpoch: 0,
    restoreUntil: 0
  };
}

function onOpenAttempt(session) {
  if (!session || session.settled || session.editingNote) return "ignore";
  session.autoFocused = true;
  return "focus-amount";
}

function onNoteEditing(session) {
  if (!session) return "ignore";
  session.editingNote = true;
  session.focusEpoch += 1;
  return "ignore";
}

function onAmountEditing(session, now) {
  if (!session) return "ignore";
  const t = now == null ? 0 : now;
  if (session.restoreUntil && t < session.restoreUntil) return "ignore";
  session.focusEpoch += 1;
  return "ignore";
}

function onNoteSettled(session, now, restore) {
  if (session) {
    session.editingNote = false;
    session.settled = true;
    const t = now == null ? 0 : now;
    const until = t + (restore ? RESTORE_BLUR_MS : QUICK_BLUR_MS);
    if (until > session.restoreUntil) session.restoreUntil = until;
  }
  return "dismiss";
}

function planDelayedBlurs(session, generation, restore) {
  const delays = restore ? [QUICK_BLUR_MS, RESTORE_BLUR_MS] : [QUICK_BLUR_MS];
  const epoch = session ? session.focusEpoch : 0;
  return delays.map(function(delayMs) {
    return {
      session: session,
      generation: generation,
      epoch: epoch,
      delayMs: delayMs
    };
  });
}

function shouldRunDelayedBlur(scheduled, liveSession, generation) {
  if (!scheduled || !liveSession || !scheduled.session) return false;
  if (scheduled.session !== liveSession) return false;
  if (scheduled.generation !== generation) return false;
  if (!liveSession.settled) return false;
  if (scheduled.epoch !== liveSession.focusEpoch) return false;
  return true;
}

module.exports = {
  QUICK_BLUR_MS,
  RESTORE_BLUR_MS,
  createSession,
  onOpenAttempt,
  onNoteEditing,
  onAmountEditing,
  onNoteSettled,
  planDelayedBlurs,
  shouldRunDelayedBlur
};
