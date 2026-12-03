// Tiny DOM helpers. All text goes in as text nodes, never innerHTML,
// because library content comes from outside the app.

/**
 * h("button", { type: "button", onclick: fn, "data-variant": "ghost" }, "Label")
 * - on* keys become event listeners
 * - true → empty attribute, false/null/undefined → omitted
 * - children: strings, numbers, Nodes, arrays (nested), null (skipped)
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "value" && "value" in el) el.value = v;
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Replace an element's children. */
export function mount(el, ...children) {
  el.replaceChildren();
  append(el, children);
}

/** SVG icon from a path string (24×24, stroke style). */
export function icon(d) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  svg.append(path);
  return svg;
}

let toastTimer;
/** Brief status message (alerts/confirm dialogs are avoided on purpose). */
export function toast(message) {
  document.querySelector("[data-toast]")?.remove();
  clearTimeout(toastTimer);
  const el = h("p", { role: "alert", "data-toast": true }, message);
  document.body.append(el);
  toastTimer = setTimeout(() => el.remove(), 2600);
}

/** Button that needs a second tap to confirm (replaces window.confirm). */
export function confirmButton(label, confirmLabel, onConfirm, attrs = {}) {
  let armed = false;
  let timer;
  const btn = h("button", { type: "button", "data-variant": "danger", ...attrs, onclick: async () => {
    if (!armed) {
      armed = true;
      btn.textContent = confirmLabel;
      timer = setTimeout(() => { armed = false; btn.textContent = label; }, 4000);
      return;
    }
    clearTimeout(timer);
    await onConfirm();
  } }, label);
  return btn;
}

/** Copy-to-clipboard button with a fallback that selects a target field. */
export function copyButton(getText, label = "Copy", attrs = {}) {
  return h("button", { type: "button", ...attrs, onclick: async () => {
    const text = getText();
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied");
    } catch {
      toast("Couldn't copy automatically. Select the text and copy it.");
    }
  } }, label);
}

/** Try a real file download; returns false where the host blocks downloads. */
export function download(filename, text) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = h("a", { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
