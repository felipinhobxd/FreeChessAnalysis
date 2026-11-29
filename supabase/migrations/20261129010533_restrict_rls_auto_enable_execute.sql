do $$
begin
  -- Supabase installs this function as an event-trigger helper. The trigger
  -- itself continues to run as its owner; public API roles do not need RPC
  -- permission to invoke the helper directly.
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;
