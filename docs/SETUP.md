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

The owner created a D8 Institute project in West EU (Ireland). Supabase labels its `main` branch as Production. The unrelated `kpBook` project was left untouched. The local app needs the D8 project URL and public key to run connected pages.

Copy the Project URL, publishable key, and secret key from the D8 Institute dashboard into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY`. Keep the secret key server-side; never prefix it with `NEXT_PUBLIC_` or put it in chat/source control. Test migrations locally before applying them to the hosted Production branch. The demo seed script refuses non-local URLs, so do not use it on the hosted project.

Do not grant an owner role from signup metadata. The confirmed owner is already active. Use the owner-only invite function for additional staff.

## Later service integrations

Payment, transactional email, and AI credentials remain unconfigured. Keep provider secrets in deployment environment variables.

### Protected lesson video

Course, chapter, lecture, and enrolment records use the D8 Supabase database. Video uploads and playback remain unavailable until D8 selects a provider and supplies its account credentials. The optional Cloudflare Stream adapter reads `VIDEO_PROVIDER=cloudflare_stream`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_STREAM_API_TOKEN`, and `CLOUDFLARE_STREAM_CUSTOMER_CODE` only on the server. Never use the API token in a `NEXT_PUBLIC_` variable or commit it to source control.

The upload UI uses Cloudflare's resumable tus protocol for lesson files, with 50 MiB chunks and retry/resume handling in the current browser tab. Cloudflare requires tus for files over 200 MB and recommends it for unreliable connections. Upload links reserve storage based on a declared maximum duration, so the current one-hour lesson limit should be reviewed against the account's storage and billing settings. The app checks the provider's processing state and only asks for signed playback for an active enrolled student or an explicitly marked preview lesson. The signed playback link lasts one hour and acts as a bearer URL during that period.
