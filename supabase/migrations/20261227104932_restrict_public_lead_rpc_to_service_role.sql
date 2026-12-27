-- The intake function is reachable only from trusted server code.
revoke all on function public.submit_lead(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.submit_lead(text, text, text, text, boolean) to service_role;
