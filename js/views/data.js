import { h, mount, toast, confirmButton, copyButton, download, plural } from "../dom.js";
import { extractJSON } from "../data/schema.js";

export async function render(main, { repo, config, navigate }) {
  const backup = await repo.exportAll();
  const text = JSON.stringify(backup);
  const restoreField = h("textarea", { id: "restore", spellcheck: "false", placeholder: '{ "app": "practica", … }' });
  const backupFile = h("input", {
    id: "backup-file", type: "file", accept: ".json,application/json",
    onchange: async () => {
      const file = backupFile.files[0];
      if (file) restoreField.value = await file.text();
    },
  });
  const where = config.storage === "supabase" ? "your Supabase account" : "this browser only";

  mount(main,
    h("h1", {}, "Your data"),
    h("p", {}, `Libraries and progress are saved in ${where}. `,
      config.storage === "local" ? "Make a backup before clearing your browser or switching devices." : ""),

    h("article", {},
      h("h2", {}, "Backup"),
      h("dl", {},
        h("div", {}, h("dt", {}, "Libraries"), h("dd", {}, backup.libraries.length)),
        h("div", {}, h("dt", {}, "Answer records"), h("dd", {}, backup.progress.length)),
      ),
      h("menu", {},
        h("li", {}, h("button", { type: "button", onclick: () => {
          if (!download(`practica-backup-${new Date().toLocaleDateString("en-CA")}.json`, text)) toast("Download blocked here. Use Copy instead.");
        } }, "Download backup")),
        h("li", {}, copyButton(() => text, "Copy backup", { "data-variant": "secondary" })),
      ),
    ),

    h("h2", {}, "Restore"),
    h("p", {}, "Paste a backup. Libraries and progress are merged into what's here."),
    h("label", { for: "backup-file" }, "Choose backup JSON file"),
    backupFile,
    h("label", { for: "restore" }, "Or paste backup JSON"),
    restoreField,
    h("menu", {}, h("li", {}, h("button", { type: "button", "data-variant": "secondary", onclick: async () => {
      try {
        const r = await repo.importAll(extractJSON(restoreField.value));
        toast(`Restored ${plural(r.libraries, "library", "libraries")}`);
        navigate("home");
      } catch (e) {
        toast(e.message);
      }
    } }, "Restore"))),

    h("details", {},
      h("summary", {}, "Erase everything"),
      h("p", {}, "Deletes every library and all progress. This can't be undone."),
      h("menu", {}, h("li", {}, confirmButton("Erase all data", "Tap again to erase", async () => {
        await repo.clearAll();
        toast("All data erased");
        navigate("home");
      }))),
    ),
  );
}
