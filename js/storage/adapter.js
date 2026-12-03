/**
 * Storage contract. Every backend implements these four async methods.
 * Records are plain JSON objects with a string `id`, grouped by `collection`.
 *
 * Collections used by the app:
 *   "libraries"  one record per question library
 *   "progress"   one record per question attempt history (id = `${libraryId}:${questionId}`)
 *
 * @typedef {Object} StorageAdapter
 * @property {(collection: string, id: string) => Promise<object|null>} get
 * @property {(collection: string, where?: Record<string, any>) => Promise<object[]>} list
 *           `where` is optional top-level equality matching, e.g. { libraryId: "abc" }
 * @property {(collection: string, record: object) => Promise<object>} put     insert or replace by id
 * @property {(collection: string, id: string) => Promise<void>} remove
 * @property {(collection: string, where?: Record<string, any>) => Promise<void>} [removeWhere]
 */

/** Helper for adapters: does a record match a simple equality filter? */
export function matches(record, where) {
  if (!where) return true;
  return Object.entries(where).every(([k, v]) => record?.[k] === v);
}
