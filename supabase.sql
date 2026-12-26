-- =====================================================================
-- ESCALA MINISTÉRIO VIP — banco de dados no Supabase
-- Cole tudo isto em: Supabase → SQL Editor → New query → Run
-- =====================================================================

-- 1) Pedidos de troca
create table if not exists public.trocas (
  id            bigint generated always as identity primary key,
  culto_data    date        not null,
  culto_horario text        not null default '',
  culto_nome    text,
  funcao        text        not null,
  pessoa        text        not null,
  motivo        text,
  sugestao      text,
  substituto    text,
  status        text        not null default 'pendente'
                check (status in ('pendente', 'aprovada', 'recusada')),
  criado_em     timestamptz not null default now(),
  resolvido_em  timestamptz,
  resolvido_por text
);

-- 2) Quem é líder (só esses e-mails entram na área do líder)
create table if not exists public.lideres (
  email text primary key,
  nome  text not null
);

-- Cadastre os líderes à parte, direto no SQL Editor (não guarde e-mails reais neste arquivo):
--   insert into public.lideres (email, nome) values ('email@exemplo.com', 'Nome')
--   on conflict (email) do update set nome = excluded.nome;

-- 3) Função que responde "quem está logado é líder?"
create or replace function public.eh_lider()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.lideres
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 4) Regras de acesso (RLS)
alter table public.trocas    enable row level security;
alter table public.lideres   enable row level security;


drop policy if exists "trocas: cooperador pede"       on public.trocas;
drop policy if exists "trocas: todos veem aprovadas"  on public.trocas;
drop policy if exists "trocas: lider ve tudo"         on public.trocas;
drop policy if exists "trocas: lider resolve"         on public.trocas;
create policy "trocas: cooperador pede"      on public.trocas for insert to anon, authenticated
  with check (status = 'pendente' and substituto is null and resolvido_em is null);
create policy "trocas: todos veem aprovadas" on public.trocas for select to anon, authenticated
  using (status = 'aprovada');
create policy "trocas: lider ve tudo"        on public.trocas for select to authenticated
  using (public.eh_lider());
create policy "trocas: lider resolve"        on public.trocas for update to authenticated
  using (public.eh_lider()) with check (public.eh_lider());

drop policy if exists "lideres: so lider le" on public.lideres;
create policy "lideres: so lider le" on public.lideres for select to authenticated
  using (public.eh_lider());

-- 5) Permissões da API
grant usage on schema public to anon, authenticated;
grant select, insert          on public.trocas    to anon;
grant select, insert, update  on public.trocas    to authenticated;
grant select                  on public.lideres   to authenticated;
grant execute on function public.eh_lider() to anon, authenticated;

-- 6) Pedido de troca único por vaga (se a pessoa tocar nos dois botões, vale só 1 pedido)
delete from public.trocas a using public.trocas b
  where a.status = 'pendente' and b.status = 'pendente'
    and a.culto_data = b.culto_data and a.culto_horario = b.culto_horario
    and a.funcao = b.funcao and a.pessoa = b.pessoa and a.id > b.id;
create unique index if not exists trocas_pendente_unica
  on public.trocas (culto_data, culto_horario, funcao, pessoa) where status = 'pendente';

-- 7) Disponibilidades (respostas do formulário de indisponibilidades) — só líderes enxergam
create table if not exists public.disponibilidades (
  nome_chave    text primary key,
  nome          text not null,
  equipe        text,
  respondido_em timestamptz,
  datas         date[] not null default '{}',
  atualizado_em timestamptz not null default now()
);
alter table public.disponibilidades enable row level security;
drop policy if exists "disp: lider tudo" on public.disponibilidades;
create policy "disp: lider tudo" on public.disponibilidades for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select, insert, update, delete on public.disponibilidades to authenticated;

-- 8) Escala publicada pela Simulação de escala (todos veem; só líderes gravam)
create table if not exists public.escala_publicada (
  culto_data    date not null,
  culto_horario text not null default '',
  funcao        text not null,
  pessoa        text not null,
  publicado_em  timestamptz not null default now(),
  primary key (culto_data, culto_horario, funcao)
);
alter table public.escala_publicada enable row level security;
drop policy if exists "pub: todos veem" on public.escala_publicada;
drop policy if exists "pub: lider grava" on public.escala_publicada;
create policy "pub: todos veem"  on public.escala_publicada for select to anon, authenticated using (true);
create policy "pub: lider grava" on public.escala_publicada for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select on public.escala_publicada to anon, authenticated;
grant insert, update, delete on public.escala_publicada to authenticated;

-- 9) Configurações (só líderes): guarda o link da planilha de respostas
create table if not exists public.configuracoes (
  chave text primary key,
  valor text not null
);
alter table public.configuracoes enable row level security;
drop policy if exists "cfg: lider tudo" on public.configuracoes;
create policy "cfg: lider tudo" on public.configuracoes for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select, insert, update, delete on public.configuracoes to authenticated;

-- 10) Pedidos de oração (todos veem e podem publicar; só líderes apagam)
create table if not exists public.pedidos_oracao (
  id        bigint generated always as identity primary key,
  nome      text check (nome is null or char_length(nome) <= 60),
  pedido    text not null check (char_length(pedido) between 1 and 600),
  criado_em timestamptz not null default now()
);
alter table public.pedidos_oracao enable row level security;
drop policy if exists "oracao: todos veem"   on public.pedidos_oracao;
drop policy if exists "oracao: todos criam"  on public.pedidos_oracao;
drop policy if exists "oracao: lider apaga"  on public.pedidos_oracao;
create policy "oracao: todos veem"  on public.pedidos_oracao for select to anon, authenticated using (true);
create policy "oracao: todos criam" on public.pedidos_oracao for insert to anon, authenticated
  with check (char_length(pedido) between 1 and 600 and (nome is null or char_length(nome) <= 60));
create policy "oracao: lider apaga" on public.pedidos_oracao for delete to authenticated using (public.eh_lider());
grant select, insert on public.pedidos_oracao to anon, authenticated;
grant delete on public.pedidos_oracao to authenticated;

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

-- 12) Indisponibilidades pelo formulário do site
create table if not exists public.disponibilidades (
  nome_chave    text primary key,
  nome          text not null,
  equipe        text,
  respondido_em timestamptz,
  datas         date[] not null default '{}',
  atualizado_em timestamptz not null default now()
);
alter table public.disponibilidades enable row level security;
drop policy if exists "disp: lider tudo" on public.disponibilidades;
create policy "disp: lider tudo" on public.disponibilidades for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select, insert, update, delete on public.disponibilidades to authenticated;

-- meses que a pessoa respondeu (as respostas já importadas são aproveitadas)
alter table public.disponibilidades add column if not exists meses text[] not null default '{}';
update public.disponibilidades
  set meses = array(select distinct to_char(d, 'YYYY-MM') from unnest(datas) d order by 1)
  where meses = '{}' and datas <> '{}';

-- Envio sem login: grava só o mês informado e preserva os outros
create or replace function public.enviar_indisponibilidade(p_nome text, p_equipe text, p_mes text, p_datas date[])
returns void language plpgsql security definer set search_path = public as $$
declare
  v_nome   text := trim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g'));
  v_equipe text := trim(coalesce(p_equipe, ''));
  v_datas  date[] := coalesce(p_datas, '{}');
  v_chave  text;
begin
  v_chave := trim(regexp_replace(lower(translate(v_nome,
    'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ',
    'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn')), '[^a-z0-9]+', ' ', 'g'));
  if v_chave = '' or char_length(v_nome) > 60 or v_equipe = '' or char_length(v_equipe) > 40
     or p_mes is null or p_mes !~ '^\d{4}-(0[1-9]|1[0-2])$'
     or p_mes < to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM')
     or cardinality(v_datas) > 31
     or exists (select 1 from unnest(v_datas) d where d is null or to_char(d, 'YYYY-MM') <> p_mes) then
    raise exception 'dados invalidos';
  end if;
  insert into public.disponibilidades as t (nome_chave, nome, equipe, respondido_em, datas, meses, atualizado_em)
  values (v_chave, v_nome, v_equipe, now(), v_datas, array[p_mes], now())
  on conflict (nome_chave) do update set
    equipe = excluded.equipe,
    respondido_em = now(),
    atualizado_em = now(),
    datas = array(select d from unnest(t.datas) d where to_char(d, 'YYYY-MM') <> p_mes
                  union select d from unnest(excluded.datas) d order by 1),
    meses = array(select m from unnest(t.meses) m union select p_mes order by 1);
end $$;

-- Listas do formulário: só nomes e equipes, sem datas
create or replace function public.listas_indisponibilidade()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'nomes',   coalesce((select json_agg(nome order by nome) from public.disponibilidades), '[]'::json),
    'equipes', coalesce((select json_agg(distinct equipe) from public.disponibilidades where coalesce(equipe, '') <> ''), '[]'::json));
$$;
grant execute on function public.enviar_indisponibilidade(text, text, text, date[]) to anon, authenticated;
grant execute on function public.listas_indisponibilidade() to anon, authenticated;

-- 11) Cultos com a equipe apagada pela liderança (as vagas ficam "a definir" e viram pendência na Área do líder)
create table if not exists public.cultos_limpos (
  culto_data    date not null,
  culto_horario text not null default '',
  funcoes       text[] not null default '{}',
  limpo_em      timestamptz not null default now(),
  limpo_por     text,
  primary key (culto_data, culto_horario)
);
alter table public.cultos_limpos enable row level security;
drop policy if exists "limpos: todos veem"  on public.cultos_limpos;
drop policy if exists "limpos: lider grava" on public.cultos_limpos;
create policy "limpos: todos veem"  on public.cultos_limpos for select to anon, authenticated using (true);
create policy "limpos: lider grava" on public.cultos_limpos for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select on public.cultos_limpos to anon, authenticated;
grant insert, update, delete on public.cultos_limpos to authenticated;
