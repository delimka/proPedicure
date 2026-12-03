-- creates the admin account (sign in with phone + password)
-- run after the migration; fill in phone and password here in the sql editor, don't commit them
-- the phone is stored as <digits>@phone.invalid, see src/features/auth/identifier.ts

do $$
declare
  v_phone    text := '+372XXXXXXXX';
  v_password text := 'CHANGE-ME-IN-SQL-EDITOR';
  v_name     text := 'Admin';
  v_email    text := regexp_replace(v_phone, '\D', '', 'g') || '@phone.invalid';
  v_id       uuid := gen_random_uuid();
begin
  if v_password = 'CHANGE-ME-IN-SQL-EDITOR' or v_phone like '%X%' then
    raise exception 'Fill in v_phone and v_password first';
  end if;

  if exists (select 1 from auth.users where email = v_email) then
    update auth.users
       set encrypted_password = extensions.crypt(v_password, extensions.gen_salt('bf')),
           raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"super-admin"}'::jsonb,
           updated_at = now()
     where email = v_email;
    raise notice 'Existing admin updated: %', v_email;
    return;
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(v_password, extensions.gen_salt('bf')), now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'super-admin'),
    jsonb_build_object('full_name', v_name, 'phone', v_phone),
    now(), now(), '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now()
  );

  raise notice 'Admin created: % (sign in with %)', v_email, v_phone;
end $$;
