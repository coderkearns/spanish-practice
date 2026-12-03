import { h, mount, plural, toast } from "../dom.js";
import { parseLibraries } from "../data/schema.js";
import { getType } from "../questions/registry.js";

export async function render(main, { repo, navigate }) {
  let parsed = { libraries: [], errors: [], warnings: [] };

  const textarea = h("textarea", {
    id: "json-input", spellcheck: "false", autocapitalize: "off",
    placeholder: '{\n  "title": "…",\n  "questions": [ … ]\n}',
    oninput: debounce(() => preview(textarea.value), 250),
  });
  const files = h("input", { type: "file", id: "json-files", accept: ".json,application/json,text/plain", multiple: true, onchange: readFiles });
  const result = h("section", { "aria-label": "Preview", "aria-live": "polite" });

  mount(main,
    h("h1", {}, "Add a library"),
    h("p", {}, "Paste the JSON your teacher's AI sent back. Code fences and extra text around it are fine. Don't have it yet? ",
      h("a", { href: "#prompt" }, "Get the prompt"), "."),
    h("form", { onsubmit: (e) => e.preventDefault() },
      h("label", { for: "json-input" }, "Library JSON"),
      textarea,
      h("p", {}),
      h("label", { for: "json-files" }, "Or choose .json files"),
      files,
    ),
    result,
  );

  async function readFiles() {
    const texts = await Promise.all([...files.files].map((f) => f.text()));
    // Several files: wrap each parsed object into one array of libraries.
    textarea.value = texts.length === 1 ? texts[0] : `[${texts.join(",")}]`;
    preview(textarea.value);
  }

  async function preview(text) {
    if (!text.trim()) return mount(result);
    parsed = parseLibraries(text);
    const existing = await Promise.all(parsed.libraries.map((l) => repo.libraries.exists(l.id)));

    mount(result,
      parsed.errors.length ? h("aside", { role: "alert" },
        h("h3", {}, plural(parsed.errors.length, "problem")),
        h("ul", {}, parsed.errors.slice(0, 20).map((e) => h("li", {}, e))),
        parsed.libraries.length ? h("p", {}, "The questions without problems can still be saved.") : null,
      ) : null,
      parsed.libraries.map((lib, i) => {
        const byType = {};
        for (const q of lib.questions) byType[q.type] = (byType[q.type] ?? 0) + 1;
        return h("article", {},
          h("h2", {}, lib.title),
          lib.description ? h("p", {}, lib.description) : null,
          h("dl", {}, Object.entries(byType).map(([t, n]) =>
            h("div", {}, h("dt", {}, getType(t).label), h("dd", {}, n)))),
          existing[i] ? h("p", {}, h("small", {}, "Replaces a library with the same title. Progress is kept for questions that didn't change.")) : null,
        );
      }),
      parsed.libraries.length ? h("menu", { "data-stretch": true },
        h("li", {}, h("button", { type: "button", onclick: save },
          parsed.libraries.length === 1 ? `Save ${plural(parsed.libraries[0].questions.length, "question")}` : `Save ${parsed.libraries.length} libraries`)),
      ) : null,
    );
  }

  async function save() {
    for (const lib of parsed.libraries) await repo.libraries.save(lib);
    toast(parsed.libraries.length === 1 ? "Library saved" : "Libraries saved");
    navigate(parsed.libraries.length === 1 ? `library-${parsed.libraries[0].id}` : "home");
  }
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
