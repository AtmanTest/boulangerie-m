-- L'Atelier M — schéma de la base cloud (Supabase / Postgres)
-- À coller dans l'éditeur SQL d'un projet Supabase gratuit, puis exécuter.

create table if not exists public.settings (
  id         text primary key,
  version    integer not null default 0,
  data       jsonb   not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Démo : accès anon ouvert (le site est public ; la clé anon est publique par design).
-- Pour durcir : restreindre aux rôles service / auth selon vos besoins.
alter table public.settings enable row level security;

drop policy if exists "settings_select_anon" on public.settings;
create policy "settings_select_anon" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "settings_write_anon" on public.settings;
create policy "settings_write_anon" on public.settings
  for insert to anon, authenticated with check (true);

drop policy if exists "settings_update_anon" on public.settings;
create policy "settings_update_anon" on public.settings
  for update to anon, authenticated using (true) with check (true);

-- Ligne initiale
insert into public.settings (id, version, data)
values ('main', 0, '{}'::jsonb)
on conflict (id) do nothing;
