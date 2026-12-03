import { matches } from "./adapter.js";

/**
 * localStorage backend. Each collection is one JSON object keyed by id,
 * stored under `${prefix}${collection}`. Falls back to memory if storage
 * is unavailable (private mode, sandboxed frames).
 * @implements {import('./adapter.js').StorageAdapter}
 */
export class LocalStorageAdapter {
  constructor({ prefix = "practica:" } = {}) {
    this.prefix = prefix;
    this.memory = new Map();
    try {
      const probe = `${prefix}__probe`;
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      this.persistent = true;
    } catch {
      this.persistent = false;
    }
  }

  #read(collection) {
    if (!this.persistent) return this.memory.get(collection) ?? {};
    try {
      return JSON.parse(localStorage.getItem(this.prefix + collection)) ?? {};
    } catch {
      return {};
    }
  }

  #write(collection, data) {
    if (!this.persistent) return void this.memory.set(collection, data);
    localStorage.setItem(this.prefix + collection, JSON.stringify(data));
  }

  async get(collection, id) {
    return structuredClone(this.#read(collection)[id] ?? null);
  }

  async list(collection, where) {
    return Object.values(this.#read(collection))
      .filter((r) => matches(r, where))
      .map((r) => structuredClone(r));
  }

  async put(collection, record) {
    if (!record?.id) throw new Error("Record needs an id");
    const data = this.#read(collection);
    data[record.id] = record;
    this.#write(collection, data);
    return record;
  }

  async remove(collection, id) {
    const data = this.#read(collection);
    delete data[id];
    this.#write(collection, data);
  }

  async removeWhere(collection, where) {
    const data = this.#read(collection);
    for (const [id, r] of Object.entries(data)) if (matches(r, where)) delete data[id];
    this.#write(collection, data);
  }
}
