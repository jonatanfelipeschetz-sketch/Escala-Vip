-- Rode este arquivo no Supabase: SQL Editor → New query → cole → Run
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
