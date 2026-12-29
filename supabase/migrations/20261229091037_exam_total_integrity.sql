-- Keep the exam total above all active question marks and previously recorded scores.
create function app_private.validate_academy_exam_total_update()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_question_total numeric; v_highest_score numeric;
begin
  if new.total_marks is distinct from old.total_marks then
    select coalesce(sum(q.marks), 0) into v_question_total
      from public.academy_exam_questions q where q.exam_id = new.id and q.is_active;
    select coalesce(max(r.score), 0) into v_highest_score
      from public.academy_exam_results r where r.exam_id = new.id;
    if v_question_total > new.total_marks then
      raise exception 'Exam maximum cannot be lower than active question marks' using errcode = '23514';
    end if;
    if v_highest_score > new.total_marks then
      raise exception 'Exam maximum cannot be lower than a recorded result' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function app_private.validate_academy_exam_total_update() from public, anon, authenticated;
create trigger academy_exams_validate_total_update before update of total_marks on public.academy_exams
  for each row execute function app_private.validate_academy_exam_total_update();

comment on function app_private.validate_academy_exam_total_update() is
  'Prevents an exam maximum from being lowered below active question marks or recorded results.';
