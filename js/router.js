// Hash router using plain "#name" or "#name-param" hashes (works on any static host).
//   #home  #import  #prompt  #data  #library-<id>  #practice-<id>  #practice-all

/**
 * @param {{ main: HTMLElement, routes: Array<[string, Function]>, ctx: object, fallback: string }} opts
 *   routes: [name, view] for exact names, or ["name-", view] for prefixed routes (rest = params.id)
 */
export function createRouter({ main, routes, ctx, fallback = "home" }) {
  let pendingState = null;
  let renderId = 0;

  function resolve(hash) {
    const name = hash.replace(/^#/, "") || fallback;
    for (const [pattern, view] of routes) {
      if (pattern.endsWith("-") ? name.startsWith(pattern) && name.length > pattern.length : name === pattern) {
        return { name, section: pattern.replace(/-$/, ""), view, params: { id: pattern.endsWith("-") ? name.slice(pattern.length) : null } };
      }
    }
    return null;
  }

  async function renderCurrent() {
    const route = resolve(location.hash);
    if (!route) return navigate(fallback);
    const id = ++renderId;
    const state = pendingState;
    pendingState = null;
    document.querySelectorAll("body > nav a").forEach((a) => {
      const target = a.getAttribute("href").slice(1);
      const active = target === route.section || (target === "home" && ["library", "practice"].includes(route.section));
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    try {
      await route.view(main, { ...ctx, params: route.params, state, navigate });
    } catch (err) {
      if (id !== renderId) return;
      console.error(err);
      main.replaceChildren();
      const aside = document.createElement("aside");
      aside.setAttribute("role", "alert");
      aside.textContent = `Something went wrong: ${err.message}`;
      main.append(aside);
    }
    if (id === renderId) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  /** Go to a route. `state` is handed to the next view once (e.g. practice mode). */
  function navigate(name, state = null, { force = false } = {}) {
    pendingState = state;
    if (location.hash === `#${name}` || force) {
      if (location.hash !== `#${name}`) location.hash = name;
      else renderCurrent();
    } else {
      location.hash = name;
    }
  }

  window.addEventListener("hashchange", renderCurrent);
  return { start: renderCurrent, navigate };
}
