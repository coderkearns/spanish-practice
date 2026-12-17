# ¡Practica! Spanish practice

A mobile-first Spanish study app. Your teacher's AI produces question libraries as JSON; you import them and practice with spaced repetition. Plain HTML/CSS/ES modules with no build step. Serve the folder with any static server (`npx serve .` or `python3 -m http.server`).

## Architecture

```
index.html            app shell (header, nav, <main>)
css/theme.css         DESIGN SYSTEM: tokens only. Swap this file to reskin.
css/app.css           semantic, element-first styles that only use tokens
js/main.js            bootstrap: config → storage → repo → router
js/config.js          backend choice + practice settings
js/router.js          #name / #name-id hash router
js/dom.js             h() element builder (text-only, no innerHTML), toast, copy, confirm
js/storage/           ADAPTERS: async get/list/put/remove(collection, id)
  adapter.js          the contract
  local.js            localStorage (MVP default)
  supabase.js         Supabase, one generic `records` table (docs/supabase.sql)
js/data/
  schema.js           parse + validate pasted/uploaded library JSON
  repo.js             Libraries & Progress repositories (the only storage callers)
  sample.js           demo library covering every type
js/domain/            pure logic, no DOM
  answers.js          answer matching (case/punctuation-insensitive, accent-lenient)
  mastery.js          Leitner boxes 0–5, due dates, mastery %
  session.js          session building: smart / all / missed / new
js/questions/         one module per question type + registry.js
js/views/             home, library, practice, import, prompt, data
```

Layering: views → repo → storage adapter. Views never touch storage, and domain code never touches the DOM.

## Switching to Supabase

1. Create a project and run `docs/supabase.sql` in the SQL editor.
2. Fill in `supabase.url` / `supabase.anonKey` in `js/config.js` and set `storage: "supabase"`.
3. Add a sign-in view (magic link: `adapter.client.auth.signInWithOtp({ email })`). Row-level security scopes rows to the signed-in user.
4. Move existing data: Data → Copy backup (on local), then Data → Restore (on Supabase).

## Adding a question type

Create `js/questions/my-type.js` exporting `{ type, aliases, label, describe, example, normalize, summary, render }` (see the typedef in `registry.js`), then add it to `TYPES` in `registry.js`. Import validation, practice and the teacher prompt pick it up automatically.

## Library JSON

```json
{
  "title": "Preterite vs imperfect",
  "description": "…",
  "level": "A2",
  "tags": ["grammar"],
  "instructions": [
    { "id": "preterite", "title": "The preterite", "content": "Use the preterite for completed past actions." }
  ],
  "questions": [
    { "type": "multiple_choice", "prompt": "…", "choices": ["…"], "answer": "…", "instructionId": "preterite" },
    { "type": "fill_blank", "sentence": "Ayer yo ___ (ir).", "answers": ["fui"] },
    { "type": "flashcard", "front": "…", "back": "…" },
    { "type": "translate", "prompt": "…", "answers": ["…"], "direction": "en-es" },
    { "type": "true_false", "statement": "…", "answer": false },
    { "type": "matching", "pairs": [["el perro", "the dog"], ["el gato", "the cat"]] },
    { "type": "word_order", "sentence": "Me gusta mucho la playa." }
  ]
}
```

Any question can also include `hint`, `explanation`, `tags`, `id` and an optional `instructionId` referencing a page in `instructions`. Instruction pages stay separate from questions and appear on the library page. Without an `id`, questions get a content hash, so re-importing an updated library keeps progress on unchanged questions.
