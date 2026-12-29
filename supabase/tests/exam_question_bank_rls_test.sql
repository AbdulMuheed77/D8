begin;
select plan(12);

select ok((select relrowsecurity from pg_class where oid = 'public.academy_exam_questions'::regclass), 'question bank has RLS');
select ok(not has_table_privilege('anon', 'public.academy_exam_questions', 'select'), 'anonymous users cannot read question bank');
select ok(not has_table_privilege('anon', 'public.academy_exam_questions', 'insert'), 'anonymous users cannot create questions');
select ok(not has_table_privilege('anon', 'public.academy_exam_questions', 'update'), 'anonymous users cannot edit questions');
select ok(has_table_privilege('authenticated', 'public.academy_exam_questions', 'select'), 'authenticated reads are subject to admin-only RLS');
select ok(has_column_privilege('authenticated', 'public.academy_exam_questions', 'prompt', 'insert'), 'admins can request question creation subject to RLS');
select ok(has_column_privilege('authenticated', 'public.academy_exam_questions', 'prompt', 'update'), 'admins can request question updates subject to RLS');
select ok(not has_table_privilege('authenticated', 'public.academy_exam_questions', 'delete'), 'question records are archived instead of deleted');
select ok((select count(*) = 3 from pg_policies where schemaname = 'public' and tablename = 'academy_exam_questions'), 'only three admin question policies exist');
select ok(not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'academy_exam_questions' and policyname like '%student%'), 'students have no question or answer-key policy');
select ok(not has_function_privilege('authenticated', 'app_private.audit_academy_exam_question_change()', 'execute'), 'signed-in users cannot call the question audit trigger function');
select ok(exists (select 1 from pg_trigger where tgrelid = 'public.academy_exam_questions'::regclass and tgname = 'academy_exam_questions_validate_total' and not tgisinternal), 'database guard checks the active question mark total');

select * from finish();
rollback;
