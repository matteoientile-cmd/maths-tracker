-- Colle ce SQL dans Supabase > SQL Editor > New query

create table if not exists progress (
  id            uuid primary key default gen_random_uuid(),
  exercise_id   text not null unique,   -- ex: "ch1_ex42"
  done          boolean not null default false,
  done_at       timestamptz
);

-- Activer Row Level Security (tout le monde peut lire/écrire pour l'instant)
alter table progress enable row level security;

create policy "Accès libre" on progress
  for all using (true) with check (true);
