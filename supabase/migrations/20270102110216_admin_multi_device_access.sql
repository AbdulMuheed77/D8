-- Admins and owners may sign in from multiple devices and keep concurrent sessions.
-- Student and teacher device/session rules remain unchanged.
drop index if exists public.devices_one_active_per_kind_idx;
create index if not exists devices_user_kind_active_idx
  on public.devices(user_id, kind) where revoked_at is null;

create or replace function public.register_device_session(
  p_user_id uuid,
  p_auth_session_id uuid,
  p_device_hash text,
  p_session_hash text,
  p_kind public.device_kind,
  p_label text,
  p_platform text,
  p_browser text
)
returns table(device_id uuid, app_session_id uuid)
language plpgsql security definer set search_path = ''
as $$
declare
  v_device public.devices;
  v_session public.sessions;
  v_role public.app_role;
  v_status public.account_status;
  v_unlimited_devices boolean := false;
  v_moved_count integer := 0;
begin
  if p_user_id is null or p_auth_session_id is null then
    raise exception 'Verified user and auth session are required' using errcode = '22023';
  end if;
  if p_device_hash !~ '^[0-9a-f]{64}$' or p_session_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid device/session token format' using errcode = '22023';
  end if;

  select p.role, p.status into v_role, v_status
    from public.profiles p where p.id = p_user_id;
  if not found then
    raise exception 'Profile not found' using errcode = '42501';
  end if;
  v_unlimited_devices := v_role in ('admin', 'owner') and v_status = 'active';

  select * into v_device from public.devices d where d.cookie_hash = p_device_hash for update;
  if found then
    if v_device.user_id <> p_user_id or v_device.kind <> p_kind then
      raise exception 'This device token cannot be used for this account' using errcode = '42501';
    end if;
    if v_device.revoked_at is not null and not v_unlimited_devices and exists (
      select 1 from public.devices d
      where d.user_id = p_user_id and d.kind = p_kind and d.revoked_at is null and d.id <> v_device.id
    ) then
      raise exception 'device_limit: a device already uses this slot' using errcode = 'P0001';
    end if;
    update public.devices set revoked_at = null, label = left(p_label, 100),
      platform = left(p_platform, 80), browser = left(p_browser, 80),
      last_seen_at = now(), updated_at = now()
      where id = v_device.id returning * into v_device;
  else
    if not v_unlimited_devices and exists (
      select 1 from public.devices d where d.user_id = p_user_id and d.kind = p_kind and d.revoked_at is null
    ) then
      raise exception 'device_limit: a device already uses this slot' using errcode = 'P0001';
    end if;
    insert into public.devices(user_id, kind, label, platform, browser, cookie_hash)
      values (p_user_id, p_kind, left(p_label, 100), left(p_platform, 80), left(p_browser, 80), p_device_hash)
      returning * into v_device;
  end if;

  select * into v_session from public.sessions s
    where s.user_id = p_user_id and s.auth_session_id = p_auth_session_id
      and s.ended_at is null and s.moved_at is null
    for update;
  if found then
    update public.sessions set last_seen_at = now() where id = v_session.id;
    return query select v_device.id, v_session.id;
    return;
  end if;

  if not v_unlimited_devices then
    update public.sessions set moved_at = now()
      where user_id = p_user_id and ended_at is null and moved_at is null;
    get diagnostics v_moved_count = row_count;
    if v_moved_count > 0 then
      insert into public.audit_log(actor_id, action, entity_type, details)
        values (p_user_id, 'active_session_moved', 'session', '{}'::jsonb);
    end if;
  end if;

  insert into public.sessions(user_id, device_id, session_token_hash, auth_session_id)
    values (p_user_id, v_device.id, p_session_hash, p_auth_session_id)
    returning * into v_session;
  return query select v_device.id, v_session.id;
end;
$$;

revoke all on function public.register_device_session(uuid, uuid, text, text, public.device_kind, text, text, text) from public, anon, authenticated;
grant execute on function public.register_device_session(uuid, uuid, text, text, public.device_kind, text, text, text) to service_role;

create or replace function public.review_device_reset_request(
  p_request_id uuid, p_status public.reset_request_status, p_note text default null
)
returns public.device_reset_requests language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_request public.device_reset_requests;
  v_target_role public.app_role;
begin
  if v_actor is null or not app_private.is_current_app_session() or not app_private.is_admin_or_owner() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_status not in ('approved', 'rejected') then
    raise exception 'Choose approved or rejected' using errcode = '22023';
  end if;
  update public.device_reset_requests set status = p_status, reviewed_by = v_actor,
    review_note = left(trim(coalesce(p_note, '')), 1000), reviewed_at = now(), updated_at = now()
    where id = p_request_id and status = 'open' returning * into v_request;
  if not found then
    raise exception 'Open reset request not found' using errcode = 'P0002';
  end if;

  if p_status = 'approved' then
    select role into v_target_role from public.profiles where id = v_request.user_id;
    if v_target_role not in ('admin', 'owner') then
      update public.devices set revoked_at = now(), updated_at = now()
        where user_id = v_request.user_id and kind = v_request.requested_kind and revoked_at is null;
      update public.sessions set moved_at = now()
        where user_id = v_request.user_id and ended_at is null and moved_at is null
          and device_id in (select d.id from public.devices d where d.user_id = v_request.user_id and d.kind = v_request.requested_kind);
    else
      update public.device_reset_requests
        set review_note = 'Admin and owner accounts already have multi-device sign-in. No devices were revoked.'
        where id = v_request.id returning * into v_request;
    end if;
  end if;

  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'device_reset_reviewed', 'device_reset_request', p_request_id::text,
      jsonb_build_object('status', p_status));
  return v_request;
end;
$$;

revoke all on function public.review_device_reset_request(uuid, public.reset_request_status, text) from public, anon;
grant execute on function public.review_device_reset_request(uuid, public.reset_request_status, text) to authenticated;
