-- Let already-approved staff and owners sign in again after their one-time invite has been claimed.
create or replace function public.claim_staff_invite()
returns public.app_role language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
  v_role public.app_role;
  v_status public.account_status;
  v_invite public.staff_invites;
begin
  if v_user_id is null or v_email = '' then
    raise exception 'Sign in with the invited email' using errcode = '42501';
  end if;

  select role, status into v_role, v_status
    from public.profiles where id = v_user_id;

  if found and v_status = 'active' and v_role in ('owner', 'admin', 'teacher') then
    return v_role;
  end if;

  select * into v_invite from public.staff_invites
    where email = v_email and accepted_at is null and revoked_at is null and expires_at > now()
    for update;
  if not found then
    raise exception 'No active staff invitation matches this email' using errcode = '42501';
  end if;

  update public.profiles
    set role = v_invite.role, status = 'active', updated_at = now()
    where id = v_user_id and role = 'student';
  if not found then
    raise exception 'This account already has a staff role or cannot accept an invitation' using errcode = '42501';
  end if;

  update public.staff_invites set accepted_at = now() where id = v_invite.id;
  insert into public.audit_log(actor_id, action, entity_type, entity_id, details)
    values (v_user_id, 'staff_invite_accepted', 'staff_invite', v_invite.id::text,
      jsonb_build_object('role', v_invite.role));
  return v_invite.role;
end;
$$;

revoke all on function public.claim_staff_invite() from public, anon;
grant execute on function public.claim_staff_invite() to authenticated;
