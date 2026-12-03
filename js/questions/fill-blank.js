import { h } from "../dom.js";
import { check } from "../domain/answers.js";
import { req, strings, accentKeys, combine, lock } from "./shared.js";

const BLANK = /_{2,}/g;

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "fill_blank",
  aliases: ["fill", "blank", "cloze", "fill_in_the_blank", "fillblank", "conjugation"],
  label: "Fill in the blank",
  describe: 'Mark each blank in "sentence" with ___ (three underscores). "answers" has one entry per blank, in order; an entry can be a string or an array of accepted alternatives. Put the base verb in parentheses after a blank when conjugating. "prompt" is an optional instruction.',
  example: {
    type: "fill_blank",
    prompt: "Conjugate in the preterite.",
    sentence: "Ayer yo ___ (ir) al mercado y ___ (comprar) fruta.",
    answers: ["fui", "compré"],
    hint: "Both are yo forms.",
  },

  normalize(raw) {
    const sentence = req(raw, "sentence");
    const blanks = (sentence.match(BLANK) ?? []).length;
    if (!blanks) throw new Error('"sentence" needs at least one ___ blank');
    let answers = Array.isArray(raw.answers) ? raw.answers : raw.answer !== undefined ? [raw.answer] : [];
    // One blank listed with several plain strings = alternatives for that blank.
    if (blanks === 1 && answers.length > 1 && answers.every((a) => typeof a === "string")) answers = [answers];
    if (answers.length !== blanks) throw new Error(`has ${blanks} blank(s) but ${answers.length} answer(s)`);
    return {
      prompt: raw.prompt ? String(raw.prompt) : "",
      sentence,
      answers: answers.map((a, i) => strings(a, `answers[${i}]`)),
    };
  },

  summary: (q) => q.sentence,

  render(q, { submit, settings }) {
    const parts = q.sentence.split(BLANK);
    const inputs = q.answers.map((a, i) => h("input", {
      type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "done",
      "aria-label": `Blank ${i + 1}`, size: Math.max(4, a[0].length + 1),
      onfocus: (e) => { last = e.target; },
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } },
    }));
    let last = inputs[0];
    const sentence = h("p", { "data-sentence": true }, parts.flatMap((p, i) => (i < inputs.length ? [p, inputs[i]] : [p])));
    const btn = h("button", { type: "button", onclick: go }, "Check");
    const form = h("div", {}, sentence, accentKeys(() => last), h("menu", {}, h("li", {}, btn)));

    function go() {
      const checks = inputs.map((input, i) => {
        const c = check(input.value, q.answers[i], settings);
        input.dataset.mark = c.result === "wrong" ? "wrong" : "correct";
        return c;
      });
      lock(form);
      btn.hidden = true;
      let n = 0;
      const full = q.sentence.replace(BLANK, () => checks[n++].expected);
      submit({ result: combine(checks.map((c) => c.result)), response: inputs.map((i) => i.value).join(" / "), answer: full });
    }
    queueMicrotask(() => inputs[0].focus({ preventScroll: true }));
    return [q.prompt ? h("h2", {}, q.prompt) : h("h2", {}, "Complete the sentence."), form];
  },
};
