-- One row per ingest attempt. RLS with no policies, like contracts.
create table public.ingest_runs (
  id bigint generated always as identity primary key,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'success', 'skipped', 'failed')),
  -- The day USAspending.gov last updated its data, as it reported when the run started.
  source_date date,
  expected_count int,
  loaded_count int,
  error text
);
create index ingest_runs_success_idx on public.ingest_runs (finished_at desc) where status = 'success';
alter table public.ingest_runs enable row level security;
revoke all on public.ingest_runs from public, anon, authenticated;
grant select, insert, update on public.ingest_runs to service_role;

-- Replaces the served data in one transaction: either everything below happens or nothing does.
-- p_rows is the complete result of a run. Contracts missing from it have left the window.
create function public.apply_contracts(p_run_id bigint, p_rows jsonb, p_expected int) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  loaded int;
  existing int;
  removed int;
  stored int;
begin
  perform pg_advisory_xact_lock(hashtext('kanopy.apply_contracts'));
  select count(distinct r ->> 'id')::int into loaded from jsonb_array_elements(p_rows) r;
  select count(*)::int into existing from public.contracts;

  if loaded = 0 then
    raise exception 'Refusing to apply an empty load';
  end if;
  -- The source can change while it is being paged, so allow 1 percent (at least 5 rows).
  if p_expected is null or abs(loaded - p_expected) > greatest(5, ceil(p_expected * 0.01)) then
    raise exception 'Incomplete load: % of % contracts', loaded, p_expected;
  end if;
  -- A source fault can report a small count that the pages then match.
  if loaded < existing * 0.5 then
    raise exception 'Suspicious load: % contracts would replace %', loaded, existing;
  end if;

  insert into public.contracts as c (id, award_id, title, description, agency, sub_agency, vendor, value,
    start_date, end_date, industry, naics_code, refreshed_at)
  select r.id, r.award_id, r.title, r.description, r.agency, r.sub_agency, r.vendor, r.value,
    r.start_date, r.end_date, r.industry, r.naics_code, now()
  from jsonb_populate_recordset(null::public.contracts, p_rows) r
  on conflict (id) do update set
    award_id = excluded.award_id, title = excluded.title, description = excluded.description,
    agency = excluded.agency, sub_agency = excluded.sub_agency, vendor = excluded.vendor,
    value = excluded.value, start_date = excluded.start_date, end_date = excluded.end_date,
    industry = excluded.industry, naics_code = excluded.naics_code, refreshed_at = excluded.refreshed_at;

  delete from public.contracts c
  where not exists (select 1 from jsonb_array_elements(p_rows) r where r ->> 'id' = c.id);
  get diagnostics removed = row_count;
  select count(*)::int into stored from public.contracts;

  update public.ingest_runs
  set status = 'success', finished_at = now(), loaded_count = loaded, expected_count = p_expected
  where id = p_run_id;
  if not found then
    raise exception 'Unknown ingest run %', p_run_id;
  end if;
  return jsonb_build_object('loaded', loaded, 'removed', removed, 'stored', stored);
end
$$;

-- "Last updated" is the source's own date from the latest successful run.
create function public.contracts_updated_at() returns date
language sql stable set search_path = '' as $$
  select source_date from public.ingest_runs where status = 'success' order by finished_at desc limit 1
$$;

do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('apply_contracts', 'contracts_updated_at')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end
$$;

-- Same functions as before; only updatedAt changes. Replacing keeps their grants.
-- Returns {total, page, items, updatedAt}. A page past the end returns the last page.
create or replace function public.search_contracts(
  p_query text default '',
  p_agencies text[] default '{}',
  p_vendors text[] default '{}',
  p_min numeric default null,
  p_max numeric default null,
  p_ends_within_months int default null,
  p_sort text default 'value',
  p_page int default 1,
  p_page_size int default 25
) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  today date := public.contracts_today();
  query tsquery := public.contracts_tsquery(p_query);
  has_query boolean := btrim(coalesce(p_query, '')) <> '';
  size int := least(greatest(coalesce(p_page_size, 25), 1), 100);
  result jsonb;
begin
  with matched as materialized (
    select c.id, c.value, c.start_date, c.end_date
    from public.contracts c
    where (not has_query or c.search @@ query)
      and (coalesce(cardinality(p_agencies), 0) = 0 or c.agency = any (p_agencies))
      and (coalesce(cardinality(p_vendors), 0) = 0 or c.vendor = any (p_vendors))
      and (p_min is null or c.value >= p_min)
      and (p_max is null or c.value <= p_max)
      and (p_ends_within_months is null
        or c.end_date between today and (today + make_interval(months => p_ends_within_months))::date)
  ),
  totals as (
    select count(*)::int as total,
      least(greatest(coalesce(p_page, 1), 1), greatest(ceil(count(*)::numeric / size)::int, 1)) as page
    from matched
  ),
  ranked as (
    select m.id, row_number() over (order by
      case when p_sort = 'value' then m.value end desc nulls last,
      case when p_sort = 'newest' then m.start_date end desc nulls last,
      -- "ending": next to end first, then already ended (latest first), then unknown.
      case when p_sort = 'ending' then
        case when m.end_date >= today then 0 when m.end_date is not null then 1 else 2 end end,
      case when p_sort = 'ending' then abs(m.end_date - today) end,
      m.value desc nulls last, m.id) as position
    from matched m
  )
  select jsonb_build_object(
    'total', t.total,
    'page', t.page,
    'updatedAt', public.contracts_updated_at(),
    'items', coalesce((
      select jsonb_agg(public.contract_json(c) order by r.position)
      from ranked r join public.contracts c on c.id = r.id
      where r.position > (t.page - 1) * size and r.position <= t.page * size), '[]'::jsonb))
  into result
  from totals t;
  return result;
end
$$;

create or replace function public.contract_overview(p_ends_within_months int default 12) returns jsonb
language sql stable set search_path = '' as $$
  with soon as (
    select c.* from public.contracts c
    where c.end_date between public.contracts_today()
      and (public.contracts_today() + make_interval(months => p_ends_within_months))::date
  )
  select jsonb_build_object(
    'projectCount', (select count(*) from public.contracts),
    'totalValue', (select coalesce(sum(value), 0) from public.contracts),
    'endingSoonCount', (select count(*) from soon),
    'endingSoonValue', (select coalesce(sum(value), 0) from soon),
    'endingSoon', coalesce((
      select jsonb_agg(public.contract_json(n::public.contracts) order by n.end_date, n.value desc nulls last, n.id)
      from (select * from soon order by end_date, value desc nulls last, id limit 5) n), '[]'::jsonb),
    'topAgencies', public.contract_facet('agency', 5, true),
    'topVendors', public.contract_facet('vendor', 5, true),
    'updatedAt', public.contracts_updated_at())
$$;
