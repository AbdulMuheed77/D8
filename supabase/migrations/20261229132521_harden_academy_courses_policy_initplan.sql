-- Avoid recalculating the request role for each course row.
drop policy academy_courses_public_read on public.academy_courses;
create policy academy_courses_public_read on public.academy_courses
  for select to anon, authenticated using (
    status = 'published' or ((select auth.role()) = 'authenticated' and app_private.is_current_app_session() and app_private.is_admin_or_owner())
  );
