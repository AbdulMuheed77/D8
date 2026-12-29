begin;
select plan(20);

select ok((select relrowsecurity from pg_class where oid = 'public.academy_exams'::regclass), 'academy exams have RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.academy_exam_results'::regclass), 'exam results have RLS');
select ok(not has_table_privilege('anon', 'public.academy_exams', 'select'), 'anonymous users cannot read exams');
select ok(not has_table_privilege('anon', 'public.academy_exam_results', 'select'), 'anonymous users cannot read results');
select ok(not has_table_privilege('anon', 'public.academy_exam_results', 'insert'), 'anonymous users cannot submit results');
select ok(has_table_privilege('authenticated', 'public.academy_exams', 'select'), 'signed-in exam reads are subject to RLS');
select ok(has_table_privilege('authenticated', 'public.academy_exam_results', 'select'), 'signed-in result reads are subject to RLS');
select ok(has_column_privilege('authenticated', 'public.academy_exams', 'title', 'insert'), 'admins can request exam creation subject to RLS');
select ok(has_column_privilege('authenticated', 'public.academy_exam_results', 'score', 'insert'), 'admins can request result entry subject to RLS');
select ok(not has_table_privilege('authenticated', 'public.academy_exams', 'delete'), 'exam records cannot be deleted');
select ok(not has_table_privilege('authenticated', 'public.academy_exam_results', 'delete'), 'result records cannot be deleted');
select ok(not has_column_privilege('authenticated', 'public.academy_exams', 'created_by', 'insert'), 'exam creator cannot be forged');
select ok(not has_column_privilege('authenticated', 'public.academy_exam_results', 'recorded_by', 'insert'), 'result recorder cannot be forged');
select ok(not has_column_privilege('authenticated', 'public.academy_exam_results', 'published_at', 'update'), 'result publication timestamp is database managed');
select ok((select count(*) = 4 from pg_policies where schemaname = 'public' and tablename = 'academy_exams'), 'student and admin exam policies exist');
select ok((select count(*) = 4 from pg_policies where schemaname = 'public' and tablename = 'academy_exam_results'), 'student and admin result policies exist');
select ok((select with_check like '%completed%' from pg_policies where schemaname = 'public' and tablename = 'academy_exam_results' and policyname = 'academy_exam_results_admin_create'), 'admins cannot publish a result before exam completion');
select ok((select with_check like '%completed%' from pg_policies where schemaname = 'public' and tablename = 'academy_exam_results' and policyname = 'academy_exam_results_admin_update'), 'admins cannot update a published result before exam completion');
select ok(not has_function_privilege('authenticated', 'app_private.audit_academy_exam_change()', 'execute'), 'signed-in users cannot call the exam audit trigger function');
select ok(not has_function_privilege('authenticated', 'app_private.audit_academy_exam_result_change()', 'execute'), 'signed-in users cannot call the result audit trigger function');

select * from finish();
rollback;
