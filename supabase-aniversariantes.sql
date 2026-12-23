-- Rode só este arquivo no Supabase: SQL Editor → New query → cole → Run
-- 11) Aniversariantes (todos veem; só líderes adicionam e apagam). Guarda só dia e mês.
create table if not exists public.aniversariantes (
  id        bigint generated always as identity primary key,
  nome      text     not null check (char_length(trim(nome)) between 1 and 60),
  dia       smallint not null,
  mes       smallint not null check (mes between 1 and 12),
  criado_em timestamptz not null default now(),
  check (dia between 1 and case when mes = 2 then 29 when mes in (4, 6, 9, 11) then 30 else 31 end)
);
create unique index if not exists aniversariantes_nome_unico on public.aniversariantes (lower(trim(nome)));
alter table public.aniversariantes enable row level security;
drop policy if exists "niver: todos veem"   on public.aniversariantes;
drop policy if exists "niver: lider adiciona" on public.aniversariantes;
drop policy if exists "niver: lider apaga"  on public.aniversariantes;
create policy "niver: todos veem"     on public.aniversariantes for select to anon, authenticated using (true);
create policy "niver: lider adiciona" on public.aniversariantes for insert to authenticated with check (public.eh_lider());
create policy "niver: lider apaga"    on public.aniversariantes for delete to authenticated using (public.eh_lider());
grant select on public.aniversariantes to anon, authenticated;
grant insert, delete on public.aniversariantes to authenticated;
