import { h, mount, copyButton } from "../dom.js";
import { allTypes } from "../questions/registry.js";

/** The AI prompt is generated from the question registry, so it never drifts from what the app accepts. */
export function buildPrompt(focus = "") {
  const types = allTypes();
  const typeDocs = types.map((t, i) =>
    `${i + 1}. "${t.type}": ${t.label}\n   ${t.describe}\n   Example:\n   ${JSON.stringify(t.example)}`).join("\n\n");

  return `You are helping a Spanish teacher write practice exercises for a student's study app. The teacher will describe what to practice (topic, level, vocabulary, number of questions). Turn that into ONE JSON object in exactly the format below.

OUTPUT RULES
- Reply with only the JSON inside a single \`\`\`json code block. No other text.
- Use correct Spanish spelling, accents and punctuation (á é í ó ú ñ ü ¿ ¡).
- Mix question types unless the teacher asks for specific ones. Default to 15 questions if no number is given.
- Any question may include "hint" (shown on request) and "explanation" (shown after answering; 1–2 sentences in English, explaining the grammar).
- Include "instructions" as an optional array of separate help pages: each has a unique short "id", "title", and "content" in English. Keep full explanations here instead of repeating them in questions.
- A question may include "instructionId" with the id of a relevant page. Only use ids present in "instructions".
- For typed answers ("fill_blank", "translate", "word_order" alternatives), list every reasonable correct variant, because answers are matched exactly (ignoring case, punctuation and, leniently, accents).
- Keep sentences natural and at the requested level. Don't reuse the examples below.

FORMAT
{
  "title": "Short descriptive title",
  "description": "One sentence about what this set practices",
  "level": "A1 | A2 | B1 | B2 | C1",
  "tags": ["grammar topic", "vocab theme"],
  "instructions": [
    { "id": "preterite", "title": "The preterite", "content": "Use the preterite for completed past actions.\\n\\nRegular -ar verbs use endings -é, -aste, -ó, -amos, -aron." }
  ],
  "questions": [ ...question objects... ]
}

QUESTION TYPES (each object needs "type")

${typeDocs}

TEACHER'S REQUEST
${focus.trim() || "(The teacher will describe it below.)"}
`;
}

export async function render(main) {
  const focus = h("textarea", {
    id: "focus", rows: 3,
    placeholder: "e.g. 15 questions on preterite vs imperfect, A2, food vocabulary",
    oninput: () => { code.textContent = buildPrompt(focus.value); },
  });
  const code = h("code", {}, buildPrompt());

  mount(main,
    h("h1", {}, "Prompt for your teacher"),
    h("p", {}, "Send this to your teacher. They paste it into their AI, add what they want you to practice, and send back the JSON. Then paste it on the ",
      h("a", { href: "#import" }, "Add"), " page."),
    h("label", { for: "focus" }, "What to practice (optional)"),
    focus,
    h("menu", {}, h("li", {}, copyButton(() => code.textContent, "Copy prompt"))),
    h("article", {}, h("pre", {}, code)),
  );
}
