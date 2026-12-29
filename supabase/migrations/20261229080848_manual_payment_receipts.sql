-- Manually verified payments only. This table does not initiate a charge or transfer.
create table public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique default (
    'D8-' || to_char(current_date, 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
  ),
  student_id uuid not null references public.profiles(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  payment_method text not null check (payment_method in ('cash', 'bank_transfer', 'jazzcash', 'easypaisa', 'other')),
  external_reference text check (external_reference is null or char_length(btrim(external_reference)) <= 160),
  course_label text check (course_label is null or char_length(btrim(course_label)) <= 160),
  memo text check (memo is null or char_length(btrim(memo)) <= 1000),
  received_on date not null default current_date check (received_on <= current_date),
  recorded_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index payment_receipts_student_created_idx on public.payment_receipts (student_id, received_on desc, created_at desc);
create index payment_receipts_created_idx on public.payment_receipts (created_at desc);

alter table public.payment_receipts enable row level security;
revoke all on public.payment_receipts from public, anon, authenticated;
grant select on public.payment_receipts to authenticated;
grant insert (student_id, amount, currency, payment_method, external_reference, course_label, memo, received_on)
  on public.payment_receipts to authenticated;
grant all on public.payment_receipts to service_role;

create policy payment_receipts_student_read on public.payment_receipts
  for select to authenticated
  using (
    student_id = (select auth.uid())
    and app_private.can_submit_student_feedback()
  );

create policy payment_receipts_admin_read on public.payment_receipts
  for select to authenticated
  using (app_private.is_current_app_session() and app_private.is_admin_or_owner());

create policy payment_receipts_admin_create on public.payment_receipts
  for insert to authenticated
  with check (
    app_private.is_current_app_session()
    and app_private.is_admin_or_owner()
    and recorded_by = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = student_id and p.role = 'student'
    )
  );

create function app_private.audit_payment_receipt_create()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
  values (
    new.recorded_by,
    'payment_receipt_recorded',
    'payment_receipts',
    new.receipt_number,
    pg_catalog.jsonb_build_object(
      'student_id', new.student_id,
      'amount', new.amount,
      'currency', new.currency,
      'payment_method', new.payment_method
    )
  );
  return new;
end;
$$;
revoke all on function app_private.audit_payment_receipt_create() from public, anon, authenticated;

create trigger payment_receipts_audit_create
  after insert on public.payment_receipts
  for each row execute function app_private.audit_payment_receipt_create();

comment on table public.payment_receipts is 'Append-only receipts for payments already received and verified by an admin. Does not initiate payment.';
