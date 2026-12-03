import { LocalStorageAdapter } from "./local.js";

/** Build the storage adapter named in config. The only place backends are chosen. */
export async function createStorage(config) {
  switch (config.storage) {
    case "supabase": {
      const { SupabaseAdapter } = await import("./supabase.js");
      return new SupabaseAdapter(config.supabase);
    }
    case "local":
    default:
      return new LocalStorageAdapter();
  }
}
