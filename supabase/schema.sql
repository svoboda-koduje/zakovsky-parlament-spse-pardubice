-- ==========================================================================
-- Databáze a bezpečnostní pravidla (Supabase → SQL Editor → vložit → Run).
-- Skript lze spustit opakovaně.
-- Zápis smí POUZE přihlášení uživatelé, jejichž e-mail je v tabulce admins.
-- ==========================================================================

-- 1) Seznam administrátorů (z webu ho nelze číst ani měnit)
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

insert into public.admins (email) values
  ('svoboda@spse.cz'),
  ('kopack.li24@zaci.spse.cz')
on conflict do nothing;

-- Je přihlášený uživatel administrátor? (vyžaduje i potvrzený e-mail)
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    join public.admins a on a.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2) Obsah webu
create table if not exists public.obsah (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('aktuality','udalosti','vysledky','krajska','dokumenty','vedeni')),
  data jsonb not null check (pg_column_size(data) < 60000),
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.obsah enable row level security;
revoke all on public.obsah from anon, authenticated;
grant select on public.obsah to anon;
grant select, insert, update, delete on public.obsah to authenticated;

drop policy if exists "cteni zverejneneho" on public.obsah;
create policy "cteni zverejneneho" on public.obsah for select
  to anon, authenticated using (published or public.is_admin());
drop policy if exists "admin vklada" on public.obsah;
create policy "admin vklada" on public.obsah for insert
  to authenticated with check (public.is_admin());
drop policy if exists "admin upravuje" on public.obsah;
create policy "admin upravuje" on public.obsah for update
  to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin maze" on public.obsah;
create policy "admin maze" on public.obsah for delete
  to authenticated using (public.is_admin());

-- 3) Podněty: kdokoli smí poslat, číst smí jen administrátoři
create table if not exists public.podnety (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kategorie text not null check (char_length(kategorie) between 1 and 60),
  text text not null check (char_length(text) between 10 and 3000),
  jmeno text check (char_length(jmeno) <= 100),
  email text check (char_length(email) <= 150),
  stav text not null default 'nový' check (stav in ('nový','na programu','u vedení školy','vyřízeno'))
);
alter table public.podnety enable row level security;
revoke all on public.podnety from anon, authenticated;
-- Odesílatel nemůže nastavit stav ani datum
grant insert (kategorie, text, jmeno, email) on public.podnety to anon, authenticated;
grant select, delete on public.podnety to authenticated;
grant update (stav) on public.podnety to authenticated;

drop policy if exists "kdokoli posle" on public.podnety;
create policy "kdokoli posle" on public.podnety for insert
  to anon, authenticated with check (true);
drop policy if exists "admin cte podnety" on public.podnety;
create policy "admin cte podnety" on public.podnety for select
  to authenticated using (public.is_admin());
drop policy if exists "admin meni stav" on public.podnety;
create policy "admin meni stav" on public.podnety for update
  to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin maze podnety" on public.podnety;
create policy "admin maze podnety" on public.podnety for delete
  to authenticated using (public.is_admin());

-- Jednoduchá ochrana proti zahlcení: nejvýše 30 podnětů za 10 minut celkem
create or replace function public.limit_podnetu()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.podnety where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'Příliš mnoho podnětů najednou, zkus to později.';
  end if;
  return new;
end;
$$;
-- Funkce běží s právy vlastníka, proto ji nikdo nesmí volat přímo z webu.
revoke all on function public.limit_podnetu() from public, anon, authenticated;
drop trigger if exists limit_podnetu on public.podnety;
create trigger limit_podnetu before insert on public.podnety
  for each row execute function public.limit_podnetu();

-- 4) Soubory (PDF zápisy, fotografie): veřejné čtení, zápis jen admin
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('soubory', 'soubory', true, 10485760,
        array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "zp admin cte soubory" on storage.objects;
create policy "zp admin cte soubory" on storage.objects for select
  to authenticated using (bucket_id = 'soubory' and public.is_admin());
drop policy if exists "zp admin nahrava" on storage.objects;
create policy "zp admin nahrava" on storage.objects for insert
  to authenticated with check (bucket_id = 'soubory' and public.is_admin());
drop policy if exists "zp admin upravuje" on storage.objects;
create policy "zp admin upravuje" on storage.objects for update
  to authenticated using (bucket_id = 'soubory' and public.is_admin());
drop policy if exists "zp admin maze soubory" on storage.objects;
create policy "zp admin maze soubory" on storage.objects for delete
  to authenticated using (bucket_id = 'soubory' and public.is_admin());

-- Kontrola: musí vrátit právě dva řádky
select email from public.admins order by email;
