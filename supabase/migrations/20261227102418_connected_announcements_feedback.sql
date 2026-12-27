-- Connected student feedback and published academy announcements.
create type public.announcement_audience as enum ('all', 'students', 'teachers', 'admins');
create type public.announcement_status as enum ('draft', 'published', 'archived');
create type public.feedback_status as enum ('pending', 'approved', 'rejected');

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  body text not null check (char_length(btrim(body)) between 10 and 8000),
  category text not null check (category in ('general', 'courses', 'exams', 'payments', 'community')),
  audience public.announcement_audience not null default 'students',
  status public.announcement_status not null default 'draft',
  is_pinned boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index announcements_feed_idx on public.announcements (is_pinned desc, coalesce(starts_at, created_at) desc) where status = 'published';

create table public.announcement_reads (
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);
create index announcement_reads_user_idx on public.announcement_reads (user_id, read_at desc);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  topic text not null check (topic in ('courses', 'exams', 'student_portal', 'academy_support')),
  rating smallint not null check (rating between 1 and 5),
  message text not null check (char_length(btrim(message)) between 10 and 600),
  consent_to_publish boolean not null default false,
  status public.feedback_status not null default 'pending',
  admin_response text not null default '' check (char_length(admin_response) <= 2000),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'pending' and reviewed_by is null and reviewed_at is null) or (status <> 'pending' and reviewed_by is not null and reviewed_at is not null))
);
create index feedback_owner_idx on public.feedback (user_id, created_at desc);
create index feedback_moderation_idx on public.feedback (status, created_at desc);

alter table public.announcements enable row level security;
alter table public.announcement_reads enable row level security;
alter table public.feedback enable row level security;

revoke all on public.announcements, public.announcement_reads, public.feedback from public, anon, authenticated;
grant select, insert, update on public.announcements to authenticated;
grant select on public.announcement_reads to authenticated;
grant insert (announcement_id, user_id) on public.announcement_reads to authenticated;
grant select on public.feedback to authenticated;
grant insert (user_id, topic, rating, message, consent_to_publish) on public.feedback to authenticated;
grant update (topic, rating, message, consent_to_publish, status, admin_response, reviewed_by, reviewed_at) on public.feedback to authenticated;
grant all on public.announcements, public.announcement_reads, public.feedback to service_role;

create policy announcements_students_read on public.announcements
  for select to authenticated
  using (
    status = 'published'
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
    and (audience = 'all' or (audience = 'students' and app_private.current_user_role() = 'student'))
  );
create policy announcements_admin_read on public.announcements
  for select to authenticated using (app_private.is_admin_or_owner());
create policy announcements_admin_create on public.announcements
  for insert to authenticated
  with check (app_private.is_admin_or_owner() and created_by = (select auth.uid()));
create policy announcements_admin_update on public.announcements
  for update to authenticated
  using (app_private.is_admin_or_owner())
  with check (app_private.is_admin_or_owner());

create policy announcement_reads_own_read on public.announcement_reads
  for select to authenticated using (user_id = (select auth.uid()));
create policy announcement_reads_own_create on public.announcement_reads
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.announcements a
      where a.id = announcement_id and a.status = 'published'
        and (a.starts_at is null or a.starts_at <= now())
        and (a.ends_at is null or a.ends_at > now())
        and (a.audience = 'all' or (a.audience = 'students' and app_private.current_user_role() = 'student'))
    )
  );

create policy feedback_own_read on public.feedback
  for select to authenticated
  using (user_id = (select auth.uid()) or app_private.is_admin_or_owner());
create policy feedback_student_create on public.feedback
  for insert to authenticated
  with check (
    user_id = (select auth.uid()) and app_private.current_user_role() = 'student'
    and status = 'pending' and reviewed_by is null and reviewed_at is null
  );
create policy feedback_student_update_pending on public.feedback
  for update to authenticated
  using (user_id = (select auth.uid()) and app_private.current_user_role() = 'student' and status = 'pending')
  with check (user_id = (select auth.uid()) and app_private.current_user_role() = 'student' and status = 'pending' and reviewed_by is null and reviewed_at is null);
create policy feedback_admin_update on public.feedback
  for update to authenticated
  using (app_private.is_admin_or_owner())
  with check (app_private.is_admin_or_owner());

create function app_private.touch_announcement_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := pg_catalog.now(); return new; end;
$$;
revoke all on function app_private.touch_announcement_updated_at() from public, anon, authenticated;
create trigger announcements_touch_updated_at before update on public.announcements
for each row execute function app_private.touch_announcement_updated_at();

create function app_private.touch_feedback_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := pg_catalog.now(); return new; end;
$$;
revoke all on function app_private.touch_feedback_updated_at() from public, anon, authenticated;
create trigger feedback_touch_updated_at before update on public.feedback
for each row execute function app_private.touch_feedback_updated_at();

comment on table public.feedback is 'Private student feedback and admin moderation state. Public display requires separate approval and consent handling.';
comment on table public.announcements is 'Plain-text announcements; only published items within their active window are visible to their audience.';
