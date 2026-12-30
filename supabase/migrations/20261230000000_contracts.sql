-- Contracts loaded from USAspending.gov by scripts/ingest.mjs.
-- Only the server (service_role) may read or write any of this.

create table public.contracts (
  id text primary key,
  award_id text not null,
  title text not null,
  description text,
  agency text,
  sub_agency text,
  vendor text,
  value numeric(18, 2),
  start_date date,
  end_date date,
  industry text,
  naics_code text,
  refreshed_at timestamptz not null default now(),
  -- Punctuation is dropped first so "SAM.GOV", "O&M" and "DODIN/DISN" split into words.
  -- "simple" keeps words such as IT that English treats as noise; "english" adds stemming.
  search tsvector generated always as (
    to_tsvector('simple'::regconfig, regexp_replace(
      coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || coalesce(agency, '') || ' ' ||
      coalesce(sub_agency, '') || ' ' || coalesce(vendor, '') || ' ' || award_id || ' ' || coalesce(industry, ''),
      '[^[:alnum:]]+', ' ', 'g'))
    ||
    to_tsvector('english'::regconfig, regexp_replace(
      coalesce(title, '') || ' ' || coalesce(description, ''),
      '[^[:alnum:]]+', ' ', 'g'))
  ) stored
);

create index contracts_search_idx on public.contracts using gin (search);
create index contracts_agency_idx on public.contracts (agency);
create index contracts_vendor_idx on public.contracts (vendor);
create index contracts_value_idx on public.contracts (value desc nulls last, id);
create index contracts_end_date_idx on public.contracts (end_date, id);
create index contracts_start_date_idx on public.contracts (start_date desc nulls last, id);
create index contracts_naics_idx on public.contracts (naics_code);

-- RLS on with no policies: anon and authenticated get nothing, even with a valid login.
alter table public.contracts enable row level security;
revoke all on public.contracts from public, anon, authenticated;
grant select, insert, update, delete on public.contracts to service_role;

-- US Eastern, because these are US government dates.
create function public.contracts_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/New_York')::date
$$;

-- Every word must match. Words of 3+ letters also match as prefixes ("cyber" finds "cybersecurity").
create function public.contracts_tsquery(p_query text) returns tsquery
language plpgsql stable set search_path = '' as $$
declare
  word text;
  term text;
  part tsquery;
  result tsquery;
begin
  foreach word in array regexp_split_to_array(lower(coalesce(p_query, '')), '[^[:alnum:]]+') loop
    continue when word = '';
    -- Skip filler such as "the" and "of", but keep "it" (information technology).
    continue when word <> 'it'
      and to_tsvector('pg_catalog.english', word) = ''::tsvector;
    term := case when length(word) >= 3 then word || ':*' else word end;
    part := to_tsquery('pg_catalog.simple', term);
    if word <> 'it' then
      part := part || to_tsquery('pg_catalog.english', term);
    end if;
    result := case when result is null then part else result && part end;
  end loop;
  return result;
end
$$;

create function public.contract_json(c public.contracts) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object(
    'id', c.id, 'awardId', c.award_id, 'title', c.title, 'description', c.description,
    'agency', c.agency, 'subAgency', c.sub_agency, 'vendor', c.vendor, 'value', c.value,
    'startDate', c.start_date, 'endDate', c.end_date, 'industry', c.industry)
$$;

-- Returns {total, page, items, updatedAt}. A page past the end returns the last page.
create function public.search_contracts(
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
    'updatedAt', (select max(refreshed_at) from public.contracts),
    'items', coalesce((
      select jsonb_agg(public.contract_json(c) order by r.position)
      from ranked r join public.contracts c on c.id = r.id
      where r.position > (t.page - 1) * size and r.position <= t.page * size), '[]'::jsonb))
  into result
  from totals t;
  return result;
end
$$;

-- p_kind is 'agency' or 'vendor'. Highest count first; one jsonb value, so no row limit applies.
create function public.contract_facet(p_kind text, p_limit int default null, p_by_value boolean default false)
returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', f.name, 'count', f.count, 'value', f.value) order by f.position), '[]'::jsonb)
  from (
    select g.*, row_number() over (order by
      case when p_by_value then g.value end desc, g.count desc, g.value desc, g.name) as position
    from (
      select case p_kind when 'agency' then c.agency when 'vendor' then c.vendor end as name,
        count(*)::int as count, coalesce(sum(c.value), 0) as value
      from public.contracts c group by 1
    ) g
    where g.name is not null
  ) f
  where p_limit is null or f.position <= p_limit
$$;

create function public.contract_facets() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'agencies', public.contract_facet('agency'),
    'vendors', public.contract_facet('vendor'))
$$;

create function public.contract_overview(p_ends_within_months int default 12) returns jsonb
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
    'updatedAt', (select max(refreshed_at) from public.contracts))
$$;

-- Same industry, ranked by shared title words and closeness in value.
create function public.similar_contracts(p_id text, p_limit int default 5) returns jsonb
language sql stable set search_path = '' as $$
  with base as (
    select c.id, c.naics_code, c.value, array(
      select unnest(tsvector_to_array(to_tsvector('pg_catalog.english', regexp_replace(c.title, '[^[:alnum:]]+', ' ', 'g'))))
      except
      -- Words found in most titles say nothing about similarity.
      select unnest(array['support', 'servic', 'system', 'task', 'order', 'contract', 'inform', 'technolog',
        'program', 'develop', 'oper', 'mainten', 'manag', 'award', 'provid', 'softwar', 'enterpris', 'base'])
    ) as words
    from public.contracts c where c.id = p_id
  ),
  scored as (
    select c.id, c.value,
      2.0 * (select count(*) from unnest(b.words) w where c.search @@ (quote_literal(w)::tsquery))
        / greatest(cardinality(b.words), 1)
      + case when c.value > 0 and b.value > 0 then 1 / (1 + abs(ln(c.value / b.value))) else 0 end as score
    from public.contracts c join base b on c.naics_code = b.naics_code and c.id <> b.id
    order by score desc, c.value desc nulls last, c.id
    limit least(greatest(p_limit, 1), 20)
  )
  select coalesce(jsonb_agg(public.contract_json(c) order by s.score desc, s.value desc nulls last, s.id), '[]'::jsonb)
  from scored s join public.contracts c on c.id = s.id
$$;

-- Functions are executable by everyone by default, so close each one explicitly.
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in (
      'contracts_today', 'contracts_tsquery', 'contract_json', 'search_contracts',
      'contract_facet', 'contract_facets', 'contract_overview', 'similar_contracts')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end
$$;
