import { h, mount, plural, toast } from "../dom.js";
import { summarize } from "../domain/mastery.js";
import { parseLibraries } from "../data/schema.js";
import { SAMPLE_LIBRARY } from "../data/sample.js";

export async function render(main, { repo, navigate }) {
  const libs = await repo.libraries.list();
  const all = await repo.progress.all();

  if (!libs.length) {
    mount(main,
      h("h1", {}, "¡Hola! Let's get you practising"),
      h("aside", {},
        h("h2", {}, "No libraries yet"),
        h("p", {}, "A library is a set of exercises. Your teacher generates one with the AI prompt, and you paste the JSON in here."),
        h("menu", {},
          h("li", {}, h("a", { href: "#prompt", role: "button" }, "Get the prompt")),
          h("li", {}, h("a", { href: "#import", role: "button", "data-variant": "secondary" }, "Paste a library")),
          h("li", {}, h("button", { type: "button", "data-variant": "ghost", onclick: loadSample }, "Try the sample")),
        ),
      ),
    );
    return;
  }

  async function loadSample() {
    const { libraries } = parseLibraries(JSON.stringify(SAMPLE_LIBRARY));
    await repo.libraries.save(libraries[0]);
    toast("Sample library added");
    navigate(`library-${libraries[0].id}`);
  }

  const cards = libs.map((lib) => {
    const progress = new Map([...all.values()].filter((p) => p.libraryId === lib.id).map((p) => [p.questionId, p]));
    return { lib, s: summarize(lib.questions, progress) };
  });
  const totals = cards.reduce((t, { s }) => ({ due: t.due + s.due, fresh: t.fresh + s.new, q: t.q + s.total }), { due: 0, fresh: 0, q: 0 });

  mount(main,
    h("h1", {}, "Your libraries"),
    h("article", {},
      h("h2", {}, totals.due ? `${plural(totals.due, "question")} due` : "You're all caught up"),
      h("p", {}, totals.due
        ? `Plus ${totals.fresh} new across ${plural(libs.length, "library", "libraries")}.`
        : totals.fresh ? `${totals.fresh} new questions are waiting.` : "Practise anything to keep it fresh."),
      h("menu", {}, h("li", {}, h("button", { type: "button", "data-variant": "accent", onclick: () => navigate("practice-all", { mode: "smart" }) }, "Practise everything"))),
    ),
    h("hr"),
    h("ul", { role: "list", "data-grid": true }, cards.map(({ lib, s }) =>
      h("li", {}, h("article", {},
        h("h2", {}, h("a", { href: `#library-${lib.id}` }, lib.title)),
        lib.description ? h("p", {}, lib.description) : null,
        h("dl", {},
          h("div", {}, h("dt", {}, "Questions"), h("dd", {}, s.total)),
          h("div", {}, h("dt", {}, "Due"), h("dd", {}, s.due)),
          h("div", {}, h("dt", {}, "Mastery"), h("dd", {}, `${s.mastery}%`)),
        ),
        h("meter", { min: 0, max: 100, value: s.mastery, "aria-label": `${s.mastery}% mastered` }),
      )),
    )),
  );
}
