// Validates and normalizes library JSON (from the AI prompt, a file or a paste).
import { getType, resolveType } from "../questions/registry.js";

export const SCHEMA_VERSION = 1;

/** Small stable string hash → base36. Gives questions stable ids so progress survives re-imports. */
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** ASCII slug: letters, digits, hyphens (safe in URL hashes). */
export function slugify(s) {
  return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "library";
}

/** Strip ``` fences and stray prose around JSON pasted from a chat. */
export function extractJSON(text) {
  const t = String(text).trim();
  const fenced = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : t;
  const start = body.search(/[[{]/);
  const end = Math.max(body.lastIndexOf("}"), body.lastIndexOf("]"));
  if (start === -1 || end < start) throw new Error("No JSON found. Paste the object that starts with {");
  return JSON.parse(body.slice(start, end + 1));
}

/**
 * Parse text into one or more normalized libraries.
 * Accepts: a library object, an array of libraries, or a bare array of questions.
 * @returns {{ libraries: object[], errors: string[], warnings: string[] }}
 */
export function parseLibraries(text, { fallbackTitle = "Untitled library" } = {}) {
  const errors = [];
  const warnings = [];
  let raw;
  try {
    raw = extractJSON(text);
  } catch (e) {
    return { libraries: [], errors: [`Couldn't read JSON: ${e.message}`], warnings };
  }

  let rawLibs;
  if (Array.isArray(raw) && raw.every((x) => x && typeof x === "object" && "type" in x)) {
    rawLibs = [{ title: fallbackTitle, questions: raw }];
  } else {
    rawLibs = Array.isArray(raw) ? raw : [raw];
  }

  const libraries = [];
  rawLibs.forEach((lib, li) => {
    const where = rawLibs.length > 1 ? `Library ${li + 1}: ` : "";
    if (!lib || !Array.isArray(lib.questions)) {
      errors.push(`${where}missing a "questions" array.`);
      return;
    }
    const title = String(lib.title ?? fallbackTitle).trim();
    const questions = [];
    const seen = new Set();
    lib.questions.forEach((q, i) => {
      const label = `${where}question ${i + 1}`;
      const type = resolveType(q?.type);
      if (!type) {
        errors.push(`${label}: unknown type "${q?.type}".`);
        return;
      }
      try {
        const body = getType(type).normalize(q);
        const common = {
          hint: q.hint ? String(q.hint) : undefined,
          explanation: q.explanation ? String(q.explanation) : undefined,
          tags: Array.isArray(q.tags) ? q.tags.map(String) : undefined,
          instructionId: q.instructionId ? slugify(q.instructionId) : undefined,
        };
        let id = q.id ? slugify(q.id) : hash(type + JSON.stringify(body));
        if (seen.has(id)) id = `${id}-${i}`;
        seen.add(id);
        questions.push({ id, type, ...body, ...common });
      } catch (e) {
        errors.push(`${label} (${type}): ${e.message}`);
      }
    });
    if (!questions.length) {
      errors.push(`${where}"${title}" has no usable questions.`);
      return;
    }
    if (questions.length < lib.questions.length) {
      warnings.push(`${where}${lib.questions.length - questions.length} question(s) skipped.`);
    }
    libraries.push({
      id: lib.id ? slugify(lib.id) : `${slugify(title)}-${hash(title).slice(0, 4)}`,
      version: SCHEMA_VERSION,
      title,
      description: lib.description ? String(lib.description) : "",
      level: lib.level ? String(lib.level) : "",
      tags: Array.isArray(lib.tags) ? lib.tags.map(String) : [],
      instructions: (Array.isArray(lib.instructions) ? lib.instructions : []).map((page, i) => ({
        id: slugify(page.id || `instruction-${i + 1}`),
        title: String(page.title || `Instruction ${i + 1}`),
        content: String(page.content || ""),
      })),
      questions,
    });
  });

  return { libraries, errors, warnings };
}
