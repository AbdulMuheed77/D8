-- Keep public catalogue reads independent from authenticated session helpers.
-- PostgreSQL may evaluate both sides of an OR expression in a policy, so an
-- anonymous published-course request must not call an authenticated-only helper.
drop policy academy_courses_public_read on public.academy_courses;

create policy academy_courses_published_read on public.academy_courses
  for select to anon, authenticated using (status = 'published');

create policy academy_courses_admin_read on public.academy_courses
  for select to authenticated using (
    app_private.is_current_app_session() and app_private.is_admin_or_owner()
  );
