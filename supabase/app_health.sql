-- Public database health check used by the daily keep-alive workflow
-- (.github/workflows/supabase-keep-alive.yml).
--
-- Free-plan Supabase projects pause after a week of low database
-- activity. The workflow calls this function once a day with the anon
-- key, which is a real database request and keeps the project active
-- while DataDojo is being tested. It returns only the database clock:
-- no table data is exposed.
--
-- Run this in the Supabase SQL Editor. It is idempotent and safe to rerun.

create or replace function public.app_health_check()
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select now();
$$;

revoke all on function public.app_health_check() from public;
grant execute on function public.app_health_check()
  to anon, authenticated, service_role;
