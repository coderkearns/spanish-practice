import { h, mount, icon, plural } from "../dom.js";
import { buildSession, MODES } from "../domain/session.js";
import { isSuccess } from "../domain/answers.js";
import { getType } from "../questions/registry.js";

const CLOSE_ICON = "M18 6 6 18M6 6l12 12";

export async function render(main, { repo, params, state, navigate, config }) {
  const mode = state?.mode ?? "smart";
  const allMode = params.id === "all";
  const libs = allMode ? await repo.libraries.list() : [await repo.libraries.get(params.id)].filter(Boolean);
  const back = allMode || !libs.length ? "home" : `library-${libs[0].id}`;

  const items = libs.flatMap((lib) => lib.questions.map((q) => ({ ...q, libraryId: lib.id, libraryTitle: lib.title, key: `${lib.id}:${q.id}` })));
  const progress = await repo.progress.all();
  const queue = buildSession(items, progress, { mode, size: config.practice.sessionSize });

  if (!queue.length) {
    mount(main,
      h("h1", {}, "Nothing to practice here"),
      h("p", {}, `There are no questions for “${MODES[mode]?.label ?? mode}” right now.`),
      h("a", { href: `#${back}`, role: "button" }, "Back"),
    );
    return;
  }

  const total = queue.length;
  const firstTry = new Map(); // key → success on first attempt
  const requeued = new Set();
  let index = 0;

  const bar = h("progress", { max: total, value: 0, "aria-label": "Session progress" });
  const count = h("small", {});
  const stage = h("div", {});
  const section = h("section", { "aria-label": "Practice" },
    h("header", {},
      h("button", { type: "button", "data-variant": "ghost", "aria-label": "End session", onclick: () => navigate(back) }, icon(CLOSE_ICON)),
      bar, count),
    stage,
  );
  mount(main, section);
  showQuestion();

  function showQuestion() {
    if (index >= queue.length) return showSummary();
    const q = queue[index];
    const type = getType(q.type);
    bar.value = Math.min(firstTry.size, total);
    count.textContent = `${Math.min(index + 1, queue.length)} / ${queue.length}`;

    const output = h("output", { role: "status", "aria-live": "polite" });
    const next = h("button", { type: "button", onclick: advance }, "Continue");
    const nextRow = h("menu", { "data-stretch": true, hidden: true }, h("li", {}, next));

    const submit = async (payload) => {
      const ok = isSuccess(payload.result);
      if (!firstTry.has(q.key)) {
        firstTry.set(q.key, { ok, q, payload });
        await repo.progress.record(q.libraryId, q.id, payload.result);
      }
      if (!ok && !requeued.has(q.key)) {
        requeued.add(q.key);
        queue.push(q); // see it again at the end of the session
      }
      bar.value = Math.min(firstTry.size, total);
      if (payload.quiet && !q.explanation) return advance();
      showFeedback(output, q, payload);
      nextRow.hidden = false;
      // Delay focus so the Enter that submitted an answer can't also press Continue.
      setTimeout(() => next.focus({ preventScroll: true }), 150);
      nextRow.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };

    const instruction = libs.find((lib) => lib.id === q.libraryId)?.instructions?.find((page) => page.id === q.instructionId);
    const article = h("article", { "data-question": q.type },
      instruction ? h("a", { href: `#instruction-${q.libraryId}/${instruction.id}`, "aria-label": `Help: ${instruction.title}`, "data-help": true }, "?") : null,
      h("small", {}, [type.label, allMode ? ` · ${q.libraryTitle}` : ""]),
      type.render(q, { submit, settings: { strictAccents: config.practice.strictAccents } }),
      q.hint ? h("details", {}, h("summary", {}, "Hint"), h("p", {}, q.hint)) : null,
      output,
    );
    mount(stage, article, nextRow);
  }

  function advance() {
    index++;
    showQuestion();
  }

  function showSummary() {
    const results = [...firstTry.values()];
    const right = results.filter((r) => r.ok).length;
    const pct = Math.round((right / results.length) * 100);
    const missed = results.filter((r) => !r.ok);
    const cheer = pct === 100 ? "¡Perfecto!" : pct >= 80 ? "¡Muy bien!" : pct >= 50 ? "¡Buen trabajo!" : "¡Sigue practicando!";
    bar.value = total;
    count.textContent = `${total} / ${total}`;

    mount(stage,
      h("article", {},
        h("figure", { "data-score": true },
          h("strong", {}, `${right}/${results.length}`),
          h("figcaption", {}, h("h2", {}, cheer), h("p", {}, `${pct}% right on the first try.`)),
        ),
        missed.length ? [
          h("h3", {}, `Review (${plural(missed.length, "question")})`),
          h("ol", { "data-review": true }, missed.map(({ q, payload }) =>
            h("li", {}, getType(q.type).summary(q), h("strong", {}, payload.answer)))),
        ] : null,
        h("menu", {},
          h("li", {}, h("button", { type: "button", onclick: () => navigate(location.hash.slice(1), { mode: "smart" }, { force: true }) }, "Keep going")),
          missed.length ? h("li", {}, h("button", { type: "button", "data-variant": "secondary", onclick: () => navigate(location.hash.slice(1), { mode: "missed" }, { force: true }) }, "Redo missed")) : null,
          h("li", {}, h("a", { href: `#${back}`, role: "button", "data-variant": "ghost" }, "Done")),
        ),
      ),
    );
  }
}

function showFeedback(output, q, { result, answer, note }) {
  output.dataset.result = result;
  const lines = [];
  if (result === "correct") lines.push(h("strong", {}, "¡Correcto!"));
  else if (result === "close") lines.push(h("strong", {}, "Almost! Watch the accents: "), answer);
  else if (q.type !== "flashcard") lines.push(h("strong", {}, "Not quite. "), q.type === "matching" ? "" : ["Answer: ", answer]);
  else output.dataset.result = "";
  if (note) lines.push(h("p", {}, note));
  if (q.explanation) lines.push(h("p", {}, q.explanation));
  mount(output, lines);
}
