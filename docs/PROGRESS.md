# Build progress

## Production verification update — 29 Dec 2026

## Course enrolment and protected video delivery — 29 Dec 2026

- Added production course, chapter, lesson, and enrolment tables with row-level security. Admins can create/publish courses, structure lessons, and review requests. Students request access through a guarded RPC. Paid activation requires a verified PKR receipt covering the listed course price.
- Connected public catalogue, student course pages, admin course builder, and lesson pages to Supabase. The migration and follow-up policy hardening are applied to D8 Institute. A rollback-only production exercise verified request creation, admin activation, denied direct student writes, and protected lesson visibility before and after approval.
- A hosted PostgREST log surfaced an execute-permission error in the shared public/admin course read policy. Split published-course public reads from authenticated admin reads and applied the fix. The production `/courses` route now returns HTTP 200 with the correct empty-catalogue state.
- Added an optional Cloudflare Stream server adapter for private, resumable tus uploads in 50 MiB chunks, encoding status, and signed playback links issued only after active-session and enrolment checks. The player link expires after one hour. This token is a bearer URL during its lifetime and is not individually bound to the app session.
- Production has no course, chapter, lesson, enrolment, or video rows yet. No provider credentials or approved video asset were available, so the code and database path are ready but real provider upload/playback has not been exercised or enabled.
- Local lint, typecheck, and optimized build pass. The pgTAP suite is added but has not been run because Docker is unavailable. The local web server rendered public and sign-in redirects, but the course catalogue could not reach Supabase because this environment denied the outbound database API socket. Hosted route and signed-in browser tests remain outstanding.

- A repeat production OTP test exposed an error-mapping gap: the database correctly rejected a second active laptop session, while Supabase's RPC details were being collapsed into a generic server error. The session registration layer now preserves this specific device-limit condition so the API returns the existing 409/device-reset path. The security limit is unchanged. The post-fix login retest hit an expired OTP, so live device-reset routing remains unverified. One authorized temporary student profile remains pending and un-onboarded. No exam-question or result test rows have been written.

- The D8 Institute hosted project is `befpqvnocgwhioiknemk` in West EU (Ireland). Nineteen migrations are recorded remotely. Hosted profiles currently contain one active owner and one pending, un-onboarded authorized temporary student account. The owner bootstrap is recorded in `audit_log`.
- Signed-in production browser checks confirmed the owner can open `/admin`, the student directory, leads, announcements, feedback, and settings. Empty required announcement and staff-invitation forms block submission with browser validation. No test records were written to production.
- The owner identity is not treated as a student. `/app` remains student-only and redirects the owner to `/no-permission`; a separate student account is needed to verify student-only journeys.
- Added `/admin/activity`, a protected latest-100 audit viewer with search across its loaded records, and `/admin/reports`, which calculates live totals for currently connected tables. Course, exam, and payment metrics remain explicitly unavailable.
- Added owner-editable academy public profile and private payment settings. Public visitors have column-level access only to public profile fields. The RPC was tested as the owner inside a rolled-back transaction, an unknown identity was rejected, and anonymous privilege checks confirmed no private payment read or settings-update execution.
- Owner-only `/admin/activity`, `/admin/reports`, and `/admin/settings` are deployed and were opened in the signed-in production browser. The audit screen search and live report totals loaded. No production forms or records were changed during this check.
- The public academy profile now loads through a server helper that requests only approved columns and waits for request-time data. The homepage brand and contact page details read owner-saved public settings, while empty contact fields remain hidden. Local lint, typecheck, optimized build, and the unauthenticated 49-route/25-destination smoke audit pass. Production `/` and `/contact` both returned HTTP 200 after deployment `dpl_BZbDL5mRW64Q6rFQnVenYiizLGkA`; the contact page showed no unconfirmed contact placeholders.
- Supabase's current warning list includes leaked-password protection disabled, seven authenticated-executable `SECURITY DEFINER` functions, and two multiple-permissive-policy warnings. The function linter findings need an authorization-body review before changing grants because the app intentionally uses guarded RPCs.

## Question bank implementation — 29 Dec 2026

- Added hosted migrations `20261229090844_exam_question_bank` and `20261229091037_exam_total_integrity`. The private question table has row-level security with three admin-only policies, audit metadata, archive-in-place updates, and a database guard for total marks. The hosted table currently contains zero question rows.
- Local admin screens now support question creation, editing and archival, plus CSV import with browser preview and server-side validation. CSV import supports up to 50 rows and 1 MB. Excel workbooks and student-facing timed attempts remain unfinished.
- Local lint, TypeScript checking and optimized production build pass. The smoke audit passes for 55 routes and 25 internal destinations when pointed at the freshly built app on port 3100. This is route and unauthenticated-access verification, not signed-in admin or student form testing.
- Production deployment `dpl_CWUNvaE2ivBNX8r4ea8cVYt5PjvH` for commit `b10effa` is Ready at `https://d8-institute.vercel.app`. The homepage returned HTTP 200, the admin question-bank route redirected an unauthenticated request to sign-in, and Vercel reported no runtime errors in the first five minutes. No question content was added.
- Signed-in admin question create/edit/archive and CSV import have not been exercised in production. The owner session is not available in this test context, and the authorized student test profile remains pending, so role-specific form interactions and student-only E2E still need a fresh authenticated run.
- `supabase test db` remains blocked because Docker Desktop is unavailable. The question-bank pgTAP test file is present but has not executed.

## Current phase

Phase 3, Phase 4, and Phase 6 — course enrolment and protected video delivery are connected in code and database. Payment checkout, video-provider credentials and content, assessment authoring, and several authenticated journeys remain unfinished.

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

## Public screens implemented

- `/` — responsive Stitch-inspired public home screen with local image assets and static calls to action.
- `/courses` — responsive course catalogue with local search, subject filters, empty state, and static course cards. No database or payment calls are made from this screen.
- `/courses/[slug]` — responsive course detail screen with outcomes, chapter outline, instructor, and sign-in CTA. Detail pages are statically generated from the local catalogue.
- `/results` — public results lookup screen with responsive ID form and guidance. Lookup stays local and explicitly reports that the result service is not connected.
- `/verify` — public certificate verification screen with local code form, certificate guidance, and a service-not-connected state.
- `/about` — public academy overview with learning principles, principal introduction, instructor cards, and course CTA.
- `/teachers` — public instructor screen with subject shortcuts, teacher profiles, and course links.
- `/contact` — public contact screen with local-only question form and clearly marked unconfirmed academy contact details.
- `/faqs` — public FAQ screen with local category filtering and accordion answers, avoiding unconfirmed policy promises.
- `/privacy` — privacy notice draft with visible review status and open data-practice details for owner/legal confirmation.
- `/terms` — terms of use draft with review status and unconfirmed account, course, assessment, and payment rules clearly identified.
- `/refund-policy` — refund policy draft with no invented eligibility, deadline, or refund amount.
- `/app` — student dashboard UI preview with sample-only progress, disabled not-yet-built portal modules, and active-student guard when Supabase is configured.
- `/app/courses` — student course area showing available static outlines while clearly stating enrolment and saved progress are not connected.
- `/app/courses/[slug]` — student course path with chapter outline, course details, and explicit unavailable progress/lesson states.
- `/app/announcements` — student announcement screen with example notice cards and clear feed-not-connected status.
- `/app/learn/sample-lecture` — sample lesson player layout with chapter context and no real playback/progress.
- `/app/exams` — student exam center with upcoming/completed empty states until assessment data is connected.
- `/app/exams/sample-exam` — practice exam details and rules page that links to the local practice preview.
- `/app/exams/sample-exam/attempt` — timed local practice attempt with question navigation and a non-persistent sample score.
- `/app/exams/sample-exam/result` — local practice score summary with retry/course navigation; no score persistence.
- `/app/certificates` — student certificate collection empty state with public verification link; certificate data is not connected.

## Verification and limits

- `supabase config validate`: pass.
- `npm run lint`: pass.
- `npm run typecheck`: pass.
- `npm run build`: pass.
- `npm run audit:ui`: pass for 12 routes and 9 internal destinations against the production build.
- `npm run test:db`: not run. `supabase start` could not connect to Docker Desktop's Linux engine because it is not running.
- A D8 Institute hosted Supabase project has been created in West EU (Ireland); its `main` branch is labelled Production. The unrelated `kpBook` project remains untouched. The local URL and publishable key are now configured in the ignored `.env.local` file.
- Identity and device/session migrations were applied to the hosted project. Their pgTAP suite still needs a runnable database test environment. Google provider credentials and hosted OTP templates still need configuration.
- Database SQL and pgTAP assertions cover device registration privileges, but database execution and runtime auth behavior remain unverified until Docker and a D8 Institute Supabase configuration are available.

## Remaining Phase 2 work

1. Set up an isolated local Supabase test database when Docker is available, run pgTAP, and seed/test demo accounts.
2. Exercise email OTP and Google sign-in against configured hosted/provider settings, then run the expanded database suite.
3. Re-run the interaction inventory with runtime-auth verification status after those services are connected.

## Next phase

Continue the student portal route map with course, exam, payment, certificate, profile, and support screens, then proceed to staff screens. Keep owner-confirmed values separate from design-only sample content; connect real data after the UI pass.

- /app/payments - student payment history preview with an honest no-records state, no real fees or transaction entries, and links to confirmed policy/support pages.

- /app/profile - student profile overview with unavailable account details, clear no-save preview notice, and links to sign-in/device help and academy support.

- /app/feedback - interactive local feedback draft with topic, rating, message counter, and preview-only confirmation; nothing is sent or saved.

- /app/assistant - learning-assistant chat preview with suggested prompts and a local unsent draft; no AI reply or external request is made.

- /checkout/[course] - responsive enrolment review preview driven by the local course catalogue; fee is unconfirmed and payment continuation is disabled.

- /payments/[id] - payment receipt detail preview with a no-record state, guarded student access when Supabase is configured, and no fabricated transaction or receipt values.

- /teacher - teacher workspace preview with honest unavailable states for course, learner, and review data; teacher role/status guard applies when Supabase is configured.

- /admin - administration overview preview with clear unconnected-record states, inert future management areas, and active admin/owner role guard when Supabase is configured.

- /teacher/courses, /teacher/exams, /teacher/students, /teacher/feedback - teacher-only screens with explicit unconnected-data states and working cross-navigation.
- /teacher/lectures/new, /teacher/exams/new - local lecture/exam draft previews; drafts are not uploaded, saved, or published.
- /admin/courses - searchable static catalogue management preview with editing disabled and clear distinction from live admin records.

- /admin/courses/[id] - read-only course builder preview with learning outcomes, chapters, and clear unconnected teacher/enrolment status; course rows link to this screen.

- /admin/students, /admin/students/[id], /admin/payments, /admin/receipts, /admin/exams - five admin previews with role guards, no-record states, and links between related screens.

- /admin/exams/[id], /admin/exams/[id]/import, /admin/exams/[id]/results - admin exam details, local question-file selection preview, and empty result review screens.
- /admin/assistant - knowledge-source and student-chat review preview with no connected conversations.
- /admin/website - public page review and disabled message/popup publishing controls.

- /admin/reports - report overview preview with unavailable metrics, no exports, and links to report sources.
- /admin/settings - academy/team configuration review with disabled changes and owner-confirmation notes.
- /verify/[code] - certificate result detail screen that clearly marks verification unavailable.
- /teachers/[slug] - public instructor profile with related course paths from the local catalogue.
- 
ot-found.tsx - responsive global 404 page with home, course, and support links.

Implemented five popup design previews: welcome, exam notice, payment information, sample giveaway announcement, and academy update. Each has a local route under /preview/popups/[type], previous/next navigation, and an explicit unsent preview notice; /admin/website links to all five.

Implemented five payment-flow screens under /preview/payments/[step]: payment method selection, proof upload, under-review/update-requested states, sample receipt, and admin cash receipt entry. They are linked from student payment overview or admin receipts and do not collect or save payments.

Implemented five learning previews under /preview/learning/[screen]: full-page assistant chat, floating assistant window, unavailable answer, cinema lesson player, and lesson access-unavailable state. Assistant and lesson actions remain disabled until their services and course access are connected.

Implemented the final five Stitch preview screens: student dashboard, admin overview, and lesson player night modes; the exam tab-switch warning; and interactive success/info/warning/error toast states. All are local design previews, with automatic exam submission and live data disabled.

## Current work resumed — public enquiry flow

- Added a hosted `public.leads` table with RLS, admin/owner-only inbox access, private notes, status tracking, and a server-side submit function with email validation and a per-email hourly limit.
- Applied migration `20261227095552_public_leads_and_admin_inbox` to the D8 Institute hosted Supabase project. A transaction-scoped test called the submission function as `anon` and rolled the test row back.
- Replaced the contact page's local preview form with a validated Next.js Server Action and built the admin lead inbox at `/admin/leads`.
- Admin save behavior was checked in the live owner session. Full browser journeys that submit business records remain untested to avoid creating production test content.
- Applied `20261227102418_connected_announcements_feedback` remotely. Added RLS-protected announcements, per-student read status, and private feedback/moderation tables.
- Connected student announcement search/category/read filters, mark-read and mark-all actions, admin announcement drafts/publishing/status updates, student feedback submission/editing, and admin review/response screens.
- Verified RLS is enabled and policies exist on all three new tables. Anonymous roles have no access to these tables. The owner session is now available for protected admin checks; a separate student identity is still needed for student-only journeys.
- Hardened the announcements and feedback policies to require an active, unmoved app session. Public contact intake now calls its rate-limited RPC only from server code using the server-side Supabase secret key. Supabase security advisors no longer report that lead RPC as anonymously executable.
- Connected student profile fields, registered-device display, profile editing, and sign-out. Avatar upload still waits on the private storage bucket and owner-approved media rules.
- Connected the admin student directory to protected profile records with search/status filters, live dashboard counts, account detail, registered devices, and device-reset request history.
- Added admin student-status review using the existing database-authorized `review_student_account` RPC, including required reason and audit-log recording.
- Pushed commit `cd848bb` to `master`; Vercel production deployment `dpl_DVMeiwrxUKv71oq5C7FySwzqx4PP` is Ready. Production contact page responds successfully. Protected routes return the sign-in redirect for unauthenticated requests as expected.
- Connected and deployed the student admin directory, account status review, and approve/reject controls for open device-reset requests. Device-reset reviews use the existing audited RPC that revokes matching active device sessions on approval.
- Connected and deployed owner-only staff invitations on `/admin/settings`, including role, expiry validation, invite history, and a notice that email delivery needs separate Supabase configuration. The invite grant uses the existing owner-checked database RPC.
- Latest deployment `dpl_2Q467HB9QHYHSfTwg4xZb2PjPPHW` is Ready. Production GET checks for contact, admin, student, and device-reset routes returned successfully. Protected pages issued sign-in redirects without an active session.
- The owner account has been provisioned and activated. The production browser verified access to the admin workspace and its connected sections. Student account E2E remains pending until a separate student can sign in.
- Public contact settings still need confirmed email, phone, WhatsApp, campus address, and desk hours before those fields can appear on the website. None were invented or entered.
- Next work is to keep connecting non-course, non-video modules while requiring owner-confirmed payment details and provider credentials before enabling money movement, signed playback, or AI.

## Manual receipt workflow — 29 Dec 2026

- Added the hosted `public.payment_receipts` table for payments an admin has already received and verified. Amount and three-letter currency are entered per record, so no course price or currency default is invented.
- Applied migration `20261229080848_manual_payment_receipts` to D8 Institute. RLS is enabled with three policies for active students reading their own receipts and authenticated admin/owner read and insert. Anonymous read is denied. Browser clients cannot update or delete receipts or supply the receipt number or recording actor.
- Receipt insertion creates an append-only audit entry. Database-generated receipt numbers, amount/method/date checks, and a check preventing future dates are enabled.
- Connected admin `/admin/payments` and `/admin/receipts`, the payment count on `/admin`, and verified receipt history in the student dashboard, admin student detail, and printable `/payments/[id]` receipt.
- No payment provider, checkout, transfer, or production receipt was activated or recorded. Database verification confirmed RLS, three policies, zero anonymous read, no authenticated update/delete, and zero live receipts.
- Local lint, typecheck, optimized build, and the 49-route UI smoke audit passed after the final dashboard and student-detail refinements. Hosted pgTAP execution is still unavailable because the local Supabase CLI session is not authenticated and Docker is not running.
- Student-owned receipt visibility and the new live form were not browser-tested with a real student account. The authorized temporary test user has already been removed, and no test receipt was written to production.

## Assessment records — 29 Dec 2026

- Added admin-authored exam notices with a confirmed schedule, student-facing instructions, maximum marks, and draft/scheduled/completed/archived status.
- Added admin-only manual score entry and editing. Results can be published to the selected student only after the exam is marked completed. Database RLS enforces the same rule, constrains scores to the exam maximum, and students can read only their own published result.
- Connected student scheduled/completed exam lists, exam detail and instruction views, published result detail, and admin exam/results screens. Active student accounts can see all scheduled exam notices because course-specific eligibility is not connected yet.
- Applied hosted migrations `20261229082104_assessment_records` and `20261229084344_result_publish_after_exam_completion` to D8 Institute. Both new tables have RLS enabled, and they contain no exam or result rows.
- Local lint, TypeScript, optimized production build, and the 49-route UI smoke audit passed after these changes. The 20-assertion pgTAP suite is present but was not run because the local database test container is unavailable.
- No production exams or scores were created. Admin/student interactive journeys still need testing with the owner session and a separate active student account. Timed question attempts, answer storage, auto-scoring, course enrolment eligibility, and official question content remain unconnected.
- Added request-time rendering to onboarding, waiting, and paused account-state pages after the production error monitor showed a Supabase auth `Date.now()` prerender warning on onboarding. The change passed local lint, typecheck, production build, and UI route audit. Production deployment `dpl_EWQd1Ct3FZRb8SY3CRPr4g42UQFd` is Ready, unauthenticated protected-route checks reached the `/sign-in` redirect, and Vercel reported no runtime errors in the five minutes after release.

## Timed exam attempts — 29 Dec 2026

- Added exam windows, attempts allowed, cooldown, pass mark, shuffle settings, tab-leave limit, student assignments, per-question extra time, attempt rows, locked answers, and an append-only attempt event log.
- Applied hosted migrations `20261229102528_secure_exam_attempt_engine`, `20261229102737_harden_exam_rpc_wrappers`, `20261229103429_limit_exam_reads_to_assigned_students`, and `20261229103523_fix_assigned_exam_rls_qualification` to the D8 Institute project. The final two local migration filenames were aligned to these hosted versions after checking that Supabase's stored SQL matches the local files. Supabase confirms RLS on all four attempt tables, three assignment policies, and student table grants exclude question order, option order, timer deadlines, answer inserts, and direct attempt finalization.
- Public exam RPC wrappers run as invokers. They call session-bound private functions, and students can read only their own attempt summaries. The current question and choices are delivered by RPC without the answer key or future questions.
- Added an automatic one-minute `pg_cron` job for expired abandoned attempts. Four hosted executions completed successfully in under a second each.
- Admin exam forms now set the Pakistan-time window, pass mark, attempt count, cooldown, shuffle and tab rules. The admin can assign active onboarded students and extra time per question. A database trigger requires at least one active question before scheduling and prevents question/settings changes after attempts begin.
- Student exams now show only assigned assessments. The database exam-read policy checks assignments against the outer exam id. The timed attempt screen can start or resume, records locked answers, displays the server deadline, records tab leaves, automatically advances expired questions, and links to a server-scored result.
- Admin exam results now include a server-scored timed-attempt table alongside manual results. It shows student, attempt status, submission time, score, and pass state without exposing answer selections or keys.
- The admin overview now queries live exam and attempt counts, updates the assessment workspace status, and shows the signed-in owner/admin name.
- The hosted exam table still has zero rows. No real question content or production test exam was created.
- Local `npm run typecheck`, `npm run lint`, and `npm run build` passed. `npm run audit:ui` passed for 55 implemented routes and 25 internal destinations, including unauthenticated protected-route checks.
- After the admin timed-attempt results panel was added, typecheck, lint, optimized production build, and the 55-route/25-destination UI smoke audit passed again.
- After the overview update, typecheck, lint, optimized production build, and route smoke audit were rerun before release.

## Student dashboard live records — 29 Dec 2026

- Replaced the sample course and fake progress on `/app` with account-scoped Supabase data for assigned scheduled exams, recent announcements and unread count, and verified payment receipts with currency totals.
- When a student has no course enrollment, the overview now explains that progress appears after enrollment and links to the real course area. No sample learner progress is presented as live.
- Typecheck, lint, optimized production build, and the 55-route/25-destination UI smoke audit passed. Production deployment and signed-in account-data rendering still need verification with the pending student profile.
- The 25-assertion pgTAP file is present but was not executed. Docker is unavailable locally and pgTAP is not installed on the hosted project. Direct hosted catalog checks confirmed RLS, column grants, wrapper security mode, and the cron job. Full admin/student authenticated interactions remain untested.
- A temporary student profile remains pending and not onboarded. The student E2E test still needs the authorized OTP sign-in and onboarding to complete. Commit `179f5a8` (`179f5a8732aaeb0d817c69ea1ed1c810e968db7b`) is pushed to `master`, and Vercel production deployment `dpl_7rZnexZAcz1TfeqFdZRiBtjbNXDE` is Ready at `https://d8-institute.vercel.app`. The homepage returned HTTP 200. Unauthenticated `/app`, `/app/exams`, and `/admin` responses contain the expected redirect to `/sign-in`. Vercel reported no runtime errors in the latest 30-minute window. These checks do not verify signed-in interactions.

