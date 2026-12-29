-- Keep result publication behind the exam's completed status at the database boundary.
drop policy academy_exam_results_admin_create on public.academy_exam_results;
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
      where e.id = exam_id
        and e.status in ('scheduled', 'completed')
        and score <= e.total_marks
        and (academy_exam_results.status <> 'published' or e.status = 'completed')
    )
  );

drop policy academy_exam_results_admin_update on public.academy_exam_results;
create policy academy_exam_results_admin_update on public.academy_exam_results
  for update to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and updated_by = (select auth.uid())
    and exists (
      select 1 from public.academy_exams e
      where e.id = exam_id
        and e.status in ('scheduled', 'completed')
        and score <= e.total_marks
        and (academy_exam_results.status <> 'published' or e.status = 'completed')
    )
  );

comment on policy academy_exam_results_admin_create on public.academy_exam_results is
  'Active admins can record a student score, and publish it only after the exam is completed.';
comment on policy academy_exam_results_admin_update on public.academy_exam_results is
  'Active admins can update results and publish them only after the exam is completed.';
