begin;
select plan(21);

select ok((select relrowsecurity from pg_class where oid = 'public.academy_courses'::regclass), 'course catalogue has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.academy_chapters'::regclass), 'chapters have RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.academy_lectures'::regclass), 'lessons have RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.academy_enrollments'::regclass), 'enrolments have RLS');
select ok(has_table_privilege('anon', 'public.academy_courses', 'select'), 'anonymous visitors can read published catalogue rows subject to RLS');
select ok(not has_table_privilege('anon', 'public.academy_chapters', 'select'), 'anonymous visitors cannot read chapter records');
select ok(not has_table_privilege('anon', 'public.academy_lectures', 'select'), 'anonymous visitors cannot read lesson records');
select ok(not has_table_privilege('anon', 'public.academy_enrollments', 'select'), 'anonymous visitors cannot read enrolments');
select ok(has_table_privilege('authenticated', 'public.academy_enrollments', 'select'), 'signed-in reads are limited by enrolment RLS');
select ok(not has_table_privilege('authenticated', 'public.academy_enrollments', 'insert'), 'students cannot forge enrolments directly');
select ok(not has_table_privilege('authenticated', 'public.academy_enrollments', 'update'), 'students cannot activate or change enrolments directly');
select ok(not has_table_privilege('authenticated', 'public.academy_enrollments', 'delete'), 'enrolment history cannot be deleted by browser clients');
select ok(has_function_privilege('authenticated', 'public.request_academy_enrollment(uuid)', 'execute'), 'signed-in sessions can request enrolment through guarded RPC');
select ok(not has_function_privilege('anon', 'public.request_academy_enrollment(uuid)', 'execute'), 'anonymous users cannot request enrolment');
select ok(has_function_privilege('authenticated', 'public.review_academy_enrollment(uuid,text,text,uuid)', 'execute'), 'signed-in role can reach admin-guarded enrolment review RPC');
select ok(not has_function_privilege('anon', 'public.review_academy_enrollment(uuid,text,text,uuid)', 'execute'), 'anonymous users cannot review enrolments');
select ok(has_function_privilege('authenticated', 'app_private.can_access_academy_course(uuid)', 'execute'), 'RLS can check active course access');
select ok(has_function_privilege('authenticated', 'app_private.can_access_academy_lecture(uuid)', 'execute'), 'RLS can check preview or active enrolment access');
select ok(not has_function_privilege('anon', 'app_private.can_access_academy_lecture(uuid)', 'execute'), 'anonymous users cannot call private lesson access helper');
select ok((select count(*) = 4 from pg_policies where schemaname = 'public' and tablename = 'academy_courses'), 'course catalogue has public read and three staff write policies');
select ok((select count(*) = 1 from pg_policies where schemaname = 'public' and tablename = 'academy_enrollments'), 'enrolments have a single owner/admin or self-read policy');

select * from finish();
rollback;
