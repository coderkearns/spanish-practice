// Helpers shared by question-type modules.
import { h } from "../dom.js";

// ---- Validation -----------------------------------------------------------
export function req(obj, key, kind = "string") {
  const v = obj?.[key];
  if (kind === "string" && (typeof v !== "string" || !v.trim())) throw new Error(`"${key}" must be a non-empty string`);
  if (kind === "array" && (!Array.isArray(v) || !v.length)) throw new Error(`"${key}" must be a non-empty array`);
  return typeof v === "string" ? v.trim() : v;
}

/** Accept "x" or ["x","y"] and return a clean string array. */
export function strings(v, key) {
  const arr = (Array.isArray(v) ? v : [v])
    .filter((x) => x !== undefined && x !== null && String(x).trim())
    .map((x) => String(x).trim());
  if (!arr.length) throw new Error(`"${key}" needs at least one answer`);
  return arr;
}

// ---- UI ---------------------------------------------------------------------
const ACCENTS = ["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"];

/**
 * Row of accent keys that type into whichever text field was focused last.
 * @param {() => HTMLInputElement|null} getTarget
 */
export function accentKeys(getTarget) {
  return h("div", { "data-tokens": "keys", role: "group", "aria-label": "Accent keys" },
    ACCENTS.map((ch) => h("button", {
      type: "button", "data-size": "small", tabindex: "-1",
      onpointerdown: (e) => e.preventDefault(), // keep focus in the input
      onclick: () => {
        const input = getTarget();
        if (!input || input.disabled) return;
        const { selectionStart: s = input.value.length, selectionEnd: e = s } = input;
        input.setRangeText(ch, s, e, "end");
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      },
    }, ch)),
  );
}

/** Combine per-part results: any wrong → wrong, any close → close. */
export function combine(results) {
  if (results.includes("wrong")) return "wrong";
  if (results.includes("close")) return "close";
  return "correct";
}

/** Disable every control inside an element (after answering). */
export function lock(el) {
  el.querySelectorAll("input, button, textarea, select").forEach((c) => { c.disabled = true; });
}
