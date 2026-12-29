-- Separate public academy details from private payment instructions.
create table public.academy_public_profile (
  id smallint primary key default 1 check (id = 1),
  academy_name text not null default 'D8 Institute' check (char_length(btrim(academy_name)) between 2 and 100),
  public_email text,
  phone text,
  whatsapp text,
  campus_address text,
  desk_hours text,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (public_email is null or (public_email = lower(btrim(public_email)) and public_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  check (phone is null or phone ~ '^\+?[0-9][0-9 ()-]{7,19}$'),
  check (whatsapp is null or whatsapp ~ '^\+?[0-9][0-9 ()-]{7,19}$'),
  check (campus_address is null or char_length(campus_address) <= 300),
  check (desk_hours is null or char_length(desk_hours) <= 200)
);

create table public.academy_payment_settings (
  id smallint primary key default 1 check (id = 1),
  bank_name text,
  bank_account_title text,
  bank_iban text,
  jazzcash_account text,
  easypaisa_account text,
  bank_transfer_enabled boolean not null default false,
  jazzcash_enabled boolean not null default false,
  easypaisa_enabled boolean not null default false,
  cash_at_academy_enabled boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (bank_name is null or char_length(btrim(bank_name)) between 2 and 120),
  check (bank_account_title is null or char_length(btrim(bank_account_title)) between 2 and 120),
  check (bank_iban is null or (char_length(regexp_replace(bank_iban, '\s', '', 'g')) between 15 and 34 and upper(bank_iban) !~ '[^A-Z0-9 ]')),
  check (jazzcash_account is null or char_length(btrim(jazzcash_account)) between 6 and 60),
  check (easypaisa_account is null or char_length(btrim(easypaisa_account)) between 6 and 60),
  check (not bank_transfer_enabled or (bank_name is not null and bank_account_title is not null and bank_iban is not null)),
  check (not jazzcash_enabled or jazzcash_account is not null),
  check (not easypaisa_enabled or easypaisa_account is not null)
);

insert into public.academy_public_profile (id, academy_name) values (1, 'D8 Institute');
insert into public.academy_payment_settings (id) values (1);

alter table public.academy_public_profile enable row level security;
alter table public.academy_payment_settings enable row level security;

revoke all on public.academy_public_profile, public.academy_payment_settings from public, anon, authenticated;
grant select (id, academy_name, public_email, phone, whatsapp, campus_address, desk_hours, created_at, updated_at)
  on public.academy_public_profile to anon, authenticated;
grant select on public.academy_payment_settings to authenticated;
grant all on public.academy_public_profile, public.academy_payment_settings to service_role;

create policy academy_public_profile_public_read on public.academy_public_profile
  for select to anon, authenticated using (id = 1);
create policy academy_payment_settings_owner_read on public.academy_payment_settings
  for select to authenticated using (app_private.is_owner());

create function public.update_academy_settings(
  p_academy_name text,
  p_public_email text,
  p_phone text,
  p_whatsapp text,
  p_campus_address text,
  p_desk_hours text,
  p_bank_name text,
  p_bank_account_title text,
  p_bank_iban text,
  p_jazzcash_account text,
  p_easypaisa_account text,
  p_bank_transfer_enabled boolean,
  p_jazzcash_enabled boolean,
  p_easypaisa_enabled boolean,
  p_cash_at_academy_enabled boolean
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
begin
  if v_actor is null or not app_private.is_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  update public.academy_public_profile
    set academy_name = btrim(p_academy_name),
        public_email = nullif(lower(btrim(coalesce(p_public_email, ''))), ''),
        phone = nullif(btrim(coalesce(p_phone, '')), ''),
        whatsapp = nullif(btrim(coalesce(p_whatsapp, '')), ''),
        campus_address = nullif(btrim(coalesce(p_campus_address, '')), ''),
        desk_hours = nullif(btrim(coalesce(p_desk_hours, '')), '')
    where id = 1;
  if not found then raise exception 'Academy profile row is missing' using errcode = 'P0002'; end if;

  update public.academy_payment_settings
    set bank_name = nullif(btrim(coalesce(p_bank_name, '')), ''),
        bank_account_title = nullif(btrim(coalesce(p_bank_account_title, '')), ''),
        bank_iban = nullif(upper(regexp_replace(coalesce(p_bank_iban, ''), '\s', '', 'g')), ''),
        jazzcash_account = nullif(btrim(coalesce(p_jazzcash_account, '')), ''),
        easypaisa_account = nullif(btrim(coalesce(p_easypaisa_account, '')), ''),
        bank_transfer_enabled = coalesce(p_bank_transfer_enabled, false),
        jazzcash_enabled = coalesce(p_jazzcash_enabled, false),
        easypaisa_enabled = coalesce(p_easypaisa_enabled, false),
        cash_at_academy_enabled = coalesce(p_cash_at_academy_enabled, false)
    where id = 1;
  if not found then raise exception 'Payment settings row is missing' using errcode = 'P0002'; end if;
end;
$$;
revoke all on function public.update_academy_settings(text, text, text, text, text, text, text, text, text, text, text, boolean, boolean, boolean, boolean) from public, anon;
grant execute on function public.update_academy_settings(text, text, text, text, text, text, text, text, text, text, text, boolean, boolean, boolean, boolean) to authenticated;

create function app_private.audit_settings_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_before jsonb := pg_catalog.to_jsonb(old);
  v_after jsonb := pg_catalog.to_jsonb(new);
  v_changed_fields text[];
begin
  select coalesce(pg_catalog.array_agg(before_entry.key order by before_entry.key), array[]::text[])
    into v_changed_fields
    from pg_catalog.jsonb_each(v_before) as before_entry
    join pg_catalog.jsonb_each(v_after) as after_entry using (key)
    where before_entry.key not in ('updated_at', 'updated_by')
      and before_entry.value is distinct from after_entry.value;

  new.updated_at := pg_catalog.now();
  new.updated_by := (select auth.uid());
  if cardinality(v_changed_fields) > 0 then
    insert into public.audit_log (actor_id, action, entity_type, entity_id, details)
    values ((select auth.uid()), tg_table_name || '_updated', tg_table_name, new.id::text,
      pg_catalog.jsonb_build_object('changed_fields', v_changed_fields));
  end if;
  return new;
end;
$$;
revoke all on function app_private.audit_settings_change() from public, anon, authenticated;

create trigger academy_public_profile_audit
  before update on public.academy_public_profile
  for each row execute function app_private.audit_settings_change();
create trigger academy_payment_settings_audit
  before update on public.academy_payment_settings
  for each row execute function app_private.audit_settings_change();

comment on table public.academy_public_profile is 'Owner-managed public contact details. Only these approved public fields are readable by visitors.';
comment on table public.academy_payment_settings is 'Private owner-managed transfer and cash instructions. Never exposed to anonymous visitors.';
