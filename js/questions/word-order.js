import { h } from "../dom.js";
import { check } from "../domain/answers.js";
import { shuffle } from "../domain/session.js";
import { req, strings, lock } from "./shared.js";

/** @type {import('./registry.js').QuestionType} */
export default {
  type: "word_order",
  aliases: ["order", "scramble", "unscramble", "sentence_order", "wordorder"],
  label: "Word order",
  describe: '"sentence" is the correct Spanish sentence; the app splits it on spaces and scrambles the words. Optional "prompt" (e.g. the English meaning) and "alternatives" (other valid orders). 4–10 words works best.',
  example: {
    type: "word_order",
    prompt: "I've never been to Mexico.",
    sentence: "Nunca he estado en México.",
    alternatives: ["No he estado nunca en México."],
  },

  normalize(raw) {
    const sentence = req(raw, "sentence");
    if (sentence.split(/\s+/).length < 2) throw new Error('"sentence" needs at least 2 words');
    return {
      prompt: raw.prompt ? String(raw.prompt) : "",
      sentence,
      alternatives: raw.alternatives ? strings(raw.alternatives, "alternatives") : [],
    };
  },

  summary: (q) => q.sentence,

  render(q, { submit, settings }) {
    const words = q.sentence.split(/\s+/);
    let order = shuffle(words);
    for (let i = 0; i < 5 && order.join(" ") === q.sentence; i++) order = shuffle(words);

    const answer = h("div", { "data-tokens": "answer", "aria-label": "Your sentence", role: "group" });
    const bank = h("div", { "data-tokens": "bank", "aria-label": "Word bank", role: "group" });
    const btn = h("button", { type: "button", disabled: true, onclick: go }, "Check");
    const token = (w) => h("button", { type: "button", onclick: (e) => move(e.currentTarget) }, w);
    bank.append(...order.map(token));

    function move(el) {
      (el.parentElement === bank ? answer : bank).append(el);
      btn.disabled = bank.children.length > 0;
    }
    function go() {
      const response = [...answer.children].map((b) => b.textContent).join(" ");
      const c = check(response, [q.sentence, ...q.alternatives], settings);
      answer.querySelectorAll("button").forEach((b) => { b.dataset.mark = c.result === "wrong" ? "wrong" : "correct"; });
      lock(wrap);
      btn.hidden = true;
      submit({ result: c.result, response, answer: q.sentence });
    }
    const wrap = h("div", {}, answer, bank, h("menu", {}, h("li", {}, btn)));
    return [h("h2", {}, q.prompt || "Put the words in order."), wrap];
  },
};
