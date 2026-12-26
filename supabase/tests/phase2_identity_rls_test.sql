begin;
select plan(30);

select ok((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass), 'profiles has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.staff_invites'::regclass), 'staff_invites has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.devices'::regclass), 'devices has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.sessions'::regclass), 'sessions has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.device_reset_requests'::regclass), 'device_reset_requests has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.audit_log'::regclass), 'audit_log has RLS');

select ok(not has_table_privilege('anon', 'public.profiles', 'select'), 'anon cannot read profiles');
select ok(not has_table_privilege('anon', 'public.profiles', 'insert'), 'anon cannot insert profiles');
select ok(not has_table_privilege('authenticated', 'public.profiles', 'insert'), 'authenticated cannot insert profiles');
select ok(not has_table_privilege('authenticated', 'public.profiles', 'delete'), 'authenticated cannot delete profiles');
select ok(not has_table_privilege('authenticated', 'public.devices', 'insert'), 'authenticated cannot register devices by direct table write');
select ok(not has_table_privilege('authenticated', 'public.sessions', 'insert'), 'authenticated cannot create sessions by direct table write');
select ok(not has_column_privilege('authenticated', 'public.devices', 'cookie_hash', 'select'), 'device cookie hashes are not readable by browser clients');
select ok(not has_column_privilege('authenticated', 'public.sessions', 'session_token_hash', 'select'), 'session token hashes are not readable by browser clients');
select ok(has_function_privilege('service_role', 'public.register_device_session(uuid,uuid,text,text,public.device_kind,text,text,text)', 'execute'), 'server service role can register device sessions');
select ok(not has_function_privilege('authenticated', 'public.register_device_session(uuid,uuid,text,text,public.device_kind,text,text,text)', 'execute'), 'browser clients cannot register device sessions');
select ok(has_function_privilege('authenticated', 'public.verify_app_session(text)', 'execute'), 'signed-in session guard can verify its opaque cookie without reading hashes');
select ok(not has_table_privilege('authenticated', 'public.audit_log', 'insert'), 'authenticated cannot insert audit events');
select ok(has_column_privilege('authenticated', 'public.profiles', 'full_name', 'update'), 'student can update allowed name field');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'role', 'update'), 'student cannot update role');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'status', 'update'), 'student cannot update account status');
select ok(not has_column_privilege('authenticated', 'public.profiles', 'is_onboarded', 'update'), 'student cannot self-approve onboarding');

select ok(has_function_privilege('authenticated', 'public.complete_onboarding(text,text,text,public.learning_mode)', 'execute'), 'authenticated user can call onboarding RPC');
select ok(not has_function_privilege('anon', 'public.complete_onboarding(text,text,text,public.learning_mode)', 'execute'), 'anon cannot call onboarding RPC');
select ok(has_function_privilege('authenticated', 'public.claim_staff_invite()', 'execute'), 'signed-in staff can claim an invite');
select ok(not has_function_privilege('anon', 'public.claim_staff_invite()', 'execute'), 'anon cannot claim a staff invite');
select ok(has_function_privilege('authenticated', 'public.create_staff_invite(text,public.app_role,timestamp with time zone)', 'execute'), 'owner invite RPC is available and role checked in function');
select ok(not has_function_privilege('anon', 'public.create_staff_invite(text,public.app_role,timestamp with time zone)', 'execute'), 'anon cannot create staff invites');
select ok(has_function_privilege('authenticated', 'public.review_student_account(uuid,public.account_status,text)', 'execute'), 'signed-in admin review RPC is callable and role checked in function');
select ok(not has_function_privilege('anon', 'public.review_student_account(uuid,public.account_status,text)', 'execute'), 'anon cannot review student accounts');

select * from finish();
rollback;
