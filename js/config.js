// App configuration. Switch `storage` to "supabase" once the project and
// table exist (see docs/supabase.sql); nothing else in the app changes.
export const config = {
  storage: "local", // "local" | "supabase"

  supabase: {
    url: "",       // e.g. "https://xyzcompany.supabase.co"
    anonKey: "",   // public anon key (safe in the browser when RLS is on)
  },

  practice: {
    sessionSize: 10,      // questions per smart-review session
    strictAccents: false, // false = missing accents count as correct, with a note
  },
};
