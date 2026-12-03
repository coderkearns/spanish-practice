// Repositories: the only code that talks to the storage adapter.
// Views call these; swapping localStorage for Supabase doesn't touch views.
import { applyAttempt, emptyProgress } from "../domain/mastery.js";

const LIBS = "libraries";
const PROGRESS = "progress";

/** @param {import('../storage/adapter.js').StorageAdapter} store */
export function createRepo(store) {
  const libraries = {
    async list() {
      const all = await store.list(LIBS);
      return all.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
    },
    get: (id) => store.get(LIBS, id),
    async exists(id) {
      return Boolean(await store.get(LIBS, id));
    },
    /** Insert or replace. Progress is keyed by question id, so unchanged questions keep it. */
    async save(lib) {
      const existing = await store.get(LIBS, lib.id);
      const now = Date.now();
      return store.put(LIBS, { ...lib, createdAt: existing?.createdAt ?? now, updatedAt: now });
    },
    async remove(id) {
      await store.remove(LIBS, id);
      await progress.resetLibrary(id);
    },
  };

  const progress = {
    /** Map<questionId, progress> for one library */
    async forLibrary(libraryId) {
      const rows = await store.list(PROGRESS, { libraryId });
      return new Map(rows.map((r) => [r.questionId, r]));
    },
    /** Map<"libraryId:questionId", progress> across everything */
    async all() {
      const rows = await store.list(PROGRESS);
      return new Map(rows.map((r) => [r.id, r]));
    },
    async record(libraryId, questionId, result) {
      const current = (await store.get(PROGRESS, `${libraryId}:${questionId}`)) ?? emptyProgress(libraryId, questionId);
      return store.put(PROGRESS, applyAttempt(current, result));
    },
    async resetLibrary(libraryId) {
      if (store.removeWhere) return store.removeWhere(PROGRESS, { libraryId });
      for (const r of await store.list(PROGRESS, { libraryId })) await store.remove(PROGRESS, r.id);
    },
  };

  /** Full backup, portable between backends. */
  async function exportAll() {
    return {
      app: "practica",
      exportedAt: new Date().toISOString(),
      libraries: await store.list(LIBS),
      progress: await store.list(PROGRESS),
    };
  }

  async function importAll(backup) {
    if (backup?.app !== "practica") throw new Error("That doesn't look like a backup from this app.");
    for (const lib of backup.libraries ?? []) await store.put(LIBS, lib);
    for (const p of backup.progress ?? []) await store.put(PROGRESS, p);
    return { libraries: backup.libraries?.length ?? 0, progress: backup.progress?.length ?? 0 };
  }

  async function clearAll() {
    for (const l of await store.list(LIBS)) await store.remove(LIBS, l.id);
    for (const p of await store.list(PROGRESS)) await store.remove(PROGRESS, p.id);
  }

  return { libraries, progress, exportAll, importAll, clearAll };
}
