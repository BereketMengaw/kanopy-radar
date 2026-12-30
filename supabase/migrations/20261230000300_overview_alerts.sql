-- UTC, the same "today" the pages use.
create or replace function public.contracts_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'UTC')::date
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
    'projectCount', (select count(*) from public.contracts),
    'totalValue', (select coalesce(sum(value), 0) from public.contracts),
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
      where c.start_date between d.today - 90 and d.today),
    'endingByMonth', (
      select jsonb_agg(jsonb_build_object(
        'month', to_char(d.first_month + make_interval(months => i), 'YYYY-MM'),
        'count', coalesce(m.count, 0), 'value', coalesce(m.value, 0)) order by i)
      from generate_series(0, p_ends_within_months - 1) i left join by_month m on m.position = i),
    'endingSoon', coalesce((
      select jsonb_agg(public.contract_json(n::public.contracts) order by n.end_date, n.value desc nulls last, n.id)
      from (select * from soon order by end_date, value desc nulls last, id limit 5) n), '[]'::jsonb),
    'topAgencies', public.contract_facet('agency', 5, true),
    'topVendors', public.contract_facet('vendor', 5, true),
    'updatedAt', public.contracts_updated_at())
  from dates d
$$;

create or replace function public.contract_detail(p_id text, p_similar int default 5) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'project', public.contract_json(c),
    'similar', public.similar_contracts(c.id, p_similar),
    'updatedAt', public.contracts_updated_at())
  from public.contracts c where c.id = p_id
$$;
