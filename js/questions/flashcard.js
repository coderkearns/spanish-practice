import { h } from "../dom.js";
import { req } from "./shared.js";

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "flashcard",
  aliases: ["card", "flash", "vocab"],
  label: "Flashcard",
  describe: '"front" is shown first (usually Spanish), "back" is revealed on tap. Optional "note" for usage or an example sentence. The learner grades themselves.',
  example: {
    type: "flashcard",
    front: "la sobremesa",
    back: "time spent chatting at the table after a meal",
    note: "Nos quedamos de sobremesa hasta las cinco.",
  },

  normalize(raw) {
    return { front: req(raw, "front"), back: req(raw, "back"), note: raw.note ? String(raw.note) : "" };
  },

  summary: (q) => `${q.front} → ${q.back}`,

  render(q, { submit }) {
    const card = h("button", {
      type: "button", "data-flashcard": true, "aria-pressed": "false", "aria-live": "polite",
      onclick: flip,
    }, q.front, h("small", {}, "Tap to reveal"));
    const grade = h("menu", { "data-stretch": true, hidden: true },
      h("li", {}, h("button", { type: "button", "data-variant": "secondary", onclick: () => done("wrong") }, "Didn't know")),
      h("li", {}, h("button", { type: "button", onclick: () => done("correct") }, "Knew it")),
    );
    function flip() {
      if (card.getAttribute("aria-pressed") === "true") return;
      card.setAttribute("aria-pressed", "true");
      card.replaceChildren(q.back, q.note ? h("small", {}, q.note) : "");
      grade.hidden = false;
    }
    function done(result) {
      grade.hidden = true;
      card.disabled = true;
      submit({ result, response: result, answer: q.back, quiet: true });
    }
    return [card, grade];
  },
};
