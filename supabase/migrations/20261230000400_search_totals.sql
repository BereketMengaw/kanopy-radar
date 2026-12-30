-- Adds totals for the whole filtered set. Replacing keeps the existing grants.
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
    select c.id, c.value, c.start_date, c.end_date,
      -- 12 months, the same window as ENDING_SOON_MONTHS in the app.
      coalesce(c.end_date between today and (today + interval '12 months')::date, false) as ends_soon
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

-- Adds what we track for the same vendor and agency, by exact name, including this contract.
create or replace function public.contract_detail(p_id text, p_similar int default 5) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'project', public.contract_json(c),
    'similar', public.similar_contracts(c.id, p_similar),
    'vendorTotals', case when c.vendor is not null then (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(v.value), 0))
      from public.contracts v where v.vendor = c.vendor) end,
    'agencyTotals', case when c.agency is not null then (
      select jsonb_build_object('count', count(*), 'value', coalesce(sum(a.value), 0))
      from public.contracts a where a.agency = c.agency) end,
    'updatedAt', public.contracts_updated_at())
  from public.contracts c where c.id = p_id
$$;
