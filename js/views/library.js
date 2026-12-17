import { h, mount, toast, confirmButton, copyButton } from "../dom.js";
import { summarize, status } from "../domain/mastery.js";
import { MODES } from "../domain/session.js";
import { getType } from "../questions/registry.js";

const STATUS_LABEL = { new: "New", learning: "Learning", review: "Reviewing", mastered: "Mastered" };

export async function render(main, { repo, params, navigate }) {
  const lib = await repo.libraries.get(params.id);
  if (!lib) {
    mount(main, h("h1", {}, "Library not found"), h("p", {}, h("a", { href: "#home" }, "Back to libraries")));
    return;
  }
  const progress = await repo.progress.forLibrary(lib.id);
  const s = summarize(lib.questions, progress);
  const counts = { smart: s.total, all: s.total, missed: s.missed, new: s.new };
  const json = JSON.stringify({ title: lib.title, description: lib.description, level: lib.level, tags: lib.tags, instructions: lib.instructions ?? [], questions: lib.questions }, null, 2);

  mount(main,
    h("p", {}, h("a", { href: "#home" }, "← Libraries")),
    h("h1", {}, lib.title),
    lib.description ? h("p", {}, lib.description) : null,
    lib.tags?.length || lib.level
      ? h("ul", { "data-tags": true }, lib.level ? h("li", {}, lib.level) : null, lib.tags.map((t) => h("li", {}, t)))
      : null,

    h("article", {},
      h("dl", {},
        h("div", {}, h("dt", {}, "Mastery"), h("dd", {}, `${s.mastery}%`)),
        h("div", {}, h("dt", {}, "Due"), h("dd", {}, s.due)),
        h("div", {}, h("dt", {}, "New"), h("dd", {}, s.new)),
        h("div", {}, h("dt", {}, "Mastered"), h("dd", {}, `${s.mastered}/${s.total}`)),
      ),
      h("meter", { min: 0, max: 100, value: s.mastery, "aria-label": `${s.mastery}% mastered` }),
    ),

    h("section", { "aria-labelledby": "practice-h" },
      h("h2", { id: "practice-h" }, "Practice"),
      h("menu", {}, Object.entries(MODES).map(([mode, m], i) =>
        h("li", {}, h("button", {
          type: "button",
          "data-variant": i === 0 ? null : "secondary",
          disabled: counts[mode] === 0,
          title: m.help,
          onclick: () => navigate(`practice-${lib.id}`, { mode }),
        }, mode === "smart" || mode === "all" ? m.label : `${m.label} (${counts[mode]})`)),
      )),
    ),

    lib.instructions?.length ? h("section", { "aria-labelledby": "instructions-h" },
      h("h2", { id: "instructions-h" }, "Instructions"),
      h("ul", {}, lib.instructions.map((page) =>
        h("li", {}, h("a", { href: `#instruction-${lib.id}/${page.id}` }, page.title)))),
    ) : null,

    h("details", {},
      h("summary", {}, `Questions (${lib.questions.length})`),
      h("table", {},
        h("thead", {}, h("tr", {}, h("th", {}, "Question"), h("th", {}, "Status"))),
        h("tbody", {}, lib.questions.map((q) => {
          const type = getType(q.type);
          return h("tr", {},
            h("td", {}, h("small", {}, type?.label ?? q.type), h("br"), type?.summary(q) ?? ""),
            h("td", {}, STATUS_LABEL[status(progress.get(q.id))]));
        })),
      ),
    ),

    h("details", {},
      h("summary", {}, "Library JSON"),
      h("menu", {}, h("li", {}, copyButton(() => json, "Copy JSON", { "data-variant": "secondary", "data-size": "small" }))),
      h("pre", {}, h("code", {}, json)),
    ),

    h("details", {},
      h("summary", {}, "Manage"),
      h("p", {}, "Resetting clears your answers and mastery for this library. Deleting removes it completely."),
      h("menu", {},
        h("li", {}, confirmButton("Reset progress", "Tap again to reset", async () => {
          await repo.progress.resetLibrary(lib.id);
          toast("Progress reset");
          navigate(`library-${lib.id}`, null, { force: true });
        })),
        h("li", {}, confirmButton("Delete library", "Tap again to delete", async () => {
          await repo.libraries.remove(lib.id);
          toast("Library deleted");
          navigate("home");
        })),
      ),
    ),
  );
}
