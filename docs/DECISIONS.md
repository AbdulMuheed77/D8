# Decisions

- **Framework:** Next.js App Router, strict TypeScript, Tailwind CSS 4, generated with the current `create-next-app` CLI. This matches the requested stack while keeping the app in a single workspace project.
- **Project location:** The runnable app is in `qalamgah-academy/`; the original screen export stays at the workspace root as a reference.
- **Phase 1 preview:** `/dev/ui` is a design-system gallery. It demonstrates light, night, and Urdu typography plus reusable button, chip, input, status, card, and token styles. The gallery is a development preview, not academy functionality.
- **Component source:** The export's design-system document references sticker sheets that were not included. Phase 1 establishes equivalent primitives from the supplied tokens rather than assuming those files exist.
- **Data and demo content:** No people, reviews, course statistics, certificates, or payments are represented as live data until a database is connected. Phase 0/1 screens are design-system examples only.
- **Unknown service choices:** Keep gateway, video, email, and AI behind adapters and environment variables. Do not select a paid vendor until owner credentials and commercial requirements are available.
- **Locale:** Store UTC timestamps and display in `Asia/Karachi`; default address, owner contact, and payment accounts remain editable settings. Missing owner-provided values are captured in `OPEN_QUESTIONS.md`.
- **Accessibility and motion:** Keep visible focus, labels, reduced-motion CSS, and readable solid surfaces as shared defaults.
