-- Expose only invoker wrappers in public. Their session-checked helpers stay private.
alter function public.start_exam_attempt(uuid) security invoker;
alter function public.get_exam_attempt(uuid) security invoker;
alter function public.answer_exam_attempt(uuid, uuid, smallint) security invoker;
alter function public.report_exam_tab_leave(uuid) security invoker;

grant usage on schema app_private to authenticated;
grant execute on function app_private.start_exam_attempt(uuid) to authenticated;
grant execute on function app_private.exam_attempt_state(uuid) to authenticated;
grant execute on function app_private.answer_exam_attempt(uuid, uuid, smallint) to authenticated;
grant execute on function app_private.report_exam_tab_leave(uuid) to authenticated;

revoke execute on function app_private.finish_exam_attempt(uuid, public.academy_exam_attempt_status) from authenticated;
revoke execute on function app_private.expire_abandoned_exam_attempts() from authenticated;

comment on function public.start_exam_attempt(uuid) is 'Invoker wrapper for the session-bound exam attempt start function.';
comment on function public.get_exam_attempt(uuid) is 'Invoker wrapper for the current session-bound exam question state.';
comment on function public.answer_exam_attempt(uuid, uuid, smallint) is 'Invoker wrapper for the current session-bound answer submission.';
comment on function public.report_exam_tab_leave(uuid) is 'Invoker wrapper for recording an exam tab leave.';
