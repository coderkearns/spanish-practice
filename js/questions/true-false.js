import { h } from "../dom.js";
import { req, lock } from "./shared.js";

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "true_false",
  aliases: ["tf", "truefalse", "boolean", "verdadero_falso"],
  label: "True or false",
  describe: '"statement" is checked as true or false. "answer" is a boolean.',
  example: {
    type: "true_false",
    statement: "«Estar» is used for permanent characteristics like nationality.",
    answer: false,
    explanation: "Nationality uses «ser»: Soy estadounidense.",
  },

  normalize(raw) {
    const statement = req(raw, "statement");
    let answer = raw.answer;
    if (typeof answer === "string") answer = /^(true|verdadero|v|t|yes|sí|si)$/i.test(answer.trim());
    if (typeof answer !== "boolean") throw new Error('"answer" must be true or false');
    return { prompt: raw.prompt ? String(raw.prompt) : "", statement, answer };
  },

  summary: (q) => q.statement,

  render(q, { submit }) {
    const options = [[true, "Verdadero"], [false, "Falso"]];
    const fieldset = h("fieldset", { "data-choices": true, "data-inline": true },
      h("legend", { hidden: true }, "True or false"),
      options.map(([value, text]) => h("label", { "data-value": String(value) },
        h("input", { type: "radio", name: "tf", value: String(value), onchange: () => answer(value) }), text)),
    );
    function answer(value) {
      for (const label of fieldset.querySelectorAll("label")) {
        const v = label.dataset.value === "true";
        if (v === q.answer) label.dataset.mark = "correct";
        else if (v === value) label.dataset.mark = "wrong";
      }
      lock(fieldset);
      submit({ result: value === q.answer ? "correct" : "wrong", response: String(value), answer: q.answer ? "Verdadero" : "Falso" });
    }
    return [q.prompt ? h("p", {}, q.prompt) : null, h("h2", {}, q.statement), fieldset];
  },
};
