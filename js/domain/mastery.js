// Leitner-box spaced repetition. Box 0 (new/forgotten) → box 5 (mastered).
import { isSuccess } from "./answers.js";

export const MAX_BOX = 5;
const DAY = 86_400_000;
/** Days until a question is due again, by box. */
export const INTERVALS = [0, 1, 2, 4, 8, 16];

export function emptyProgress(libraryId, questionId) {
  return {
    id: `${libraryId}:${questionId}`,
    libraryId, questionId,
    box: 0, attempts: 0, correct: 0, streak: 0,
    lastResult: null, lastSeen: null, dueAt: 0,
  };
}

/** Return a new progress record after an attempt. */
export function applyAttempt(progress, result, now = Date.now()) {
  const ok = isSuccess(result);
  const box = ok ? Math.min(MAX_BOX, progress.box + 1) : Math.max(0, progress.box - 2);
  return {
    ...progress,
    box,
    attempts: progress.attempts + 1,
    correct: progress.correct + (ok ? 1 : 0),
    streak: ok ? progress.streak + 1 : 0,
    lastResult: ok ? "correct" : "wrong",
    lastSeen: now,
    dueAt: now + INTERVALS[box] * DAY,
  };
}

/** "new" | "learning" | "review" | "mastered" */
export function status(p) {
  if (!p || p.attempts === 0) return "new";
  if (p.box >= MAX_BOX) return "mastered";
  if (p.box >= 3) return "review";
  return "learning";
}

export const isDue = (p, now = Date.now()) => !p || p.attempts === 0 || p.dueAt <= now;

/**
 * Summary stats for a set of questions.
 * @param {Array<{id:string}>} questions
 * @param {Map<string, object>} progressById keyed by questionId
 */
export function summarize(questions, progressById, now = Date.now()) {
  const s = { total: questions.length, new: 0, learning: 0, review: 0, mastered: 0, due: 0, missed: 0, mastery: 0 };
  let boxes = 0;
  for (const q of questions) {
    const p = progressById.get(q.id);
    s[status(p)]++;
    if (p && p.attempts > 0 && p.dueAt <= now) s.due++;
    if (p?.lastResult === "wrong") s.missed++;
    boxes += p?.box ?? 0;
  }
  s.mastery = s.total ? Math.round((boxes / (s.total * MAX_BOX)) * 100) : 0;
  return s;
}
