-- Require the active, unmoved application session in every new policy.
create function app_private.has_current_role(p_role public.app_role)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select app_private.is_current_app_session()
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = p_role)
$$;
revoke all on function app_private.has_current_role(public.app_role) from public, anon;
grant execute on function app_private.has_current_role(public.app_role) to authenticated, service_role;

create function app_private.can_read_student_announcements()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select app_private.is_current_app_session()
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'student' and p.status in ('pending', 'active', 'paused'))
$$;
revoke all on function app_private.can_read_student_announcements() from public, anon;
grant execute on function app_private.can_read_student_announcements() to authenticated, service_role;

create function app_private.can_submit_student_feedback()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select app_private.is_current_app_session()
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'student' and p.status = 'active')
$$;
revoke all on function app_private.can_submit_student_feedback() from public, anon;
grant execute on function app_private.can_submit_student_feedback() to authenticated, service_role;

drop policy announcements_students_read on public.announcements;
create policy announcements_students_read on public.announcements
  for select to authenticated
  using (
    status = 'published'
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
    and app_private.is_current_app_session()
    and (
      audience = 'all'
      or (audience = 'students' and app_private.can_read_student_announcements())
      or (audience = 'teachers' and app_private.has_current_role('teacher'))
      or (audience = 'admins' and app_private.is_admin_or_owner())
    )
  );
drop policy announcements_admin_read on public.announcements;
create policy announcements_admin_read on public.announcements
  for select to authenticated using (app_private.is_current_app_session() and app_private.is_admin_or_owner());
drop policy announcements_admin_create on public.announcements;
create policy announcements_admin_create on public.announcements
  for insert to authenticated
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner() and created_by = (select auth.uid()));
drop policy announcements_admin_update on public.announcements;
create policy announcements_admin_update on public.announcements
  for update to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner());

drop policy announcement_reads_own_read on public.announcement_reads;
create policy announcement_reads_own_read on public.announcement_reads
  for select to authenticated using (app_private.is_current_app_session() and user_id = (select auth.uid()));
drop policy announcement_reads_own_create on public.announcement_reads;
create policy announcement_reads_own_create on public.announcement_reads
  for insert to authenticated
  with check (
    app_private.can_read_student_announcements()
    and user_id = (select auth.uid())
    and exists (
      select 1 from public.announcements a
      where a.id = announcement_id and a.status = 'published'
        and (a.starts_at is null or a.starts_at <= now())
        and (a.ends_at is null or a.ends_at > now())
        and (a.audience in ('all', 'students'))
    )
  );

drop policy feedback_own_read on public.feedback;
create policy feedback_own_read on public.feedback
  for select to authenticated
  using (app_private.is_current_app_session() and (user_id = (select auth.uid()) or app_private.is_admin_or_owner()));
drop policy feedback_student_create on public.feedback;
create policy feedback_student_create on public.feedback
  for insert to authenticated
  with check (
    app_private.can_submit_student_feedback()
    and user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null
  );
drop policy feedback_student_update_pending on public.feedback;
create policy feedback_student_update_pending on public.feedback
  for update to authenticated
  using (app_private.can_submit_student_feedback() and user_id = (select auth.uid()) and status = 'pending')
  with check (app_private.can_submit_student_feedback() and user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);
drop policy feedback_admin_update on public.feedback;
create policy feedback_admin_update on public.feedback
  for update to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner())
  with check (app_private.is_current_app_session() and app_private.is_admin_or_owner());
