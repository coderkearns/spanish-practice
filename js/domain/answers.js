// Answer matching for typed Spanish. Pure functions, no DOM.

const PUNCT = /[¿?¡!.,;:"'«»“”‘’()\[\]…-]/g;

/** Lowercase, trim, drop punctuation, collapse whitespace. Keeps accents. */
export function clean(s) {
  return String(s ?? "").toLowerCase().normalize("NFC").replace(PUNCT, " ").replace(/\s+/g, " ").trim();
}

/** Remove diacritics (á→a, ñ→n, ü→u). */
export function stripAccents(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
}

/**
 * Compare a response with the accepted answers.
 * @returns {{ result: "correct"|"close"|"wrong", expected: string }}
 *   "close" = right except for accents/ñ (counts as correct unless strictAccents).
 */
export function check(response, accepted, { strictAccents = false } = {}) {
  const list = (Array.isArray(accepted) ? accepted : [accepted]).map(String);
  const r = clean(response);
  const expected = list[0] ?? "";
  if (!r) return { result: "wrong", expected };
  if (list.some((a) => clean(a) === r)) return { result: "correct", expected };
  const loose = stripAccents(r);
  const near = list.find((a) => stripAccents(clean(a)) === loose);
  if (near) return { result: strictAccents ? "wrong" : "close", expected: near };
  return { result: "wrong", expected };
}

/** Did the attempt count as a success for mastery purposes? */
export const isSuccess = (result) => result === "correct" || result === "close";
