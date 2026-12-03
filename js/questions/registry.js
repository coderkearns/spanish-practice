// Question type registry. To add a type: create a module with the shape
// below and add it to TYPES. Import validation, practice rendering and the
// AI prompt all pick it up automatically.
import multipleChoice from "./multiple-choice.js";
import fillBlank from "./fill-blank.js";
import flashcard from "./flashcard.js";
import translate from "./translate.js";
import trueFalse from "./true-false.js";
import matching from "./matching.js";
import wordOrder from "./word-order.js";

/**
 * @typedef {Object} SubmitPayload
 * @property {"correct"|"close"|"wrong"} result
 * @property {string} response   what the learner gave
 * @property {string} answer     correct answer, shown in feedback
 * @property {string} [note]     extra feedback line
 * @property {boolean} [quiet]   skip the right/wrong banner (self-graded types)
 *
 * @typedef {Object} QuestionType
 * @property {string} type                 canonical id used in JSON
 * @property {string[]} aliases            other spellings accepted on import
 * @property {string} label                human name
 * @property {string} describe             rules for the AI prompt
 * @property {object} example              example JSON for the AI prompt
 * @property {(raw: object) => object} normalize   validate + clean; throw Error on bad input
 * @property {(q: object) => string} summary        one-line text for lists
 * @property {(q: object, ctx: {submit: (p: SubmitPayload) => void, settings: object}) => Node[]} render
 */

const TYPES = [multipleChoice, fillBlank, flashcard, translate, trueFalse, matching, wordOrder];

const byType = new Map();
const byAlias = new Map();
for (const t of TYPES) {
  byType.set(t.type, t);
  for (const a of [t.type, ...t.aliases]) byAlias.set(key(a), t.type);
}

function key(s) {
  return String(s ?? "").toLowerCase().replace(/[\s-]+/g, "_");
}

/** Canonical type id for any accepted spelling, or null. */
export const resolveType = (t) => byAlias.get(key(t)) ?? byAlias.get(key(t).replace(/_/g, "")) ?? null;
export const getType = (t) => byType.get(t);
export const allTypes = () => [...TYPES];
