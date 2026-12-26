# Setup checklist

## Run the design preview

1. Install Node.js 20.9 or newer.
2. Open a terminal in `qalamgah-academy`.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000/dev/ui`.

## Start local Supabase

1. Install Docker Desktop and start its Linux engine.
2. Run `npm run supabase:start` from `qalamgah-academy` and wait for it to finish.
3. Run `supabase status` and copy the local API URL, publishable key, and service-role key into `.env.local` using `.env.example` as the key list.
4. Run `npm run db:reset` to apply local migrations and the seed file.
5. Run `npm run seed:demo` to create local demonstration accounts. This script refuses non-local URLs and production mode. The local demo password is `QalamGahLocal!2026`; accounts are listed by email in the script.
6. Run `npm run test:db` to execute the RLS checks. Local authentication emails are visible in the Supabase Mailpit service.

The current workspace could not start Supabase because Docker Desktop's Linux engine was unavailable. Start Docker Desktop before running the database steps above.

## Email and Google sign-in setup

Local email OTP uses a six-digit code. The local `supabase/config.jsonc` sets both signup confirmation and magic-link templates to the local OTP templates. In a hosted QalamGah project, configure the **Confirm signup** and **Magic link or OTP** templates to contain `{{ .Token }}` and remove magic-link URLs, then allow the app callback URL in Auth redirect settings. For Google sign-in, enable Google in that QalamGah project's Auth providers and enter its client credentials in Supabase Auth settings.

## Hosted QalamGah project

The only connected project found in this environment is named `kpBook`; it has not been identified as QalamGah and was left untouched. No hosted project URL, publishable key, owner email, or Google OAuth credentials have been configured for this app. Do not point the app at that unrelated project.

To connect the academy, use a QalamGah Supabase project, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` or the deployment environment, then apply the migration from this repository to that project's development environment. Keep `SUPABASE_SERVICE_ROLE_KEY` server-side and use it only for local demo seeding; never prefix it with `NEXT_PUBLIC_`.

The owner bootstrap email remains an open question. Do not grant an owner role from signup metadata. Bootstrap the confirmed owner once through a trusted database admin operation, then use the owner-only invite function for staff.

## Later service integrations

Payment, video, transactional email, and AI credentials remain unconfigured. Keep provider secrets in deployment environment variables and keep those adapters unavailable in production until a provider is selected and configured.
