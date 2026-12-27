-- Public contact enquiries with a private admin inbox.
create type public.lead_status as enum ('new', 'in_progress', 'closed');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  email text not null check (email = lower(btrim(email)) and char_length(email) between 3 and 254),
  topic text not null check (topic in ('course', 'enrolment', 'learning', 'other')),
  message text not null check (char_length(btrim(message)) between 10 and 3000),
  status public.lead_status not null default 'new',
  assigned_to uuid references public.profiles(id) on delete set null,
  admin_notes text not null default '' check (char_length(admin_notes) <= 4000),
  privacy_acknowledged_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index leads_inbox_created_idx on public.leads (status, created_at desc);
create index leads_email_created_idx on public.leads (email, created_at desc);

alter table public.leads enable row level security;
revoke all on public.leads from public, anon, authenticated;
grant select, update on public.leads to authenticated;

create policy leads_admin_read on public.leads
  for select to authenticated
  using (app_private.is_admin_or_owner());

create policy leads_admin_update on public.leads
  for update to authenticated
  using (app_private.is_admin_or_owner())
  with check (app_private.is_admin_or_owner());

create function public.submit_lead(
  p_name text,
  p_email text,
  p_topic text,
  p_message text,
  p_privacy_acknowledged boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_topic text := btrim(coalesce(p_topic, ''));
  v_message text := btrim(coalesce(p_message, ''));
  v_id uuid;
  v_recent_count integer;
begin
  if char_length(v_name) not between 2 and 120 then
    raise exception using errcode = '22023', message = 'Please enter your name (2 to 120 characters).';
  end if;
  if char_length(v_email) not between 3 and 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception using errcode = '22023', message = 'Please enter a valid email address.';
  end if;
  if v_topic not in ('course', 'enrolment', 'learning', 'other') then
    raise exception using errcode = '22023', message = 'Please select a valid topic.';
  end if;
  if char_length(v_message) not between 10 and 3000 then
    raise exception using errcode = '22023', message = 'Your message must be between 10 and 3000 characters.';
  end if;
  if p_privacy_acknowledged is distinct from true then
    raise exception using errcode = '22023', message = 'Please confirm the privacy notice before sending.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_email));
  select count(*)::integer into v_recent_count
  from public.leads
  where email = v_email and created_at > pg_catalog.now() - interval '1 hour';
  if v_recent_count >= 3 then
    raise exception using errcode = 'P0001', message = 'Too many messages from this email. Please try again later.';
  end if;

  insert into public.leads (name, email, topic, message, privacy_acknowledged_at)
  values (v_name, v_email, v_topic, v_message, pg_catalog.now())
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.submit_lead(text, text, text, text, boolean) from public;
grant execute on function public.submit_lead(text, text, text, text, boolean) to anon, authenticated;

create function app_private.touch_lead_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger leads_touch_updated_at
before update on public.leads
for each row execute function app_private.touch_lead_updated_at();
