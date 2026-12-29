begin;
select plan(13);

select ok((select relrowsecurity from pg_class where oid = 'public.payment_receipts'::regclass), 'payment receipts have RLS');
select ok(not has_table_privilege('anon', 'public.payment_receipts', 'select'), 'anonymous users cannot read payment receipts');
select ok(not has_table_privilege('anon', 'public.payment_receipts', 'insert'), 'anonymous users cannot create receipts');
select ok(has_table_privilege('authenticated', 'public.payment_receipts', 'select'), 'signed-in users can request receipt reads subject to RLS');
select ok(has_column_privilege('authenticated', 'public.payment_receipts', 'amount', 'insert'), 'signed-in users have insert privilege subject to admin RLS');
select ok(not has_table_privilege('authenticated', 'public.payment_receipts', 'update'), 'receipt records cannot be updated');
select ok(not has_table_privilege('authenticated', 'public.payment_receipts', 'delete'), 'receipt records cannot be deleted');
select ok(not has_column_privilege('authenticated', 'public.payment_receipts', 'recorded_by', 'insert'), 'receipt actor cannot be forged by browser clients');
select ok(not has_column_privilege('authenticated', 'public.payment_receipts', 'receipt_number', 'insert'), 'receipt number is database generated');
select ok(has_function_privilege('authenticated', 'app_private.is_current_app_session()', 'execute'), 'receipt RLS can verify the current app session');
select ok(has_function_privilege('authenticated', 'app_private.has_current_role(public.app_role)', 'execute'), 'receipt RLS can verify the signed-in role');
select ok((select count(*) = 3 from pg_policies where schemaname = 'public' and tablename = 'payment_receipts'), 'student-read, admin-read, and admin-create policies exist');
select ok(not has_function_privilege('anon', 'app_private.audit_payment_receipt_create()', 'execute'), 'anonymous users cannot invoke the audit trigger function');

select * from finish();
rollback;
