-- Server-owned exam windows, student eligibility, and timed attempt state.
create extension if not exists pg_cron with schema pg_catalog;

alter table public.academy_exams
  add column opens_at timestamptz,
  add column closes_at timestamptz,
  add column attempts_allowed smallint not null default 1 check (attempts_allowed between 1 and 10),
  add column cooldown_seconds integer not null default 0 check (cooldown_seconds between 0 and 86400),
  add column pass_mark numeric(5,2) not null default 60 check (pass_mark between 0 and 100),
  add column shuffle_questions boolean not null default false,
  add column shuffle_options boolean not null default false,
  add column tab_switch_limit smallint not null default 2 check (tab_switch_limit between 0 and 10),
  add constraint academy_exams_scheduled_window_check
    check (status <> 'scheduled' or (opens_at is not null and closes_at is not null and closes_at > opens_at));

create table public.academy_exam_assignments (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.academy_exams(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  extra_time_seconds integer not null default 0 check (extra_time_seconds between 0 and 3600),
  assigned_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (exam_id, student_id)
);
create index academy_exam_assignments_student_idx on public.academy_exam_assignments (student_id, exam_id);
alter table public.academy_exam_assignments enable row level security;
revoke all on public.academy_exam_assignments from public, anon, authenticated;
grant select on public.academy_exam_assignments to authenticated;
grant insert (exam_id, student_id, extra_time_seconds) on public.academy_exam_assignments to authenticated;
grant all on public.academy_exam_assignments to service_role;
create policy academy_exam_assignments_admin_read on public.academy_exam_assignments
  for select to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_exam_assignments_student_read on public.academy_exam_assignments
  for select to authenticated using (student_id = (select auth.uid()) and app_private.can_submit_student_feedback());
create policy academy_exam_assignments_admin_create on public.academy_exam_assignments
  for insert to authenticated with check (
    app_private.is_current_app_session() and app_private.is_admin_or_owner()
    and assigned_by = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = student_id and p.role = 'student' and p.status = 'active' and p.is_onboarded)
    and exists (select 1 from public.academy_exams e where e.id = exam_id and e.status in ('draft', 'scheduled'))
  );

create type public.academy_exam_attempt_status as enum ('in_progress', 'submitted', 'expired', 'tab_submitted');
create table public.academy_exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.academy_exams(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  auth_session_id uuid not null,
  status public.academy_exam_attempt_status not null default 'in_progress',
  question_order uuid[] not null check (cardinality(question_order) > 0),
  option_orders jsonb not null,
  current_question_index integer not null default 1 check (current_question_index > 0 and current_question_index <= cardinality(question_order)),
  question_opened_at timestamptz not null default now(),
  question_deadline timestamptz not null,
  extra_time_seconds integer not null default 0 check (extra_time_seconds between 0 and 3600),
  tab_switch_warnings smallint not null default 0 check (tab_switch_warnings between 0 and 10),
  score numeric(8,2),
  passed boolean,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  check ((status = 'in_progress' and submitted_at is null and score is null and passed is null)
    or (status <> 'in_progress' and submitted_at is not null and score is not null and passed is not null))
);
create index academy_exam_attempts_student_exam_idx on public.academy_exam_attempts (student_id, exam_id, started_at desc);
create unique index academy_exam_attempts_one_active_student_idx on public.academy_exam_attempts (student_id) where status = 'in_progress';
alter table public.academy_exam_attempts enable row level security;
revoke all on public.academy_exam_attempts from public, anon, authenticated;
grant select (id, exam_id, student_id, status, tab_switch_warnings, score, passed, started_at, submitted_at)
  on public.academy_exam_attempts to authenticated;
grant all on public.academy_exam_attempts to service_role;
create policy academy_exam_attempts_admin_read on public.academy_exam_attempts
  for select to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_exam_attempts_student_read on public.academy_exam_attempts
  for select to authenticated using (student_id = (select auth.uid()) and app_private.can_submit_student_feedback());

create table public.academy_exam_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.academy_exam_attempts(id) on delete restrict,
  question_id uuid not null references public.academy_exam_questions(id) on delete restrict,
  selected_option smallint not null check (selected_option between 1 and 5),
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);
alter table public.academy_exam_attempt_answers enable row level security;
revoke all on public.academy_exam_attempt_answers from public, anon, authenticated;
grant select on public.academy_exam_attempt_answers to authenticated;
grant all on public.academy_exam_attempt_answers to service_role;
create policy academy_exam_attempt_answers_admin_read on public.academy_exam_attempt_answers
  for select to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());

create table public.academy_exam_attempt_events (
  id bigint generated always as identity primary key,
  attempt_id uuid not null references public.academy_exam_attempts(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  event_type text not null check (event_type in ('started', 'answer_locked', 'tab_leave', 'submitted', 'expired')),
  question_index integer,
  occurred_at timestamptz not null default now()
);
create index academy_exam_attempt_events_attempt_idx on public.academy_exam_attempt_events (attempt_id, occurred_at);
alter table public.academy_exam_attempt_events enable row level security;
revoke all on public.academy_exam_attempt_events from public, anon, authenticated;
grant select on public.academy_exam_attempt_events to authenticated;
grant all on public.academy_exam_attempt_events to service_role;
create policy academy_exam_attempt_events_admin_read on public.academy_exam_attempt_events
  for select to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());

create function app_private.finish_exam_attempt(p_attempt_id uuid, p_status public.academy_exam_attempt_status)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_exam_id uuid; v_student_id uuid; v_score numeric; v_total numeric; v_pass_mark numeric;
begin
  select a.exam_id, a.student_id into v_exam_id, v_student_id
  from public.academy_exam_attempts a where a.id = p_attempt_id and a.status = 'in_progress';
  if not found then return; end if;
  select e.total_marks, e.pass_mark into v_total, v_pass_mark from public.academy_exams e where e.id = v_exam_id;
  select coalesce(sum(q.marks), 0) into v_score
  from public.academy_exam_attempt_answers aa
  join public.academy_exam_questions q on q.id = aa.question_id
  where aa.attempt_id = p_attempt_id and aa.selected_option = q.correct_option;
  update public.academy_exam_attempts a
    set status = p_status, score = v_score, passed = (v_score * 100 / v_total) >= v_pass_mark,
        submitted_at = pg_catalog.clock_timestamp(), updated_at = pg_catalog.clock_timestamp()
    where a.id = p_attempt_id and a.status = 'in_progress';
  insert into public.academy_exam_attempt_events (attempt_id, student_id, event_type, question_index)
  select a.id, a.student_id, case when p_status = 'expired' then 'expired' else 'submitted' end, a.current_question_index
  from public.academy_exam_attempts a where a.id = p_attempt_id;
end;
$$;
revoke all on function app_private.finish_exam_attempt(uuid, public.academy_exam_attempt_status) from public, anon, authenticated;

create function app_private.expire_abandoned_exam_attempts()
returns integer language plpgsql security definer set search_path = ''
as $$
declare v_attempt record; v_expired integer := 0;
begin
  for v_attempt in
    select a.id, a.started_at,
      sum(q.time_limit_seconds + a.extra_time_seconds)::double precision as allotted_seconds,
      count(*)::double precision as question_count
    from public.academy_exam_attempts a
    cross join lateral unnest(a.question_order) ordered_question(question_id)
    join public.academy_exam_questions q on q.id = ordered_question.question_id
    where a.status = 'in_progress'
    group by a.id, a.started_at
  loop
    if pg_catalog.clock_timestamp() > v_attempt.started_at
      + pg_catalog.make_interval(secs => v_attempt.allotted_seconds + (v_attempt.question_count * 1.5)) then
      perform app_private.finish_exam_attempt(v_attempt.id, 'expired');
      v_expired := v_expired + 1;
    end if;
  end loop;
  return v_expired;
end;
$$;
revoke all on function app_private.expire_abandoned_exam_attempts() from public, anon, authenticated;
select cron.schedule('expire-abandoned-exam-attempts', '* * * * *', 'select app_private.expire_abandoned_exam_attempts();');

create function app_private.exam_attempt_state(p_attempt_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.academy_exam_attempts%rowtype; v_question public.academy_exam_questions%rowtype;
  v_question_count integer; v_next_id uuid; v_deadline timestamptz; v_now timestamptz; v_options jsonb; v_next_seconds integer;
begin
  if not app_private.can_submit_student_feedback() then raise exception 'Active student session required' using errcode = '42501'; end if;
  select * into v from public.academy_exam_attempts a
    where a.id = p_attempt_id and a.student_id = (select auth.uid())
      and a.auth_session_id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid
    for update;
  if not found then raise exception 'Attempt is unavailable for this session' using errcode = '42501'; end if;
  v_now := pg_catalog.clock_timestamp();
  v_question_count := cardinality(v.question_order);
  while v.status = 'in_progress' and v_now > v.question_deadline + interval '1500 milliseconds' loop
    if v.current_question_index >= v_question_count then
      perform app_private.finish_exam_attempt(v.id, 'expired');
      select * into v from public.academy_exam_attempts a where a.id = p_attempt_id;
    else
      v_next_id := v.question_order[v.current_question_index + 1];
      select q.time_limit_seconds + v.extra_time_seconds into v_next_seconds from public.academy_exam_questions q where q.id = v_next_id;
      v_deadline := v.question_deadline + pg_catalog.make_interval(secs => v_next_seconds);
      update public.academy_exam_attempts a set current_question_index = a.current_question_index + 1,
        question_opened_at = a.question_deadline, question_deadline = v_deadline, updated_at = v_now where a.id = v.id;
      select * into v from public.academy_exam_attempts a where a.id = p_attempt_id;
    end if;
  end loop;
  if v.status <> 'in_progress' then
    return pg_catalog.jsonb_build_object('status', v.status, 'attemptId', v.id, 'score', v.score, 'passed', v.passed,
      'totalQuestions', cardinality(v.question_order), 'tabSwitchWarnings', v.tab_switch_warnings, 'submittedAt', v.submitted_at);
  end if;
  select * into v_question from public.academy_exam_questions q where q.id = v.question_order[v.current_question_index] and q.is_active;
  if not found then raise exception 'Exam question is unavailable' using errcode = '23503'; end if;
  select pg_catalog.jsonb_agg(v_question.options[(x.value)::integer] order by x.ordinality) into v_options
  from pg_catalog.jsonb_array_elements_text(v.option_orders -> v_question.id::text) with ordinality x(value, ordinality);
  return pg_catalog.jsonb_build_object('status', v.status, 'attemptId', v.id, 'questionId', v_question.id,
    'questionIndex', v.current_question_index, 'totalQuestions', cardinality(v.question_order),
    'prompt', v_question.prompt, 'options', coalesce(v_options, '[]'::jsonb), 'deadlineAt', v.question_deadline,
    'serverNow', v_now, 'tabSwitchWarnings', v.tab_switch_warnings);
end;
$$;
revoke all on function app_private.exam_attempt_state(uuid) from public, anon, authenticated;

create function app_private.start_exam_attempt(p_exam_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_exam public.academy_exams%rowtype; v_student_id uuid; v_session_id uuid; v_extra integer;
  v_question_order uuid[]; v_option_orders jsonb; v_attempt_id uuid; v_first_seconds integer; v_started timestamptz; v_last_submitted_at timestamptz;
begin
  if not app_private.can_submit_student_feedback() then raise exception 'Active student session required' using errcode = '42501'; end if;
  v_student_id := (select auth.uid());
  v_session_id := nullif((select auth.jwt() ->> 'session_id'), '')::uuid;
  select * into v_exam from public.academy_exams e where e.id = p_exam_id for update;
  if not found then
    raise exception 'Exam window is closed or unavailable' using errcode = '22023';
  end if;
  select a.id into v_attempt_id from public.academy_exam_attempts a
    where a.student_id = v_student_id and a.status = 'in_progress' for update;
  if found then
    if exists (select 1 from public.academy_exam_attempts a where a.id = v_attempt_id and a.auth_session_id = v_session_id) then
      perform app_private.exam_attempt_state(v_attempt_id);
      if exists (select 1 from public.academy_exam_attempts a where a.id = v_attempt_id and a.status = 'in_progress') then
        if exists (select 1 from public.academy_exam_attempts a where a.id = v_attempt_id and a.exam_id = p_exam_id) then
          return app_private.exam_attempt_state(v_attempt_id);
        end if;
        raise exception 'Another exam attempt is already in progress' using errcode = '23505';
      end if;
    else
      raise exception 'Another exam attempt is already in progress' using errcode = '23505';
    end if;
  end if;
  if v_exam.status <> 'scheduled' or v_exam.opens_at > pg_catalog.now() or v_exam.closes_at <= pg_catalog.now() then
    raise exception 'Exam window is closed or unavailable' using errcode = '22023';
  end if;
  select a.extra_time_seconds into v_extra from public.academy_exam_assignments a where a.exam_id = p_exam_id and a.student_id = v_student_id;
  if not found then raise exception 'This exam is not assigned to your account' using errcode = '42501'; end if;
  if (select count(*) from public.academy_exam_attempts a where a.student_id = v_student_id and a.exam_id = p_exam_id) >= v_exam.attempts_allowed then
    raise exception 'No exam attempts remain' using errcode = '22023';
  end if;
  if v_exam.cooldown_seconds > 0 then
    select max(a.submitted_at) into v_last_submitted_at from public.academy_exam_attempts a
      where a.student_id = v_student_id and a.exam_id = p_exam_id and a.submitted_at is not null;
    if v_last_submitted_at is not null and v_last_submitted_at + pg_catalog.make_interval(secs => v_exam.cooldown_seconds) > pg_catalog.clock_timestamp() then
      raise exception 'Please wait before starting another attempt' using errcode = '22023';
    end if;
  end if;
  select array_agg(q.id order by case when v_exam.shuffle_questions then pg_catalog.random() else q.sort_order::double precision end)
    into v_question_order from public.academy_exam_questions q where q.exam_id = p_exam_id and q.is_active;
  if coalesce(cardinality(v_question_order), 0) = 0 then raise exception 'This exam has no active questions' using errcode = '22023'; end if;
  select pg_catalog.jsonb_object_agg(q.id::text,
      (select pg_catalog.jsonb_agg(o.idx order by case when v_exam.shuffle_options then pg_catalog.random() else o.idx::double precision end)
       from pg_catalog.generate_series(1, cardinality(q.options)) o(idx)))
    into v_option_orders from public.academy_exam_questions q where q.id = any(v_question_order);
  select q.time_limit_seconds + v_extra into v_first_seconds from public.academy_exam_questions q where q.id = v_question_order[1];
  v_started := pg_catalog.clock_timestamp();
  insert into public.academy_exam_attempts (exam_id, student_id, auth_session_id, question_order, option_orders,
    question_deadline, extra_time_seconds, started_at)
  values (p_exam_id, v_student_id, v_session_id, v_question_order, v_option_orders,
    v_started + pg_catalog.make_interval(secs => v_first_seconds), v_extra, v_started)
  returning id into v_attempt_id;
  insert into public.academy_exam_attempt_events (attempt_id, student_id, event_type, question_index)
    values (v_attempt_id, v_student_id, 'started', 1);
  return app_private.exam_attempt_state(v_attempt_id);
end;
$$;
revoke all on function app_private.start_exam_attempt(uuid) from public, anon, authenticated;

create function app_private.answer_exam_attempt(p_attempt_id uuid, p_question_id uuid, p_displayed_option smallint)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.academy_exam_attempts%rowtype; v_original smallint; v_next_id uuid; v_next_seconds integer; v_score numeric;
begin
  if p_displayed_option < 1 or p_displayed_option > 5 then raise exception 'Answer option is invalid' using errcode = '22023'; end if;
  if not app_private.can_submit_student_feedback() then raise exception 'Active student session required' using errcode = '42501'; end if;
  select * into v from public.academy_exam_attempts a where a.id = p_attempt_id and a.student_id = (select auth.uid())
    and a.auth_session_id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid for update;
  if not found then raise exception 'Attempt is unavailable for this session' using errcode = '42501'; end if;
  if v.status <> 'in_progress' then return app_private.exam_attempt_state(v.id); end if;
  if v.question_deadline + interval '1500 milliseconds' < pg_catalog.clock_timestamp() then return app_private.exam_attempt_state(v.id); end if;
  if p_question_id <> v.question_order[v.current_question_index] then
    if exists (select 1 from public.academy_exam_attempt_answers aa where aa.attempt_id = v.id and aa.question_id = p_question_id) then return app_private.exam_attempt_state(v.id); end if;
    raise exception 'Question is no longer current' using errcode = '22023';
  end if;
  v_original := ((v.option_orders ->> p_question_id::text)::jsonb ->> (p_displayed_option - 1))::smallint;
  if v_original is null then raise exception 'Displayed answer is invalid' using errcode = '22023'; end if;
  insert into public.academy_exam_attempt_answers (attempt_id, question_id, selected_option)
    values (v.id, p_question_id, v_original) on conflict (attempt_id, question_id) do nothing;
  insert into public.academy_exam_attempt_events (attempt_id, student_id, event_type, question_index)
    values (v.id, v.student_id, 'answer_locked', v.current_question_index);
  if v.current_question_index >= cardinality(v.question_order) then
    perform app_private.finish_exam_attempt(v.id, 'submitted');
  else
    v_next_id := v.question_order[v.current_question_index + 1];
    select q.time_limit_seconds + v.extra_time_seconds into v_next_seconds from public.academy_exam_questions q where q.id = v_next_id;
    update public.academy_exam_attempts a set current_question_index = a.current_question_index + 1,
      question_opened_at = pg_catalog.clock_timestamp(), question_deadline = pg_catalog.clock_timestamp() + pg_catalog.make_interval(secs => v_next_seconds),
      updated_at = pg_catalog.clock_timestamp() where a.id = v.id;
  end if;
  return app_private.exam_attempt_state(v.id);
end;
$$;
revoke all on function app_private.answer_exam_attempt(uuid, uuid, smallint) from public, anon, authenticated;

create function app_private.report_exam_tab_leave(p_attempt_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.academy_exam_attempts%rowtype; v_limit smallint;
begin
  if not app_private.can_submit_student_feedback() then raise exception 'Active student session required' using errcode = '42501'; end if;
  select * into v from public.academy_exam_attempts a where a.id = p_attempt_id and a.student_id = (select auth.uid())
    and a.auth_session_id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid for update;
  if not found then raise exception 'Attempt is unavailable for this session' using errcode = '42501'; end if;
  if v.status <> 'in_progress' then return app_private.exam_attempt_state(v.id); end if;
  select e.tab_switch_limit into v_limit from public.academy_exams e where e.id = v.exam_id;
  update public.academy_exam_attempts a set tab_switch_warnings = a.tab_switch_warnings + 1, updated_at = pg_catalog.clock_timestamp() where a.id = v.id;
  insert into public.academy_exam_attempt_events (attempt_id, student_id, event_type, question_index)
    values (v.id, v.student_id, 'tab_leave', v.current_question_index);
  if v.tab_switch_warnings + 1 >= v_limit then
    perform app_private.finish_exam_attempt(v.id, 'tab_submitted');
  end if;
  return app_private.exam_attempt_state(v.id);
end;
$$;
revoke all on function app_private.report_exam_tab_leave(uuid) from public, anon, authenticated;

create function public.start_exam_attempt(p_exam_id uuid) returns jsonb language sql security definer set search_path = ''
as $$ select app_private.start_exam_attempt(p_exam_id) $$;
create function public.get_exam_attempt(p_attempt_id uuid) returns jsonb language sql security definer set search_path = ''
as $$ select app_private.exam_attempt_state(p_attempt_id) $$;
create function public.answer_exam_attempt(p_attempt_id uuid, p_question_id uuid, p_displayed_option smallint) returns jsonb language sql security definer set search_path = ''
as $$ select app_private.answer_exam_attempt(p_attempt_id, p_question_id, p_displayed_option) $$;
create function public.report_exam_tab_leave(p_attempt_id uuid) returns jsonb language sql security definer set search_path = ''
as $$ select app_private.report_exam_tab_leave(p_attempt_id) $$;
revoke all on function public.start_exam_attempt(uuid), public.get_exam_attempt(uuid), public.answer_exam_attempt(uuid, uuid, smallint), public.report_exam_tab_leave(uuid) from public, anon;
grant execute on function public.start_exam_attempt(uuid), public.get_exam_attempt(uuid), public.answer_exam_attempt(uuid, uuid, smallint), public.report_exam_tab_leave(uuid) to authenticated;

create function app_private.block_exam_question_edit_after_attempt()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.academy_exam_attempts a where a.exam_id = old.exam_id) then
    raise exception 'Questions cannot change after an exam attempt starts' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function app_private.block_exam_question_edit_after_attempt() from public, anon, authenticated;
create trigger academy_exam_questions_lock_after_attempt before update on public.academy_exam_questions
  for each row execute function app_private.block_exam_question_edit_after_attempt();

create function app_private.block_exam_settings_edit_after_attempt()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.academy_exam_attempts a where a.exam_id = old.id)
    and (new.opens_at, new.closes_at, new.attempts_allowed, new.cooldown_seconds, new.pass_mark, new.shuffle_questions, new.shuffle_options, new.tab_switch_limit, new.total_marks)
      is distinct from (old.opens_at, old.closes_at, old.attempts_allowed, old.cooldown_seconds, old.pass_mark, old.shuffle_questions, old.shuffle_options, old.tab_switch_limit, old.total_marks) then
    raise exception 'Attempt settings cannot change after an exam attempt starts' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function app_private.block_exam_settings_edit_after_attempt() from public, anon, authenticated;
create trigger academy_exams_lock_attempt_settings before update on public.academy_exams
  for each row execute function app_private.block_exam_settings_edit_after_attempt();

create function app_private.require_question_bank_before_exam_schedule()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_question_count integer; v_question_marks numeric;
begin
  if new.status = 'scheduled' and (tg_op = 'INSERT' or old.status <> 'scheduled') then
    select count(*), coalesce(sum(q.marks), 0) into v_question_count, v_question_marks
      from public.academy_exam_questions q where q.exam_id = new.id and q.is_active;
    if v_question_count = 0 then raise exception 'Add at least one active question before scheduling this exam' using errcode = '23514'; end if;
    if v_question_marks > new.total_marks then raise exception 'Active question marks exceed the exam maximum' using errcode = '23514'; end if;
  end if;
  return new;
end;
$$;
revoke all on function app_private.require_question_bank_before_exam_schedule() from public, anon, authenticated;
create trigger academy_exams_require_questions_before_schedule before insert or update on public.academy_exams
  for each row execute function app_private.require_question_bank_before_exam_schedule();

create function app_private.audit_exam_assignment()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
    values (new.assigned_by, 'exam_student_assigned', 'academy_exam_assignments', new.id::text,
      pg_catalog.jsonb_build_object('exam_id', new.exam_id, 'student_id', new.student_id, 'extra_time_seconds', new.extra_time_seconds));
  return new;
end;
$$;
revoke all on function app_private.audit_exam_assignment() from public, anon, authenticated;
create trigger academy_exam_assignments_audit_create after insert on public.academy_exam_assignments
  for each row execute function app_private.audit_exam_assignment();

comment on table public.academy_exam_attempts is 'Server-timed attempts. Student reads are restricted to summary columns; current question is returned by a session-bound RPC.';
comment on table public.academy_exam_attempt_answers is 'Private locked answers. Correct options are evaluated only inside the database.';
comment on function public.start_exam_attempt(uuid) is 'Starts or resumes a scheduled, assigned exam attempt for the current active student session.';
