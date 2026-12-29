# Decisions

- **Product name:** D8 Institute. Product-facing UI, metadata, email templates, and local demo labels use this name. The local workspace folder remains `qalamgah-academy` so existing IDE paths and Git checkout stay intact; original Stitch screen identifiers remain as source references.

- **Framework:** Next.js App Router, strict TypeScript, Tailwind CSS 4, generated with the current `create-next-app` CLI. This matches the requested stack while keeping the app in a single workspace project.
- **Project location:** The runnable app is in `qalamgah-academy/`; the original screen export stays at the workspace root as a reference.
- **Phase 1 preview:** `/dev/ui` is a design-system gallery. It demonstrates light, night, and Urdu typography plus reusable button, chip, input, status, card, and token styles. The gallery is a development preview, not academy functionality.
- **Component source:** The export's design-system document references sticker sheets that were not included. Phase 1 establishes equivalent primitives from the supplied tokens rather than assuming those files exist.
- **Data and demo content:** No people, reviews, course statistics, certificates, or payments are represented as live data until a database is connected. Phase 0/1 screens are design-system examples only.
- **Unknown service choices:** Keep gateway, video, email, and AI behind adapters and environment variables. Do not select a paid vendor until owner credentials and commercial requirements are available.
- **Course/video boundary:** Course and enrolment records live in D8 Supabase. A Cloudflare Stream adapter is available only when explicitly enabled with server-side credentials. No video vendor, account, price, or lesson asset is assumed by the schema or seeded into production.
- **Locale:** Store UTC timestamps and display in `Asia/Karachi`; default address, owner contact, and payment accounts remain editable settings. Missing owner-provided values are captured in `OPEN_QUESTIONS.md`.
- **Accessibility and motion:** Keep visible focus, labels, reduced-motion CSS, and readable solid surfaces as shared defaults.
- **Supabase SDK:** Pin `@supabase/ssr` 0.12.7 and `@supabase/supabase-js` 2.121.0 after checking the current Supabase SSR guide. Use cookie-based SSR clients and `getUser()` for protected requests; never authorize from editable user metadata.
- **Roles:** Store `student`, `teacher`, `admin`, and `owner` in `profiles.role`. New auth users always start as pending students. Staff roles can only be claimed from a database invitation matching the verified auth email. No browser signup accepts a role field.
- **Local Supabase:** Use CLI 3.8.0 with `config.jsonc`. The CLI reports valid configuration. Local OTP templates send a six-digit token to both new and existing users.
- **Demo identities:** Use test accounts only on localhost; the seed script refuses non-local hosts and production mode. Production owner bootstrap is a trusted one-time operator action, not a public signup flow.
- **Hosted project:** D8 Institute uses Supabase project `befpqvnocgwhioiknemk` in West EU (Ireland). The unrelated `kpBook` project remains untouched.
