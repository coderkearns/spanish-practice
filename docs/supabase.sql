-- Supabase schema for the Spanish practice app.
-- One generic document table; the app stores each record's JSON in `data`.
-- Run in the Supabase SQL editor, then set storage: "supabase" in js/config.js.

create table if not exists public.records (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  collection text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, collection, id)
);

create index if not exists records_library_idx
  on public.records (user_id, collection, ((data->>'libraryId')));

alter table public.records enable row level security;

create policy "Own records: read"   on public.records for select using (auth.uid() = user_id);
create policy "Own records: insert" on public.records for insert with check (auth.uid() = user_id);
create policy "Own records: update" on public.records for update using (auth.uid() = user_id);
create policy "Own records: delete" on public.records for delete using (auth.uid() = user_id);
