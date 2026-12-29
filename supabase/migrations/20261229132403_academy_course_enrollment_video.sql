-- Live course catalogue, enrolment review, and protected lesson records.
-- Video bytes stay with the configured provider. Only a provider UID is stored here.

create table public.academy_courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(trim(slug)) and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 3 and 180),
  description text not null default '' check (char_length(description) <= 4000),
  subject text not null default 'General' check (char_length(trim(subject)) between 2 and 80),
  duration_label text not null default '' check (char_length(duration_label) <= 80),
  delivery_mode text not null default 'online' check (delivery_mode in ('online', 'campus', 'hybrid')),
  level text not null default 'All levels' check (char_length(level) <= 80),
  teacher_name text not null default '' check (char_length(teacher_name) <= 120),
  price_pkr integer check (price_pkr is null or price_pkr >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index academy_courses_status_subject_idx on public.academy_courses(status, subject, title);

create table public.academy_chapters (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 180),
  description text not null default '' check (char_length(description) <= 2000),
  position integer not null check (position > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(course_id, position)
);
create index academy_chapters_course_position_idx on public.academy_chapters(course_id, position);

create table public.academy_lectures (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.academy_chapters(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 180),
  description text not null default '' check (char_length(description) <= 4000),
  position integer not null check (position > 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds between 1 and 21600),
  is_preview boolean not null default false,
  video_provider text check (video_provider is null or video_provider in ('cloudflare_stream')),
  video_uid text unique,
  video_status text not null default 'not_uploaded'
    check (video_status in ('not_uploaded', 'uploading', 'processing', 'ready', 'failed')),
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(chapter_id, position),
  constraint academy_lectures_video_state check (
    (video_uid is null and video_provider is null and video_status = 'not_uploaded') or
    (video_uid is not null and video_provider is not null and video_status <> 'not_uploaded')
  )
);
create index academy_lectures_chapter_position_idx on public.academy_lectures(chapter_id, position);

create table public.academy_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.academy_courses(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  status text not null check (status in ('requested', 'awaiting_payment', 'active', 'paused', 'completed', 'cancelled', 'refunded')),
  payment_receipt_id uuid unique references public.payment_receipts(id) on delete restrict,
  requested_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id) on delete restrict,
  reviewed_at timestamptz,
  review_note text not null default '' check (char_length(review_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(course_id, student_id, id)
);
create unique index academy_enrollments_one_open_idx on public.academy_enrollments(course_id, student_id)
  where status not in ('cancelled', 'refunded');
create index academy_enrollments_student_status_idx on public.academy_enrollments(student_id, status, requested_at desc);
create index academy_enrollments_review_queue_idx on public.academy_enrollments(status, requested_at) where status in ('requested', 'awaiting_payment');

create or replace function app_private.touch_academy_updated_at()
returns trigger language plpgsql security definer set search_path = ''
as $$ begin new.updated_at := pg_catalog.now(); return new; end; $$;
revoke all on function app_private.touch_academy_updated_at() from public, anon, authenticated;
create trigger academy_courses_touch_updated_at before update on public.academy_courses
  for each row execute function app_private.touch_academy_updated_at();
create trigger academy_chapters_touch_updated_at before update on public.academy_chapters
  for each row execute function app_private.touch_academy_updated_at();
create trigger academy_lectures_touch_updated_at before update on public.academy_lectures
  for each row execute function app_private.touch_academy_updated_at();
create trigger academy_enrollments_touch_updated_at before update on public.academy_enrollments
  for each row execute function app_private.touch_academy_updated_at();

create or replace function app_private.is_active_student_session()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'student' and p.status = 'active' and p.is_onboarded
      and app_private.is_current_app_session()
  )
$$;
revoke all on function app_private.is_active_student_session() from public, anon;
grant execute on function app_private.is_active_student_session() to authenticated, service_role;

create or replace function app_private.can_access_academy_course(p_course_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select app_private.is_active_student_session() and exists (
    select 1 from public.academy_enrollments e
    where e.course_id = p_course_id and e.student_id = (select auth.uid()) and e.status = 'active'
  )
$$;
revoke all on function app_private.can_access_academy_course(uuid) from public, anon;
grant execute on function app_private.can_access_academy_course(uuid) to authenticated, service_role;

create or replace function app_private.can_access_academy_lecture(p_lecture_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select app_private.is_active_student_session() and exists (
    select 1
    from public.academy_lectures l
    join public.academy_chapters ch on ch.id = l.chapter_id
    join public.academy_courses c on c.id = ch.course_id
    where l.id = p_lecture_id and c.status = 'published'
      and (l.is_preview or app_private.can_access_academy_course(c.id))
  )
$$;
revoke all on function app_private.can_access_academy_lecture(uuid) from public, anon;
grant execute on function app_private.can_access_academy_lecture(uuid) to authenticated, service_role;

alter table public.academy_courses enable row level security;
alter table public.academy_chapters enable row level security;
alter table public.academy_lectures enable row level security;
alter table public.academy_enrollments enable row level security;

revoke all on public.academy_courses, public.academy_chapters, public.academy_lectures, public.academy_enrollments
  from public, anon, authenticated;
grant select on public.academy_courses to anon, authenticated;
grant insert, update, delete on public.academy_courses to authenticated;
grant select, insert, update, delete on public.academy_chapters, public.academy_lectures to authenticated;
grant select on public.academy_enrollments to authenticated;
grant all on public.academy_courses, public.academy_chapters, public.academy_lectures, public.academy_enrollments to service_role;

create policy academy_courses_public_read on public.academy_courses
  for select to anon, authenticated using (
    status = 'published' or (auth.role() = 'authenticated' and app_private.is_current_app_session() and app_private.is_admin_or_owner())
  );
create policy academy_courses_admin_create on public.academy_courses
  for insert to authenticated with check (app_private.is_current_app_session() and app_private.is_admin_or_owner() and created_by = (select auth.uid()));
create policy academy_courses_admin_update on public.academy_courses
  for update to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_courses_admin_delete on public.academy_courses
  for delete to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());

create policy academy_chapters_read on public.academy_chapters
  for select to authenticated using (
    app_private.is_current_app_session() and (
      app_private.is_admin_or_owner() or exists (
        select 1 from public.academy_courses c where c.id = course_id and c.status = 'published'
          and (app_private.is_active_student_session() or app_private.current_user_role() = 'teacher')
      )
    )
  );
create policy academy_chapters_admin_create on public.academy_chapters
  for insert to authenticated with check (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_chapters_admin_update on public.academy_chapters
  for update to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_chapters_admin_delete on public.academy_chapters
  for delete to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());

create policy academy_lectures_read on public.academy_lectures
  for select to authenticated using (
    (app_private.is_current_app_session() and app_private.is_admin_or_owner()) or app_private.can_access_academy_lecture(id)
  );
create policy academy_lectures_admin_create on public.academy_lectures
  for insert to authenticated with check (app_private.is_current_app_session() and app_private.is_admin_or_owner() and created_by = (select auth.uid()));
create policy academy_lectures_admin_update on public.academy_lectures
  for update to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_lectures_admin_delete on public.academy_lectures
  for delete to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());

create policy academy_enrollments_read on public.academy_enrollments
  for select to authenticated using (
    app_private.is_current_app_session() and (
      student_id = (select auth.uid()) or app_private.is_admin_or_owner()
    )
  );

create function public.request_academy_enrollment(p_course_id uuid)
returns public.academy_enrollments language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_course public.academy_courses;
  v_enrollment public.academy_enrollments;
begin
  if v_user_id is null or not app_private.is_active_student_session() then
    raise exception 'An active onboarded student session is required' using errcode = '42501';
  end if;
  select * into v_course from public.academy_courses where id = p_course_id and status = 'published';
  if not found then raise exception 'Published course not found' using errcode = 'P0002'; end if;
  select * into v_enrollment from public.academy_enrollments
    where course_id = p_course_id and student_id = v_user_id and status not in ('cancelled', 'refunded')
    for update;
  if found then return v_enrollment; end if;
  insert into public.academy_enrollments(course_id, student_id, status)
    values (p_course_id, v_user_id, case when v_course.price_pkr > 0 then 'awaiting_payment' else 'requested' end)
    returning * into v_enrollment;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_user_id, 'course_enrollment_requested', 'academy_enrollment', v_enrollment.id::text,
      pg_catalog.jsonb_build_object('course_id', p_course_id, 'status', v_enrollment.status));
  return v_enrollment;
end;
$$;
revoke all on function public.request_academy_enrollment(uuid) from public, anon;
grant execute on function public.request_academy_enrollment(uuid) to authenticated;

create function public.review_academy_enrollment(
  p_enrollment_id uuid, p_status text, p_review_note text default '', p_payment_receipt_id uuid default null
)
returns public.academy_enrollments language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_enrollment public.academy_enrollments;
  v_course public.academy_courses;
  v_receipt public.payment_receipts;
begin
  if v_actor is null or not app_private.is_current_app_session() or not app_private.is_admin_or_owner() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_status not in ('awaiting_payment', 'active', 'paused', 'completed', 'cancelled', 'refunded') then
    raise exception 'Unsupported enrolment status' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_review_note, ''))) > 1000 then
    raise exception 'Review note is too long' using errcode = '22023';
  end if;
  select * into v_enrollment from public.academy_enrollments where id = p_enrollment_id for update;
  if not found then raise exception 'Enrolment request not found' using errcode = 'P0002'; end if;
  select * into v_course from public.academy_courses where id = v_enrollment.course_id;
  if p_status = 'active' and coalesce(v_course.price_pkr, 0) > 0 then
    select * into v_receipt from public.payment_receipts
      where id = coalesce(p_payment_receipt_id, v_enrollment.payment_receipt_id)
        and student_id = v_enrollment.student_id and currency = 'PKR' and amount >= v_course.price_pkr;
    if not found then
      raise exception 'A verified PKR receipt for this student and the full course price is required' using errcode = '42501';
    end if;
    p_payment_receipt_id := v_receipt.id;
  elsif p_payment_receipt_id is not null then
    select * into v_receipt from public.payment_receipts
      where id = p_payment_receipt_id and student_id = v_enrollment.student_id;
    if not found then raise exception 'Receipt does not belong to this student' using errcode = '42501'; end if;
  end if;
  update public.academy_enrollments set status = p_status,
    payment_receipt_id = coalesce(p_payment_receipt_id, payment_receipt_id),
    reviewed_by = v_actor, reviewed_at = now(), review_note = trim(coalesce(p_review_note, ''))
    where id = p_enrollment_id returning * into v_enrollment;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_actor, 'course_enrollment_reviewed', 'academy_enrollment', p_enrollment_id::text,
      pg_catalog.jsonb_build_object('course_id', v_enrollment.course_id, 'student_id', v_enrollment.student_id,
        'status', p_status, 'payment_receipt_id', v_enrollment.payment_receipt_id));
  return v_enrollment;
end;
$$;
revoke all on function public.review_academy_enrollment(uuid, text, text, uuid) from public, anon;
grant execute on function public.review_academy_enrollment(uuid, text, text, uuid) to authenticated;

comment on table public.academy_courses is 'Owner-managed live course catalogue. No sample/demo courses are inserted by migration.';
comment on table public.academy_lectures is 'Lesson metadata. Provider videos must require signed URLs and are playable only through an authorized server route.';
comment on table public.academy_enrollments is 'Student requests and administrator-controlled course access. Paid activation requires a linked verified PKR receipt.';
