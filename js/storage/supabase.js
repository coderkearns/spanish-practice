/**
 * Supabase backend (not active in the MVP; turn on in config.js).
 * Uses a single generic `records` table, so new collections need no migration.
 * Schema + row-level security: docs/supabase.sql
 *
 * Auth: call `adapter.client.auth.signInWithOtp({ email })` from a future
 * sign-in view; RLS scopes every row to auth.uid().
 * @implements {import('../storage/adapter.js').StorageAdapter}
 */
export class SupabaseAdapter {
  constructor({ url, anonKey }) {
    if (!url || !anonKey) throw new Error("Supabase url and anonKey are required in config.js");
    this.url = url;
    this.anonKey = anonKey;
    this.client = null;
  }

  async #db() {
    if (!this.client) {
      const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      this.client = createClient(this.url, this.anonKey);
    }
    return this.client;
  }

  #applyWhere(query, where) {
    for (const [k, v] of Object.entries(where ?? {})) query = query.eq(`data->>${k}`, String(v));
    return query;
  }

  async get(collection, id) {
    const db = await this.#db();
    const { data, error } = await db.from("records").select("data")
      .eq("collection", collection).eq("id", id).maybeSingle();
    if (error) throw error;
    return data?.data ?? null;
  }

  async list(collection, where) {
    const db = await this.#db();
    const q = this.#applyWhere(db.from("records").select("data").eq("collection", collection), where);
    const { data, error } = await q;
    if (error) throw error;
    return data.map((row) => row.data);
  }

  async put(collection, record) {
    const db = await this.#db();
    const { error } = await db.from("records").upsert({
      collection, id: record.id, data: record, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,collection,id" });
    if (error) throw error;
    return record;
  }

  async remove(collection, id) {
    const db = await this.#db();
    const { error } = await db.from("records").delete().eq("collection", collection).eq("id", id);
    if (error) throw error;
  }

  async removeWhere(collection, where) {
    const db = await this.#db();
    const { error } = await this.#applyWhere(db.from("records").delete().eq("collection", collection), where);
    if (error) throw error;
  }
}
