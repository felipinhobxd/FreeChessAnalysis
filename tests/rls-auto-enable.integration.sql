begin;

do $$
begin
  -- The stock PostgreSQL CI database does not install Supabase's default
  -- event trigger, so this assertion is conditional there.
  if to_regprocedure('public.rls_auto_enable()') is not null then
    if pg_catalog.has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE') or
       pg_catalog.has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE') then
      raise exception 'RLS auto-enable event function must not be callable by public API roles';
    end if;
  end if;
end
$$;

rollback;
