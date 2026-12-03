import { h } from "../dom.js";
import { check } from "../domain/answers.js";
import { req, strings, accentKeys, lock } from "./shared.js";

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "translate",
  aliases: ["translation", "free_text", "open", "short_answer"],
  label: "Translate",
  describe: '"prompt" is the text to translate; "answers" lists every acceptable translation (include common variants, with and without the subject pronoun). "direction" is "en-es" (default) or "es-en". Keep it to one short sentence.',
  example: {
    type: "translate",
    direction: "en-es",
    prompt: "We were tired.",
    answers: ["Estábamos cansados.", "Nosotros estábamos cansados.", "Estábamos cansadas."],
  },

  normalize(raw) {
    const direction = /es.?en/i.test(raw.direction ?? "") ? "es-en" : "en-es";
    return { prompt: req(raw, "prompt"), answers: strings(raw.answers ?? raw.answer, "answers"), direction };
  },

  summary: (q) => q.prompt,

  render(q, { submit, settings }) {
    const toSpanish = q.direction === "en-es";
    const input = h("input", {
      type: "text", autocomplete: "off", autocapitalize: "sentences", spellcheck: "false", enterkeyhint: "done",
      lang: toSpanish ? "es" : "en", "aria-label": "Your translation",
      placeholder: toSpanish ? "En español…" : "In English…",
      onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } },
    });
    const btn = h("button", { type: "button", onclick: go }, "Check");
    const wrap = h("div", {}, input, toSpanish ? accentKeys(() => input) : null, h("menu", {}, h("li", {}, btn)));

    function go() {
      const c = check(input.value, q.answers, settings);
      input.dataset.mark = c.result === "wrong" ? "wrong" : "correct";
      lock(wrap);
      btn.hidden = true;
      submit({ result: c.result, response: input.value, answer: c.expected });
    }
    queueMicrotask(() => input.focus({ preventScroll: true }));
    return [
      h("p", {}, h("small", {}, toSpanish ? "Translate to Spanish" : "Translate to English")),
      h("h2", { lang: toSpanish ? "en" : "es" }, q.prompt),
      wrap,
    ];
  },
};
