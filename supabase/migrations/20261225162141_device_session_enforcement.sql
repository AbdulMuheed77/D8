-- Enforce one active device per category and one active app session per student.
alter table public.sessions add column auth_session_id uuid;
create unique index sessions_auth_session_active_idx on public.sessions(auth_session_id)
  where ended_at is null and moved_at is null;
drop index public.devices_user_active_idx;
create unique index devices_one_active_per_kind_idx on public.devices(user_id, kind)
  where revoked_at is null;

create or replace function app_private.is_current_app_session()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.sessions s
    where s.user_id = (select auth.uid())
      and s.auth_session_id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid
      and s.ended_at is null and s.moved_at is null
  )
$$;
revoke all on function app_private.is_current_app_session() from public, anon;
grant execute on function app_private.is_current_app_session() to authenticated, service_role;

create function public.verify_app_session(p_session_hash text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(p_session_hash ~ '^[0-9a-f]{64}$', false) and exists (
    select 1 from public.sessions s
    where s.user_id = (select auth.uid())
      and s.auth_session_id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid
      and s.session_token_hash = p_session_hash
      and s.ended_at is null and s.moved_at is null
  )
$$;
revoke all on function public.verify_app_session(text) from public, anon;
grant execute on function public.verify_app_session(text) to authenticated;

-- A user may have only one outstanding reset request.
create unique index device_reset_requests_one_open_per_user_idx on public.device_reset_requests(user_id)
  where status = 'open';

-- Recheck application session in database functions; the proxy alone is not authorization.
create or replace function public.complete_onboarding(
  p_full_name text, p_whatsapp text, p_city text, p_learning_mode public.learning_mode
)
returns public.profiles language plpgsql security definer set search_path = ''
as $$
declare v_user_id uuid := (select auth.uid()); v_profile public.profiles;
begin
  if v_user_id is null or not app_private.is_current_app_session() then
    raise exception 'An active learning session is required' using errcode = '42501';
  end if;
  if char_length(trim(p_full_name)) not between 2 and 120 then raise exception 'Enter your full name' using errcode = '22023'; end if;
  if p_whatsapp !~ '^\+?[0-9][0-9 ()-]{7,19}$' then raise exception 'Enter a valid WhatsApp number' using errcode = '22023'; end if;
  if char_length(trim(p_city)) not between 2 and 100 then raise exception 'Enter your city' using errcode = '22023'; end if;
  update public.profiles set full_name = trim(p_full_name), whatsapp = trim(p_whatsapp), city = trim(p_city),
    learning_mode = p_learning_mode, is_onboarded = true, onboarded_at = now(), updated_at = now()
    where id = v_user_id and role = 'student' and status in ('pending', 'active') returning * into v_profile;
  if not found then raise exception 'This profile cannot complete onboarding' using errcode = '42501'; end if;
  return v_profile;
end;
$$;
revoke all on function public.complete_onboarding(text, text, text, public.learning_mode) from public, anon;
grant execute on function public.complete_onboarding(text, text, text, public.learning_mode) to authenticated;

create or replace function public.create_staff_invite(
  p_email text, p_role public.app_role, p_expires_at timestamptz
)
returns public.staff_invites language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid()); v_invite public.staff_invites; v_email text := lower(trim(p_email));
begin
  if v_actor is null or not app_private.is_current_app_session() or not app_private.is_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if p_role not in ('teacher', 'admin') then raise exception 'Only teacher and admin roles can be invited' using errcode = '22023'; end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Enter a valid email address' using errcode = '22023'; end if;
  if p_expires_at <= now() or p_expires_at > now() + interval '30 days' then raise exception 'Invite expiry must be within 30 days' using errcode = '22023'; end if;
  update public.staff_invites set revoked_at = now()
    where email = v_email and accepted_at is null and revoked_at is null and expires_at <= now();
  insert into public.staff_invites(email, role, invited_by, expires_at)
    values (v_email, p_role, v_actor, p_expires_at) returning * into v_invite;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'staff_invite_created', 'staff_invite', v_invite.id::text,
      jsonb_build_object('role', p_role, 'expires_at', p_expires_at));
  return v_invite;
end;
$$;
revoke all on function public.create_staff_invite(text, public.app_role, timestamptz) from public, anon;
grant execute on function public.create_staff_invite(text, public.app_role, timestamptz) to authenticated;

create or replace function public.claim_staff_invite()
returns public.app_role language plpgsql security definer set search_path = ''
as $$
declare v_user_id uuid := (select auth.uid()); v_email text := lower(coalesce((select auth.jwt() ->> 'email'), '')); v_invite public.staff_invites;
begin
  if v_user_id is null or v_email = '' then
    raise exception 'Sign in with the invited email' using errcode = '42501';
  end if;
  select * into v_invite from public.staff_invites
    where email = v_email and accepted_at is null and revoked_at is null and expires_at > now() for update;
  if not found then raise exception 'No active staff invitation matches this email' using errcode = '42501'; end if;
  update public.profiles set role = v_invite.role, status = 'active', updated_at = now()
    where id = v_user_id and role = 'student';
  if not found then raise exception 'This account already has a staff role or cannot accept an invitation' using errcode = '42501'; end if;
  update public.staff_invites set accepted_at = now() where id = v_invite.id;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_user_id, 'staff_invite_accepted', 'staff_invite', v_invite.id::text, jsonb_build_object('role', v_invite.role));
  return v_invite.role;
end;
$$;
revoke all on function public.claim_staff_invite() from public, anon;
grant execute on function public.claim_staff_invite() to authenticated;

create or replace function public.review_student_account(
  p_student_id uuid, p_status public.account_status, p_reason text
)
returns public.profiles language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid()); v_profile public.profiles;
begin
  if v_actor is null or not app_private.is_current_app_session() or not app_private.is_admin_or_owner() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_status not in ('active', 'paused', 'blocked', 'rejected') then raise exception 'Unsupported status transition' using errcode = '22023'; end if;
  if char_length(trim(coalesce(p_reason, ''))) < 3 then raise exception 'A review reason is required' using errcode = '22023'; end if;
  update public.profiles set status = p_status, status_reason = trim(p_reason), status_changed_by = v_actor,
    status_changed_at = now(), updated_at = now()
    where id = p_student_id and role = 'student' returning * into v_profile;
  if not found then raise exception 'Student profile not found' using errcode = 'P0002'; end if;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'student_status_changed', 'profile', p_student_id::text, jsonb_build_object('status', p_status));
  return v_profile;
end;
$$;
revoke all on function public.review_student_account(uuid, public.account_status, text) from public, anon;
grant execute on function public.review_student_account(uuid, public.account_status, text) to authenticated;

create function public.review_device_reset_request(
  p_request_id uuid, p_status public.reset_request_status, p_note text default null
)
returns public.device_reset_requests language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid()); v_request public.device_reset_requests;
begin
  if v_actor is null or not app_private.is_current_app_session() or not app_private.is_admin_or_owner() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_status not in ('approved', 'rejected') then raise exception 'Choose approved or rejected' using errcode = '22023'; end if;
  update public.device_reset_requests set status = p_status, reviewed_by = v_actor,
    review_note = left(trim(coalesce(p_note, '')), 1000), reviewed_at = now(), updated_at = now()
    where id = p_request_id and status = 'open' returning * into v_request;
  if not found then raise exception 'Open reset request not found' using errcode = 'P0002'; end if;
  if p_status = 'approved' then
    update public.devices set revoked_at = now(), updated_at = now()
      where user_id = v_request.user_id and kind = v_request.requested_kind and revoked_at is null;
    update public.sessions set moved_at = now()
      where user_id = v_request.user_id and ended_at is null and moved_at is null
        and device_id in (select d.id from public.devices d where d.user_id = v_request.user_id and d.kind = v_request.requested_kind);
  end if;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'device_reset_reviewed', 'device_reset_request', p_request_id::text, jsonb_build_object('status', p_status));
  return v_request;
end;
$$;
revoke all on function public.review_device_reset_request(uuid, public.reset_request_status, text) from public, anon;
grant execute on function public.review_device_reset_request(uuid, public.reset_request_status, text) to authenticated;

-- Clients may submit a reset request, but only the server-side RPC can approve it.
revoke update on public.device_reset_requests from authenticated;
drop policy staff_invites_owner_read on public.staff_invites;
create policy staff_invites_owner_read on public.staff_invites for select to authenticated
  using (app_private.is_current_app_session() and app_private.is_owner());
drop policy device_reset_request_review on public.device_reset_requests;
create policy device_reset_request_review on public.device_reset_requests for update to authenticated
  using (false) with check (false);
drop policy device_reset_request_read on public.device_reset_requests;
create policy device_reset_request_read on public.device_reset_requests for select to authenticated
  using (user_id = (select auth.uid()) or (app_private.is_current_app_session() and app_private.is_admin_or_owner()));
drop policy audit_log_admin_read on public.audit_log;
create policy audit_log_admin_read on public.audit_log for select to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
drop policy sessions_read_self_or_admin on public.sessions;
create policy sessions_read_self_or_admin on public.sessions for select to authenticated
  using (app_private.is_current_app_session() and (user_id = (select auth.uid()) or app_private.is_admin_or_owner()));

create or replace function app_private.is_current_app_session()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.sessions s
    where s.user_id = (select auth.uid())
      and s.auth_session_id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid
      and s.ended_at is null and s.moved_at is null
  )
$$;
revoke all on function app_private.is_current_app_session() from public, anon;
grant execute on function app_private.is_current_app_session() to authenticated, service_role;

-- This privileged RPC is callable only with the server-held service role key.
-- The app server first verifies the Supabase user and derives both cookie hashes.
create function public.register_device_session(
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
  v_moved_count integer := 0;
begin
  if p_user_id is null or p_auth_session_id is null then
    raise exception 'Verified user and auth session are required' using errcode = '22023';
  end if;
  if p_device_hash !~ '^[0-9a-f]{64}$' or p_session_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid device/session token format' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_user_id) then
    raise exception 'Profile not found' using errcode = '42501';
  end if;

  select * into v_device from public.devices d where d.cookie_hash = p_device_hash for update;
  if found then
    if v_device.user_id <> p_user_id or v_device.kind <> p_kind then
      raise exception 'This device token cannot be used for this account' using errcode = '42501';
    end if;
    if v_device.revoked_at is not null and exists (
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
    if exists (select 1 from public.devices d where d.user_id = p_user_id and d.kind = p_kind and d.revoked_at is null) then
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

  update public.sessions set moved_at = now()
    where user_id = p_user_id and ended_at is null and moved_at is null;
  get diagnostics v_moved_count = row_count;
  if v_moved_count > 0 then
    insert into public.audit_log(actor_id, action, entity_type, details)
      values (p_user_id, 'active_session_moved', 'session', '{}'::jsonb);
  end if;
  insert into public.sessions(user_id, device_id, session_token_hash, auth_session_id)
    values (p_user_id, v_device.id, p_session_hash, p_auth_session_id)
    returning * into v_session;
  return query select v_device.id, v_session.id;
end;
$$;
revoke all on function public.register_device_session(uuid, uuid, text, text, public.device_kind, text, text, text) from public, anon, authenticated;
grant execute on function public.register_device_session(uuid, uuid, text, text, public.device_kind, text, text, text) to service_role;

-- Every direct profile read/write from a signed-in app session also needs the current
-- un-moved auth session. Proxy redirects remain an optimistic UX check only.
drop policy profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated
  using (app_private.is_current_app_session() and (id = (select auth.uid()) or app_private.is_admin_or_owner()));
drop policy profiles_update_own_contact on public.profiles;
create policy profiles_update_own_contact on public.profiles for update to authenticated
  using (app_private.is_current_app_session() and id = (select auth.uid()) and role = 'student')
  with check (app_private.is_current_app_session() and id = (select auth.uid()) and role = 'student');

drop policy devices_read_self_or_admin on public.devices;
create policy devices_read_self_or_admin on public.devices for select to authenticated
  using (app_private.is_current_app_session() and (user_id = (select auth.uid()) or app_private.is_admin_or_owner()));
drop policy sessions_read_self_or_admin on public.sessions;
create policy sessions_read_self_or_admin on public.sessions for select to authenticated
  using (app_private.is_current_app_session() and (user_id = (select auth.uid()) or app_private.is_admin_or_owner()));

-- Token hashes are server-only. Browser clients only need device/session metadata.
revoke select on public.devices, public.sessions from authenticated;
grant select (id, user_id, kind, label, platform, browser, last_seen_at, revoked_at, created_at, updated_at)
  on public.devices to authenticated;
grant select (id, user_id, device_id, started_at, last_seen_at, ended_at, moved_at, created_at, auth_session_id)
  on public.sessions to authenticated;

comment on column public.sessions.auth_session_id is 'Verified Supabase auth session id used by RLS to reject moved sessions.';
