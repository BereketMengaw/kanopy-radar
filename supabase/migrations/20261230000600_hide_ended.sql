-- Ended contracts are left out of every list and figure unless a search asks for them.
-- contract_detail still opens one directly.

-- The only definition of "not ended". An unknown end date counts as not ended.
-- No "set search_path" here, so Postgres can inline it; every name is built in.
create function public.contract_is_open(p_end_date date) returns boolean
language sql stable as $$
  select p_end_date is null or p_end_date >= (now() at time zone 'UTC')::date
$$;
revoke all on function public.contract_is_open(date) from public, anon, authenticated;
grant execute on function public.contract_is_open(date) to service_role;

-- A new parameter means a new function, so the old one is dropped and access is set again.
drop function public.search_contracts(text, text[], text[], numeric, numeric, int, text, int, int);
create function public.search_contracts(
  p_query text default '',
  p_agencies text[] default '{}',
  p_vendors text[] default '{}',
  p_min numeric default null,
  p_max numeric default null,
  p_ends_within_months int default null,
  p_sort text default 'value',
  p_page int default 1,
  p_page_size int default 25,
  p_include_ended boolean default false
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
    select c.id, c.value, c.start_date, c.end_date,
      -- 12 months, the same window as ENDING_SOON_MONTHS in the app.
      coalesce(c.end_date between today and (today + interval '12 months')::date, false) as ends_soon
    from public.contracts c
    where (p_include_ended or public.contract_is_open(c.end_date))
      and (not has_query or c.search @@ query)
      and (coalesce(cardinality(p_agencies), 0) = 0 or c.agency = any (p_agencies))
      and (coalesce(cardinality(p_vendors), 0) = 0 or c.vendor = any (p_vendors))
      and (p_min is null or c.value >= p_min)
      and (p_max is null or c.value <= p_max)
      and (p_ends_within_months is null
        or c.end_date between today and (today + make_interval(months => p_ends_within_months))::date)
  ),
  totals as (
    select count(*)::int as total, coalesce(sum(value), 0) as total_value,
      count(*) filter (where ends_soon)::int as soon_count,
      coalesce(sum(value) filter (where ends_soon), 0) as soon_value,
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
    'totalValue', t.total_value,
    'endingSoon', jsonb_build_object('count', t.soon_count, 'value', t.soon_value),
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

revoke all on function public.search_contracts(text, text[], text[], numeric, numeric, int, text, int, int, boolean)
  from public, anon, authenticated;
grant execute on function public.search_contracts(text, text[], text[], numeric, numeric, int, text, int, int, boolean)
  to service_role;

-- Same functions as before plus the rule above. Replacing keeps their grants.
create or replace function public.contract_facet(p_kind text, p_limit int default null, p_by_value boolean default false)
returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', f.name, 'count', f.count, 'value', f.value) order by f.position), '[]'::jsonb)
  from (
    select g.*, row_number() over (order by
      case when p_by_value then g.value end desc, g.count desc, g.value desc, g.name) as position
    from (
      select case p_kind when 'agency' then c.agency when 'vendor' then c.vendor end as name,
        count(*)::int as count, coalesce(sum(c.value), 0) as value
      from public.contracts c where public.contract_is_open(c.end_date) group by 1
    ) g
    where g.name is not null
  ) f
  where p_limit is null or f.position <= p_limit
$$;

create or replace function public.similar_contracts(p_id text, p_limit int default 5) returns jsonb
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
    where public.contract_is_open(c.end_date)
    order by score desc, c.value desc nulls last, c.id
    limit least(greatest(p_limit, 1), 20)
  )
  select coalesce(jsonb_agg(public.contract_json(c) order by s.score desc, s.value desc nulls last, s.id), '[]'::jsonb)
  from scored s join public.contracts c on c.id = s.id
$$;

create or replace function public.contract_detail(p_id text, p_similar int default 5) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'project', public.contract_json(c),
    'similar', public.similar_contracts(c.id, p_similar),
    'vendorTotals', case when c.vendor is not null then (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(v.value), 0))
      from public.contracts v where v.vendor = c.vendor and public.contract_is_open(v.end_date)) end,
    'agencyTotals', case when c.agency is not null then (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(a.value), 0))
      from public.contracts a where a.agency = c.agency and public.contract_is_open(a.end_date)) end,
    'updatedAt', public.contracts_updated_at())
  from public.contracts c where c.id = p_id
$$;

create or replace function public.contract_overview(p_ends_within_months int default 12) returns jsonb
language sql stable set search_path = '' as $$
  with dates as (
    select public.contracts_today() as today,
      date_trunc('month', public.contracts_today()::timestamp)::date as first_month
  ),
  -- Same end date rule as search_contracts, so every figure matches its filtered list.
  soon as (
    select c.* from public.contracts c, dates d
    where c.end_date between d.today and (d.today + make_interval(months => p_ends_within_months))::date
  ),
  by_month as (
    -- The window ends partway through one extra month; those days count in the last entry.
    select least(
        (extract(year from s.end_date) - extract(year from d.first_month)) * 12
          + extract(month from s.end_date) - extract(month from d.first_month),
        p_ends_within_months - 1)::int as position,
      count(*)::int as count, coalesce(sum(s.value), 0) as value
    from soon s, dates d group by 1
  )
  select jsonb_build_object(
    'projectCount', (select count(*) from public.contracts c where public.contract_is_open(c.end_date)),
    'totalValue', (select coalesce(sum(c.value), 0) from public.contracts c where public.contract_is_open(c.end_date)),
    'endingSoonCount', (select count(*) from soon),
    'endingSoonValue', (select coalesce(sum(value), 0) from soon),
    'endingIn3Months', (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(c.value), 0))
      from public.contracts c
      where c.end_date between d.today and (d.today + interval '3 months')::date),
    'largeEndingIn6Months', (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(c.value), 0))
      from public.contracts c
      where c.value >= 50000000
        and c.end_date between d.today and (d.today + interval '6 months')::date),
    'recentlyStarted', (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(c.value), 0))
      from public.contracts c
      where c.start_date between d.today - 90 and d.today and public.contract_is_open(c.end_date)),
    'endingByMonth', (
      select jsonb_agg(jsonb_build_object(
        'month', to_char(d.first_month + make_interval(months => i), 'YYYY-MM'),
        'count', coalesce(m.count, 0), 'value', coalesce(m.value, 0)) order by i)
      from generate_series(0, p_ends_within_months - 1) i left join by_month m on m.position = i),
    -- The first five of /projects?min=50000000&ends=6 in its default order.
    'endingSoon', coalesce((
      select jsonb_agg(public.contract_json(n::public.contracts) order by n.value desc, n.id)
      from (
        select c.* from public.contracts c
        where c.value >= 50000000
          and c.end_date between d.today and (d.today + interval '6 months')::date
        order by c.value desc, c.id limit 5
      ) n), '[]'::jsonb),
    'topAgencies', public.contract_facet('agency', 5, true),
    'topVendors', public.contract_facet('vendor', 5, true),
    'updatedAt', public.contracts_updated_at())
  from dates d
$$;
