# Build progress

## Current phase

Phase 2 — database, security, sign-in, role checks, onboarding, and device/session foundations.

## Phase 0 and Phase 1 complete

- Reviewed the design system and all 65 screen exports; added a 1,040-control inventory and route map.
- Scaffolded Next.js App Router with TypeScript/Tailwind and built the `/dev/ui` design system and responsive shared primitives.
- Added decisions, open questions, risk, data-model, and setup documentation.

## Phase 2 implemented locally

- Added Supabase CLI 3.8.0, local Supabase config, OTP templates, and a migration for profiles, invitations, devices, sessions, device reset requests, and append-only audit entries.
- Added database-owned roles and status, RLS on each new public table, limited profile column grants, role lookup helpers, onboarding RPC, owner-only staff invite RPCs, staff invite claim, and admin/owner student status review RPC.
- Added cookie-based SSR/browser clients, optimistic Next.js proxy auth redirects, server-side role guard helpers, Google/email-code sign-in, staff invite-only sign-in, onboarding, waiting, paused, no-permission, device-reset, and session-moved routes.
- Added server-only device registration with one active device slot per category, one active app session per account, moved-session checks, and staff-reviewed device reset requests. Token hashes are excluded from browser-readable columns.
- Added localhost-only demo account seeding and pgTAP checks for RLS, write grants, protected role/status fields, and RPC access.

## Verification and limits

- `supabase config validate`: pass.
- `npm run lint`: pass.
- `npm run typecheck`: pass.
- `npm run build`: pass.
- `npm run audit:ui`: pass for 12 routes and 9 internal destinations against the production build.
- `npm run test:db`: not run. `supabase start` could not connect to Docker Desktop's Linux engine because it is not running.
- The only connected hosted Supabase project is named `kpBook`; it is not confirmed as QalamGah and was left untouched. No QalamGah URL or keys are configured.
- The database migration is not applied or SQL-tested yet. Auth flows show a clear setup state without keys. Google provider credentials and hosted OTP templates still need a QalamGah project.
- Database SQL and pgTAP assertions cover device registration privileges, but database execution and runtime auth behavior remain unverified until Docker and a QalamGah Supabase configuration are available.

## Remaining Phase 2 work

1. Run local Supabase with Docker, apply/reset migrations, fix SQL errors, run pgTAP, and seed/test demo accounts.
2. Exercise email OTP and Google sign-in against configured local/provider settings, then run the expanded pgTAP suite and localhost-only demo seed.
3. Re-run the interaction inventory with runtime-auth verification status after those services are connected.

## Next phase

When the above passes, Phase 3 is the public website, catalogue search/filtering, leads, and certificate verification.
