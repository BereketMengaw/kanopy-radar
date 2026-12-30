-- One contract plus similar ones, in a single round trip. Null when the id is unknown.
create function public.contract_detail(p_id text, p_similar int default 5) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'project', public.contract_json(c),
    'similar', public.similar_contracts(c.id, p_similar))
  from public.contracts c where c.id = p_id
$$;

revoke all on function public.contract_detail(text, int) from public, anon, authenticated;
grant execute on function public.contract_detail(text, int) to service_role;
