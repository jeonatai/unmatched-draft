-- Execute no SQL Editor do Supabase. Pode executar novamente.
create table if not exists public.ud_tournaments (
  code text primary key,
  revision bigint not null,
  is_open boolean not null,
  state jsonb not null
);
create index if not exists ud_tournaments_open on public.ud_tournaments (is_open);
create table if not exists public.ud_sessions (
  token_hash text primary key,
  data jsonb not null,
  expires_at bigint not null
);
create index if not exists ud_sessions_expiry on public.ud_sessions (expires_at);
create table if not exists public.ud_jobs (
  id text primary key,
  code text not null,
  payload jsonb not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ud_jobs_pending on public.ud_jobs (code, done, created_at);
create table if not exists public.ud_limits (
  key text primary key,
  hits integer not null,
  until_ms bigint not null
);
alter table public.ud_tournaments enable row level security;
alter table public.ud_sessions enable row level security;
alter table public.ud_jobs enable row level security;
alter table public.ud_limits enable row level security;
revoke all on public.ud_tournaments, public.ud_sessions, public.ud_jobs, public.ud_limits from public, anon, authenticated;
grant all on public.ud_tournaments, public.ud_sessions, public.ud_jobs, public.ud_limits to service_role;

-- A comparação de versão e a criação dos resultados pendentes são atômicas.
create or replace function public.ud_save(p_code text, p_expected bigint, p_state jsonb, p_jobs jsonb, p_session jsonb)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare changed integer; j jsonb;
begin
  if p_state->>'code' <> p_code or (p_state->>'revision')::bigint <> coalesce(p_expected, 0) + 1 then
    raise exception 'Versão inválida';
  end if;
  if p_expected is null then
    insert into ud_tournaments(code, revision, is_open, state)
      values(p_code, 1, coalesce((p_state->>'open')::boolean, false), p_state)
      on conflict do nothing;
  else
    update ud_tournaments set revision = p_expected + 1,
      is_open = coalesce((p_state->>'open')::boolean, false), state = p_state
      where code = p_code and revision = p_expected;
  end if;
  get diagnostics changed = row_count;
  if changed = 0 then return false; end if;
  for j in select value from jsonb_array_elements(coalesce(p_jobs, '[]'::jsonb)) loop
    insert into ud_jobs(id, code, payload) values(j->>'id', p_code, j) on conflict do nothing;
  end loop;
  if p_session is not null and p_session <> 'null'::jsonb then
    insert into ud_sessions(token_hash, data, expires_at)
      values(p_session->>'hash', p_session->'data', (p_session->'data'->>'expiresAt')::bigint);
  end if;
  return true;
end $$;

create or replace function public.ud_limit(p_key text, p_now bigint, p_window bigint, p_max integer)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare n integer;
begin
  insert into ud_limits(key, hits, until_ms) values(p_key, 1, p_now + p_window)
    on conflict (key) do update set
      hits = case when ud_limits.until_ms <= p_now then 1 else ud_limits.hits + 1 end,
      until_ms = case when ud_limits.until_ms <= p_now then p_now + p_window else ud_limits.until_ms end
    returning hits into n;
  if random() < 0.02 then
    delete from ud_limits where until_ms <= p_now;
    delete from ud_sessions where expires_at <= p_now;
  end if;
  return n <= p_max;
end $$;
revoke all on function public.ud_save(text,bigint,jsonb,jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.ud_limit(text,bigint,bigint,integer) from public, anon, authenticated;
grant execute on function public.ud_save(text,bigint,jsonb,jsonb,jsonb) to service_role;
grant execute on function public.ud_limit(text,bigint,bigint,integer) to service_role;
