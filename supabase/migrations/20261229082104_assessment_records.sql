-- Admin-authored exam schedules and manually recorded results.
create type public.academy_exam_status as enum ('draft', 'scheduled', 'completed', 'archived');
create type public.academy_exam_result_status as enum ('draft', 'published');

create table public.academy_exams (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  description text not null default '' check (char_length(description) <= 2000),
  instructions text not null default '' check (char_length(instructions) <= 8000),
  schedule_note text not null default '' check (char_length(schedule_note) <= 240),
  total_marks numeric(8,2) not null check (total_marks > 0),
  status public.academy_exam_status not null default 'draft',
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  updated_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'scheduled' or char_length(btrim(schedule_note)) > 0)
);
create index academy_exams_student_feed_idx on public.academy_exams (status, created_at desc);

create table public.academy_exam_results (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.academy_exams(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  score numeric(8,2) not null check (score >= 0),
  status public.academy_exam_result_status not null default 'draft',
  remarks text not null default '' check (char_length(remarks) <= 1000),
  recorded_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  updated_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exam_id, student_id),
  check ((status = 'published' and published_at is not null) or (status = 'draft' and published_at is null))
);
create index academy_exam_results_student_idx on public.academy_exam_results (student_id, status, created_at desc);
create index academy_exam_results_exam_idx on public.academy_exam_results (exam_id, created_at desc);

alter table public.academy_exams enable row level security;
alter table public.academy_exam_results enable row level security;
revoke all on public.academy_exams, public.academy_exam_results from public, anon, authenticated;
grant select on public.academy_exams, public.academy_exam_results to authenticated;
grant insert (title, description, instructions, schedule_note, total_marks, status)
  on public.academy_exams to authenticated;
grant update (title, description, instructions, schedule_note, total_marks, status)
  on public.academy_exams to authenticated;
grant insert (exam_id, student_id, score, status, remarks)
  on public.academy_exam_results to authenticated;
grant update (score, status, remarks)
  on public.academy_exam_results to authenticated;
grant all on public.academy_exams, public.academy_exam_results to service_role;

create policy academy_exams_admin_read on public.academy_exams
  for select to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_exams_student_read on public.academy_exams
  for select to authenticated
  using (status in ('scheduled', 'completed') and app_private.can_submit_student_feedback());
create policy academy_exams_admin_create on public.academy_exams
  for insert to authenticated
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and created_by = (select auth.uid())
    and updated_by = (select auth.uid())
  );
create policy academy_exams_admin_update on public.academy_exams
  for update to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner() and updated_by = (select auth.uid()));

create policy academy_exam_results_admin_read on public.academy_exam_results
  for select to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_exam_results_student_read on public.academy_exam_results
  for select to authenticated
  using (student_id = (select auth.uid()) and status = 'published' and app_private.can_submit_student_feedback());
create policy academy_exam_results_admin_create on public.academy_exam_results
  for insert to authenticated
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and recorded_by = (select auth.uid())
    and updated_by = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = student_id and p.role = 'student')
    and exists (
      select 1 from public.academy_exams e
      where e.id = exam_id and e.status in ('scheduled', 'completed') and score <= e.total_marks
    )
  );
create policy academy_exam_results_admin_update on public.academy_exam_results
  for update to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and updated_by = (select auth.uid())
    and exists (
      select 1 from public.academy_exams e
      where e.id = exam_id and e.status in ('scheduled', 'completed') and score <= e.total_marks
    )
  );

create function app_private.prepare_academy_exam_update()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_by := (select auth.uid());
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function app_private.prepare_academy_exam_update() from public, anon, authenticated;
create trigger academy_exams_prepare_update before update on public.academy_exams
  for each row execute function app_private.prepare_academy_exam_update();

create function app_private.prepare_academy_exam_result()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_by := (select auth.uid());
  new.updated_at := pg_catalog.now();
  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, pg_catalog.now());
  else
    new.published_at := null;
  end if;
  return new;
end;
$$;
revoke all on function app_private.prepare_academy_exam_result() from public, anon, authenticated;
create trigger academy_exam_results_prepare_update before insert or update on public.academy_exam_results
  for each row execute function app_private.prepare_academy_exam_result();

create function app_private.audit_academy_exam_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
    values (new.created_by, 'exam_created', 'academy_exams', new.id::text,
      pg_catalog.jsonb_build_object('title', new.title, 'status', new.status, 'total_marks', new.total_marks));
    return new;
  end if;
  insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
  values (new.updated_by, 'exam_updated', 'academy_exams', new.id::text,
    pg_catalog.jsonb_build_object('title', new.title, 'status', new.status, 'total_marks', new.total_marks));
  return new;
end;
$$;
revoke all on function app_private.audit_academy_exam_change() from public, anon, authenticated;
create trigger academy_exams_audit_change after insert or update on public.academy_exams
  for each row execute function app_private.audit_academy_exam_change();

create function app_private.audit_academy_exam_result_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
  values (new.updated_by, case when tg_op = 'INSERT' then 'exam_result_created' else 'exam_result_updated' end,
    'academy_exam_results', new.id::text,
    pg_catalog.jsonb_build_object('exam_id', new.exam_id, 'student_id', new.student_id, 'score', new.score, 'status', new.status));
  return new;
end;
$$;
revoke all on function app_private.audit_academy_exam_result_change() from public, anon, authenticated;
create trigger academy_exam_results_audit_change after insert or update on public.academy_exam_results
  for each row execute function app_private.audit_academy_exam_result_change();

comment on table public.academy_exams is 'Admin-managed exam announcements and marks maximum. Interactive question attempts are not stored here.';
comment on table public.academy_exam_results is 'Admin-entered assessment scores. Students can read only their own published results.';
