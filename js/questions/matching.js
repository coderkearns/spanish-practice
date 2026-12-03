import { h } from "../dom.js";
import { shuffle } from "../domain/session.js";
import { req } from "./shared.js";

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "matching",
  aliases: ["match", "pairs"],
  label: "Matching",
  describe: '"pairs" is a list of [left, right] pairs (3–6), typically [Spanish, English]. Every side must be unique.',
  example: {
    type: "matching",
    prompt: "Match the verb to its meaning.",
    pairs: [["madrugar", "to get up early"], ["trasnochar", "to stay up late"], ["aprovechar", "to make the most of"], ["soler", "to usually do"]],
  },

  normalize(raw) {
    const pairs = req(raw, "pairs", "array").map((p, i) => {
      const pair = Array.isArray(p) ? p : p && typeof p === "object" ? [p.left ?? p.es, p.right ?? p.en] : [];
      if (pair.length !== 2 || !pair[0] || !pair[1]) throw new Error(`pair ${i + 1} must be [left, right]`);
      return [String(pair[0]).trim(), String(pair[1]).trim()];
    });
    if (pairs.length < 2) throw new Error("needs at least 2 pairs");
    if (new Set(pairs.map((p) => p[0])).size !== pairs.length || new Set(pairs.map((p) => p[1])).size !== pairs.length) {
      throw new Error("each side of the pairs must be unique");
    }
    return { prompt: raw.prompt ? String(raw.prompt) : "Match the pairs.", pairs };
  },

  summary: (q) => q.pairs.map((p) => p[0]).join(", "),

  render(q, { submit }) {
    const answerOf = new Map(q.pairs);
    let selected = null; // { side, value, el }
    let mistakes = 0;
    let matched = 0;

    const make = (side, value) => h("button", {
      type: "button", "aria-pressed": "false", "data-side": side,
      onclick: (e) => pick(side, value, e.currentTarget),
    }, value);
    const left = h("div", {}, shuffle(q.pairs.map((p) => p[0])).map((v) => make("left", v)));
    const right = h("div", {}, shuffle(q.pairs.map((p) => p[1])).map((v) => make("right", v)));

    function pick(side, value, el) {
      if (selected?.el === el) { el.setAttribute("aria-pressed", "false"); selected = null; return; }
      if (!selected || selected.side === side) {
        selected?.el.setAttribute("aria-pressed", "false");
        selected = { side, value, el };
        el.setAttribute("aria-pressed", "true");
        return;
      }
      const [l, r] = side === "left" ? [value, selected.value] : [selected.value, value];
      const pair = [selected.el, el];
      selected = null;
      pair.forEach((b) => b.setAttribute("aria-pressed", "false"));
      if (answerOf.get(l) === r) {
        pair.forEach((b) => { b.dataset.mark = "correct"; b.disabled = true; });
        if (++matched === q.pairs.length) {
          submit({
            result: mistakes === 0 ? "correct" : "wrong",
            response: `${mistakes} mistake(s)`,
            answer: q.pairs.map((p) => `${p[0]} = ${p[1]}`).join(" · "),
            note: mistakes ? `Matched with ${mistakes} mistake${mistakes > 1 ? "s" : ""}.` : "",
          });
        }
      } else {
        mistakes++;
        pair.forEach((b) => { b.dataset.mark = "wrong"; setTimeout(() => delete b.dataset.mark, 500); });
      }
    }
    return [h("h2", {}, q.prompt), h("div", { "data-match": true }, left, right)];
  },
};
