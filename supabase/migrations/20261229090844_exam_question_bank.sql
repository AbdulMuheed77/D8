-- Private admin-managed question content. Student delivery waits for the attempt engine.
create type public.academy_question_type as enum ('multiple_choice', 'true_false');

create table public.academy_exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.academy_exams(id) on delete restrict,
  prompt text not null check (char_length(btrim(prompt)) between 8 and 2000),
  question_type public.academy_question_type not null default 'multiple_choice',
  options text[] not null,
  correct_option smallint not null,
  marks numeric(8,2) not null check (marks > 0),
  time_limit_seconds integer not null default 10 check (time_limit_seconds between 5 and 300),
  sort_order integer not null check (sort_order > 0),
  is_active boolean not null default true,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  updated_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cardinality(options) between 2 and 5),
  check (array_position(options, null) is null),
  check (array_position(options, '') is null),
  check (correct_option between 1 and cardinality(options)),
  check (question_type <> 'true_false' or options = array['True', 'False']::text[]),
  unique (exam_id, sort_order)
);

create index academy_exam_questions_exam_active_order_idx
  on public.academy_exam_questions (exam_id, is_active, sort_order);
alter table public.academy_exam_questions enable row level security;
revoke all on public.academy_exam_questions from public, anon, authenticated;
grant select on public.academy_exam_questions to authenticated;
grant insert (exam_id, prompt, question_type, options, correct_option, marks, time_limit_seconds, sort_order, is_active)
  on public.academy_exam_questions to authenticated;
grant update (prompt, question_type, options, correct_option, marks, time_limit_seconds, sort_order, is_active)
  on public.academy_exam_questions to authenticated;
grant all on public.academy_exam_questions to service_role;

create policy academy_exam_questions_admin_read on public.academy_exam_questions
  for select to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
create policy academy_exam_questions_admin_create on public.academy_exam_questions
  for insert to authenticated
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and created_by = (select auth.uid())
    and updated_by = (select auth.uid())
    and exists (select 1 from public.academy_exams e where e.id = exam_id and e.status <> 'archived' and marks <= e.total_marks)
  );
create policy academy_exam_questions_admin_update on public.academy_exam_questions
  for update to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and updated_by = (select auth.uid())
    and exists (select 1 from public.academy_exams e where e.id = exam_id and e.status <> 'archived' and marks <= e.total_marks)
  );

create function app_private.prepare_academy_exam_question_update()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_by := (select auth.uid());
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function app_private.prepare_academy_exam_question_update() from public, anon, authenticated;
create trigger academy_exam_questions_prepare_update before update on public.academy_exam_questions
  for each row execute function app_private.prepare_academy_exam_question_update();

create function app_private.validate_academy_exam_question_total()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_total numeric; v_other_marks numeric;
begin
  select e.total_marks into v_total from public.academy_exams e where e.id = new.exam_id for update;
  if not found then raise exception 'Exam record not found' using errcode = '23503'; end if;
  select coalesce(sum(q.marks), 0) into v_other_marks
    from public.academy_exam_questions q
    where q.exam_id = new.exam_id and q.is_active and q.id <> new.id;
  if new.is_active and v_other_marks + new.marks > v_total then
    raise exception 'Active question marks exceed the exam maximum' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function app_private.validate_academy_exam_question_total() from public, anon, authenticated;
create trigger academy_exam_questions_validate_total before insert or update on public.academy_exam_questions
  for each row execute function app_private.validate_academy_exam_question_total();

create function app_private.audit_academy_exam_question_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
  values (new.updated_by,
    case when tg_op = 'INSERT' then 'exam_question_created' else 'exam_question_updated' end,
    'academy_exam_questions', new.id::text,
    pg_catalog.jsonb_build_object('exam_id', new.exam_id, 'question_type', new.question_type,
      'sort_order', new.sort_order, 'is_active', new.is_active));
  return new;
end;
$$;
revoke all on function app_private.audit_academy_exam_question_change() from public, anon, authenticated;
create trigger academy_exam_questions_audit_change after insert or update on public.academy_exam_questions
  for each row execute function app_private.audit_academy_exam_question_change();

comment on table public.academy_exam_questions is 'Private admin question bank; answer keys are not readable by students until a secure attempt RPC is added.';
