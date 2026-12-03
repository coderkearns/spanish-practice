import { h } from "../dom.js";
import { shuffle } from "../domain/session.js";
import { req, strings, lock } from "./shared.js";

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "multiple_choice",
  aliases: ["mc", "multiple", "choice", "multiplechoice"],
  label: "Multiple choice",
  describe: 'Pick one option. "answer" is the exact text of the correct choice. 3–5 choices with plausible distractors.',
  example: {
    type: "multiple_choice",
    prompt: "¿Cuál es el pretérito de «ir» para «nosotros»?",
    choices: ["fuimos", "íbamos", "vamos", "iremos"],
    answer: "fuimos",
    explanation: "«Ir» and «ser» share preterite forms: fui, fuiste, fue, fuimos, fueron.",
  },

  normalize(raw) {
    const prompt = req(raw, "prompt");
    const choices = strings(req(raw, "choices", "array"), "choices");
    if (choices.length < 2) throw new Error("needs at least 2 choices");
    let answer = raw.answer;
    if (typeof answer === "number") answer = choices[answer];
    answer = String(answer ?? "").trim();
    if (!choices.includes(answer)) throw new Error(`"answer" must match one of the choices exactly`);
    return { prompt, choices, answer };
  },

  summary: (q) => q.prompt,

  render(q, { submit }) {
    const name = `mc-${Math.random().toString(36).slice(2)}`;
    const fieldset = h("fieldset", { "data-choices": true },
      h("legend", { hidden: true }, "Choices"),
      shuffle(q.choices).map((c) => h("label", {},
        h("input", { type: "radio", name, value: c, onchange: () => answer(c) }), c)),
    );
    function answer(choice) {
      for (const label of fieldset.querySelectorAll("label")) {
        const v = label.querySelector("input").value;
        if (v === q.answer) label.dataset.mark = "correct";
        else if (v === choice) label.dataset.mark = "wrong";
      }
      lock(fieldset);
      submit({ result: choice === q.answer ? "correct" : "wrong", response: choice, answer: q.answer });
    }
    return [h("h2", {}, q.prompt), fieldset];
  },
};
