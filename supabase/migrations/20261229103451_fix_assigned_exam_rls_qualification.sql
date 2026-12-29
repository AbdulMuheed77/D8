-- Qualify the outer exam id so assignment/result checks compare against the current exam row.
drop policy academy_exams_student_read on public.academy_exams;
create policy academy_exams_student_read on public.academy_exams
  for select to authenticated
  using (
    app_private.can_submit_student_feedback()
    and (
      (status = 'scheduled' and exists (
        select 1 from public.academy_exam_assignments a
        where a.exam_id = public.academy_exams.id and a.student_id = (select auth.uid())
      ))
      or (status = 'completed' and (
        exists (select 1 from public.academy_exam_assignments a where a.exam_id = public.academy_exams.id and a.student_id = (select auth.uid()))
        or exists (select 1 from public.academy_exam_results r where r.exam_id = public.academy_exams.id and r.student_id = (select auth.uid()) and r.status = 'published')
      ))
    )
  );
