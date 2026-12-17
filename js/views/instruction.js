import { h, mount } from "../dom.js";

export async function render(main, { repo, params }) {
  const [libraryId, instructionId] = (params.id ?? "").split("/");
  const lib = await repo.libraries.get(libraryId);
  const page = lib?.instructions?.find((item) => item.id === instructionId);
  if (!page) {
    mount(main, h("h1", {}, "Instruction page not found"), h("p", {}, h("a", { href: lib ? `#library-${lib.id}` : "#home" }, "Back")));
    return;
  }
  mount(main,
    h("p", {}, h("a", { href: `#library-${lib.id}` }, `← ${lib.title}`)),
    h("h1", {}, page.title),
    ...page.content.split(/\n+/).filter(Boolean).map((line) => h("p", {}, line)),
  );
}
