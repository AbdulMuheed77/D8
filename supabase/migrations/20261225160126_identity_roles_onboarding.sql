-- Identity, role, onboarding, and access-control foundation.
create extension if not exists pgcrypto with schema extensions;

create type public.app_role as enum ('student', 'teacher', 'admin', 'owner');
create type public.account_status as enum ('pending', 'active', 'paused', 'blocked', 'rejected');
create type public.learning_mode as enum ('online', 'campus');
create type public.device_kind as enum ('phone', 'laptop');
create type public.reset_request_status as enum ('open', 'approved', 'rejected', 'cancelled');

create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  student_number text unique,
  full_name text not null default '',
  whatsapp text,
  city text,
  learning_mode public.learning_mode,
  avatar_path text,
  role public.app_role not null default 'student',
  status public.account_status not null default 'pending',
  status_reason text,
  status_changed_by uuid references public.profiles(id),
  status_changed_at timestamptz,
  is_onboarded boolean not null default false,
  onboarded_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_name_length check (char_length(full_name) <= 120),
  constraint profiles_whatsapp_format check (whatsapp is null or whatsapp ~ '^\+?[0-9][0-9 ()-]{7,19}$'),
  constraint profiles_city_length check (city is null or char_length(city) between 2 and 100),
  constraint profiles_onboarding_consistent check ((is_onboarded and onboarded_at is not null) or (not is_onboarded and onboarded_at is null))
);
create index profiles_role_status_idx on public.profiles(role, status);

create table public.staff_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email)) and email like '%@%'),
  role public.app_role not null check (role in ('teacher', 'admin')),
  invited_by uuid not null references public.profiles(id),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint staff_invites_expiry check (expires_at > created_at)
);
create unique index staff_invites_one_pending_email_idx on public.staff_invites(email)
  where accepted_at is null and revoked_at is null;

create table public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind public.device_kind not null,
  label text not null check (char_length(label) between 1 and 100),
  platform text not null check (char_length(platform) between 1 and 80),
  browser text not null check (char_length(browser) between 1 and 80),
  cookie_hash text not null unique,
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index devices_user_active_idx on public.devices(user_id, kind) where revoked_at is null;

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_id uuid not null references public.devices(id) on delete cascade,
  session_token_hash text not null unique,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  ended_at timestamptz,
  moved_at timestamptz,
  created_at timestamptz not null default now(),
  constraint sessions_end_state check (ended_at is null or moved_at is null)
);
create unique index sessions_one_active_per_user_idx on public.sessions(user_id)
  where ended_at is null and moved_at is null;

create table public.device_reset_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  requested_kind public.device_kind not null,
  reason text not null check (char_length(trim(reason)) between 8 and 1000),
  status public.reset_request_status not null default 'open',
  reviewed_by uuid references public.profiles(id),
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint device_reset_review_consistent check (
    (status = 'open' and reviewed_by is null and reviewed_at is null) or
    (status <> 'open' and reviewed_by is not null and reviewed_at is not null)
  )
);
create index device_reset_requests_queue_idx on public.device_reset_requests(created_at) where status = 'open';

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (char_length(action) between 2 and 100),
  entity_type text not null check (char_length(entity_type) between 2 and 100),
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log(created_at desc);

-- Private SECURITY DEFINER role lookups avoid RLS recursion. They take no user input.
create function app_private.current_user_role()
returns public.app_role language sql stable security definer set search_path = ''
as $$ select p.role from public.profiles p where p.id = (select auth.uid()) $$;
revoke all on function app_private.current_user_role() from public, anon;
grant execute on function app_private.current_user_role() to authenticated, service_role;

create function app_private.is_admin_or_owner()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(app_private.current_user_role() in ('admin', 'owner'), false) $$;
revoke all on function app_private.is_admin_or_owner() from public, anon;
grant execute on function app_private.is_admin_or_owner() to authenticated, service_role;

create function app_private.is_owner()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(app_private.current_user_role() = 'owner', false) $$;
revoke all on function app_private.is_owner() from public, anon;
grant execute on function app_private.is_owner() to authenticated, service_role;

-- New accounts are always pending students. Never derive a role from user metadata.
create function app_private.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(left(trim(new.raw_user_meta_data ->> 'full_name'), 120), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function app_private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function app_private.handle_new_user();

-- The authenticated user may complete only their own pending student profile.
create function public.complete_onboarding(
  p_full_name text, p_whatsapp text, p_city text, p_learning_mode public.learning_mode
)
returns public.profiles language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_profile public.profiles;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if char_length(trim(p_full_name)) not between 2 and 120 then raise exception 'Enter your full name' using errcode = '22023'; end if;
  if p_whatsapp !~ '^\+?[0-9][0-9 ()-]{7,19}$' then raise exception 'Enter a valid WhatsApp number' using errcode = '22023'; end if;
  if char_length(trim(p_city)) not between 2 and 100 then raise exception 'Enter your city' using errcode = '22023'; end if;
  update public.profiles
    set full_name = trim(p_full_name), whatsapp = trim(p_whatsapp), city = trim(p_city),
        learning_mode = p_learning_mode, is_onboarded = true, onboarded_at = now(), updated_at = now()
    where id = v_user_id and role = 'student' and status in ('pending', 'active')
    returning * into v_profile;
  if not found then raise exception 'This profile cannot complete onboarding' using errcode = '42501'; end if;
  return v_profile;
end;
$$;
revoke all on function public.complete_onboarding(text, text, text, public.learning_mode) from public, anon;
grant execute on function public.complete_onboarding(text, text, text, public.learning_mode) to authenticated;

-- A staff invite binds the verified auth email to its database role. No client-supplied role is accepted.
create function public.create_staff_invite(
  p_email text, p_role public.app_role, p_expires_at timestamptz
)
returns public.staff_invites language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_invite public.staff_invites;
  v_email text := lower(trim(p_email));
begin
  if v_actor is null or not app_private.is_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if p_role not in ('teacher', 'admin') then
    raise exception 'Invites can only grant teacher or admin roles' using errcode = '22023';
  end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Enter a valid email address' using errcode = '22023';
  end if;
  if p_expires_at <= now() or p_expires_at > now() + interval '30 days' then
    raise exception 'Invite expiry must be within the next 30 days' using errcode = '22023';
  end if;
  update public.staff_invites set revoked_at = now()
    where email = v_email and accepted_at is null and revoked_at is null and expires_at <= now();
  insert into public.staff_invites(email, role, invited_by, expires_at)
    values (v_email, p_role, v_actor, p_expires_at)
    returning * into v_invite;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'staff_invite_created', 'staff_invite', v_invite.id::text,
      jsonb_build_object('role', p_role, 'expires_at', p_expires_at));
  return v_invite;
end;
$$;
revoke all on function public.create_staff_invite(text, public.app_role, timestamptz) from public, anon;
grant execute on function public.create_staff_invite(text, public.app_role, timestamptz) to authenticated;

create function public.claim_staff_invite()
returns public.app_role language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
  v_invite public.staff_invites;
begin
  if v_user_id is null or v_email = '' then raise exception 'Sign in with the invited email' using errcode = '42501'; end if;
  select * into v_invite from public.staff_invites
    where email = v_email and accepted_at is null and revoked_at is null and expires_at > now()
    for update;
  if not found then raise exception 'No active staff invitation matches this email' using errcode = '42501'; end if;
  update public.profiles
    set role = v_invite.role, status = 'active', updated_at = now()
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

-- Admin review changes status only and records the reason in the audit log.
create function public.review_student_account(
  p_student_id uuid, p_status public.account_status, p_reason text
)
returns public.profiles language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_profile public.profiles;
begin
  if v_actor is null or not app_private.is_admin_or_owner() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_status not in ('active', 'paused', 'blocked', 'rejected') then
    raise exception 'Unsupported account status transition' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'A review reason is required' using errcode = '22023';
  end if;
  update public.profiles set status = p_status, status_reason = trim(p_reason),
      status_changed_by = v_actor, status_changed_at = now(), updated_at = now()
    where id = p_student_id and role = 'student' returning * into v_profile;
  if not found then raise exception 'Student profile not found' using errcode = 'P0002'; end if;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'student_status_changed', 'profile', p_student_id::text,
      jsonb_build_object('status', p_status));
  return v_profile;
end;
$$;
revoke all on function public.review_student_account(uuid, public.account_status, text) from public, anon;
grant execute on function public.review_student_account(uuid, public.account_status, text) to authenticated;
grant usage, select on all sequences in schema public to service_role;

alter table public.profiles enable row level security;
alter table public.staff_invites enable row level security;
alter table public.devices enable row level security;
alter table public.sessions enable row level security;
alter table public.device_reset_requests enable row level security;
alter table public.audit_log enable row level security;

revoke all on table public.profiles, public.staff_invites, public.devices, public.sessions,
  public.device_reset_requests, public.audit_log from anon, authenticated;
grant select on public.profiles to authenticated;
grant update(full_name, whatsapp, city, learning_mode, avatar_path) on public.profiles to authenticated;
grant select on public.staff_invites, public.devices, public.sessions to authenticated;
grant select, insert, update on public.device_reset_requests to authenticated;
grant select on public.audit_log to authenticated;
grant all on public.profiles, public.staff_invites, public.devices, public.sessions,
  public.device_reset_requests, public.audit_log to service_role;

create policy profiles_read_self_or_admin on public.profiles for select to authenticated
  using (id = (select auth.uid()) or app_private.is_admin_or_owner());
create policy profiles_update_own_contact on public.profiles for update to authenticated
  using (id = (select auth.uid()) and role = 'student')
  with check (id = (select auth.uid()) and role = 'student');
create policy staff_invites_owner_read on public.staff_invites for select to authenticated
  using (app_private.is_owner());
create policy devices_read_self_or_admin on public.devices for select to authenticated
  using (user_id = (select auth.uid()) or app_private.is_admin_or_owner());
create policy sessions_read_self_or_admin on public.sessions for select to authenticated
  using (user_id = (select auth.uid()) or app_private.is_admin_or_owner());
create policy device_reset_request_read on public.device_reset_requests for select to authenticated
  using (user_id = (select auth.uid()) or app_private.is_admin_or_owner());
create policy device_reset_request_create on public.device_reset_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'open' and reviewed_by is null and reviewed_at is null);
create policy device_reset_request_review on public.device_reset_requests for update to authenticated
  using (app_private.is_admin_or_owner() and status = 'open')
  with check (app_private.is_admin_or_owner() and status <> 'open' and reviewed_by = (select auth.uid()) and reviewed_at is not null);
create policy audit_log_admin_read on public.audit_log for select to authenticated
  using (app_private.is_admin_or_owner());

comment on table public.profiles is 'Roles and account status are server-managed; client updates are limited to profile contact fields.';
comment on table public.sessions is 'Single active account session; client roles cannot create or mutate session records.';
comment on table public.audit_log is 'Client roles have read access only for administrators and owners.';
