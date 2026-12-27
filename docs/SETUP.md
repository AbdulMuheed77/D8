# Setup checklist

## Run the design preview

1. Install Node.js 20.9 or newer.
2. Open a terminal in `qalamgah-academy`.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000/dev/ui`.

## Start local Supabase

1. Install Docker Desktop and start its Linux engine.
2. Run `npm run supabase:start` from `qalamgah-academy` and wait for it to finish.
3. Run `supabase status` and copy the local API URL, publishable key, and secret key into `.env.local` using `.env.example` as the key list.
4. Run `npm run db:reset` to apply local migrations and the seed file.
5. Run `npm run seed:demo` to create local demonstration accounts. This script refuses non-local URLs and production mode. The local demo password is `D8InstituteLocal!2026`; accounts are listed by email in the script.
6. Run `npm run test:db` to execute the RLS checks. Local authentication emails are visible in the Supabase Mailpit service.

The current workspace could not start Supabase because Docker Desktop's Linux engine was unavailable. Start Docker Desktop before running the database steps above.

## Email and Google sign-in setup

Local email OTP uses a six-digit code. The local `supabase/config.jsonc` sets both signup confirmation and magic-link templates to the local OTP templates. In a hosted D8 Institute project, configure the **Confirm signup** and **Magic link or OTP** templates to contain `{{ .Token }}` and remove magic-link URLs, then allow the app callback URL in Auth redirect settings. For Google sign-in, enable Google in that D8 Institute project's Auth providers and enter its client credentials in Supabase Auth settings.

## Hosted D8 Institute project

The owner created a D8 Institute project in West EU (Ireland). Supabase labels its `main` branch as Production, and no migrations have been applied yet. The unrelated `kpBook` project was left untouched. The local app still has no `.env.local` keys configured.

Copy the Project URL, publishable key, and secret key from the D8 Institute dashboard into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY`. Keep the secret key server-side; never prefix it with `NEXT_PUBLIC_` or put it in chat/source control. Test migrations locally before applying them to the hosted Production branch. The demo seed script refuses non-local URLs, so do not use it on the hosted project.

The owner bootstrap email remains an open question. Do not grant an owner role from signup metadata. Bootstrap the confirmed owner once through a trusted database admin operation, then use the owner-only invite function for staff.

## Later service integrations

Payment, video, transactional email, and AI credentials remain unconfigured. Keep provider secrets in deployment environment variables and keep those adapters unavailable in production until a provider is selected and configured.
