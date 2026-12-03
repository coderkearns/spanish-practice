// Chooses which questions go into a practice session.
import { isDue } from "./mastery.js";

export const MODES = {
  smart:  { label: "Smart review", help: "Due and new questions, weakest first" },
  all:    { label: "Everything", help: "Every question, shuffled" },
  missed: { label: "Missed", help: "Questions you got wrong last time" },
  new:    { label: "New only", help: "Questions you haven't tried" },
};

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * @param {Array<{key:string}>} items  questions with a unique `key` (libraryId:questionId)
 * @param {Map<string, object>} progress keyed by the same `key`
 * @param {{mode?: keyof MODES, size?: number}} opts
 */
export function buildSession(items, progress, { mode = "smart", size = 10, now = Date.now() } = {}) {
  const p = (q) => progress.get(q.key);
  switch (mode) {
    case "all":
      return shuffle(items);
    case "missed":
      return shuffle(items.filter((q) => p(q)?.lastResult === "wrong"));
    case "new":
      return shuffle(items.filter((q) => !p(q) || p(q).attempts === 0)).slice(0, size);
    case "smart":
    default: {
      const seenDue = items
        .filter((q) => p(q)?.attempts > 0 && isDue(p(q), now))
        .sort((a, b) => p(a).box - p(b).box || p(a).dueAt - p(b).dueAt);
      const fresh = shuffle(items.filter((q) => !p(q) || p(q).attempts === 0));
      // Up to 60% reviews, rest new; then top up with whichever has more.
      const reviews = seenDue.slice(0, Math.ceil(size * 0.6));
      const news = fresh.slice(0, size - reviews.length);
      let picked = [...reviews, ...news];
      if (picked.length < size) picked.push(...seenDue.slice(reviews.length, reviews.length + size - picked.length));
      if (picked.length < size) {
        // Nothing due: practise what's coming up soonest so the button never dead-ends.
        const later = items.filter((q) => !picked.includes(q)).sort((a, b) => (p(a)?.dueAt ?? 0) - (p(b)?.dueAt ?? 0));
        picked.push(...later.slice(0, size - picked.length));
      }
      return shuffle(picked);
    }
  }
}
