-- Keep one device per kind for non-admin users even when registrations race.
create or replace function app_private.enforce_device_slot_limit()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_role public.app_role;
  v_status public.account_status;
begin
  if new.revoked_at is not null then
    return new;
  end if;

  select p.role, p.status into v_role, v_status
    from public.profiles p where p.id = new.user_id;
  if not found then
    raise exception 'Profile not found' using errcode = '42501';
  end if;
  if v_role in ('admin', 'owner') and v_status = 'active' then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtext(new.user_id::text), hashtext(new.kind::text));
  if exists (
    select 1 from public.devices d
    where d.user_id = new.user_id and d.kind = new.kind
      and d.revoked_at is null and d.id is distinct from new.id
  ) then
    raise exception 'device_limit: a device already uses this slot' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function app_private.enforce_device_slot_limit() from public, anon, authenticated;
drop trigger if exists enforce_device_slot_limit on public.devices;
create trigger enforce_device_slot_limit
before insert or update of user_id, kind, revoked_at on public.devices
for each row execute function app_private.enforce_device_slot_limit();
