# Route map

Desktop, mobile, and night design exports map to a responsive themed route; they are not independent pages. This map follows the supplied section 7.

| Route group | Routes |
|---|---|
| Public | `/`, `/courses`, `/courses/[slug]`, `/results`, `/verify`, `/verify/[code]`, `/about`, `/teachers`, `/teachers/[slug]`, `/contact`, `/faqs`, `/privacy`, `/terms`, `/refund-policy` |
| Student access | `/sign-in`, `/sign-in/code`, `/staff/sign-in`, `/staff/sign-in/code`, `/onboarding`, `/waiting`, `/device-reset`, `/session-moved`, `/paused`, `/no-permission` |
| Student portal | `/app`, `/app/announcements`, `/app/courses`, `/app/courses/[slug]`, `/app/learn/[lectureId]`, `/app/exams`, `/app/exams/[id]`, `/app/exams/[id]/attempt`, `/app/exams/[id]/result`, `/app/certificates`, `/app/payments`, `/app/feedback`, `/app/profile`, `/app/assistant` |
| Checkout and payments | `/checkout/[course]`, `/payments/[id]` |
| Staff and admin | `/teacher`, `/teacher/courses`, `/teacher/exams`, `/teacher/students`, `/teacher/feedback`, `/teacher/lectures/new`, `/teacher/exams/new`, `/admin`, `/admin/courses`, `/admin/courses/[id]`, `/admin/students`, `/admin/students/[id]`, `/admin/leads`, `/admin/announcements`, `/admin/feedback`, `/admin/payments`, `/admin/receipts`, `/admin/exams`, `/admin/exams/[id]`, `/admin/exams/[id]/import`, `/admin/exams/[id]/results`, `/admin/assistant`, `/admin/website`, `/admin/reports`, `/admin/settings` |
| Popup design previews | `/preview/popups/welcome`, `/preview/popups/exam-live`, `/preview/popups/payment-reminder`, `/preview/popups/giveaway-winner`, `/preview/popups/academy-announcement` |
| Shared overlays | Popup engine, global toast stack, role-limited global search, confirmation dialogs |
| Development preview | `/dev/ui` (Phase 1 only) |

Implemented UI screens: public routes `/`, `/courses` (local search and subject filters; static course content), `/courses/[slug]` (statically generated course detail pages), `/results`, `/verify`, `/about`, `/teachers`, `/contact`, `/faqs`, `/privacy`, `/terms`, `/refund-policy`; student UI preview `/app` (active-student guard is enforced when Supabase is configured).

The public `/contact` form now submits validated enquiries to Supabase. `/admin/leads` is an admin/owner-only inbox for status changes and private follow-up notes. Hosted database behavior is verified. Full signed-in admin browser testing remains pending until an academy owner account is provisioned.

Student `/app/announcements` reads the published feed, filters/searches it, and saves read status. Admin `/admin/announcements` creates drafts or publishes updates and changes their status. Student `/app/feedback` submits and edits pending feedback. Admin `/admin/feedback` reviews it and records a response. These database-backed flows build successfully, with signed-in role journeys pending owner account setup.

Student `/app/profile` reads the signed-in profile and registered devices, saves allowed contact fields, supports device-reset requests, and signs the current user out. Profile photo upload is waiting for private Storage configuration.

Implemented in Phase 2 so far: `/sign-in`, `/sign-in/code`, `/staff/sign-in`, `/staff/sign-in/code`, `/onboarding`, `/waiting`, `/device-reset`, `/session-moved`, `/paused`, `/no-permission`, `/auth/callback`, `/api/session/register`, plus Next.js `proxy.ts` access gates. Most portal routes remain to be built.

Common missing/error routes still to design and implement: branded `404`, server error, offline, and maintenance. Next.js currently provides its default not-found response; `/no-permission` is implemented. The auth callback, session registration API, and onboarding server action are implemented; feature-specific handlers for later phases remain outstanding.

Implemented student portal previews: /app/announcements, /app/courses, /app/courses/[slug], /app/learn/sample-lecture, /app/exams and local practice flow, /app/certificates, and /app/payments.

Implemented five popup design previews under `/preview/popups/[type]`; each is reachable from `/admin/website` and is explicitly marked as unsent sample content.

Implemented student portal previews now also include /app/profile.

Implemented student portal previews now also include /app/feedback.

Implemented student portal previews now also include /app/assistant.

Implemented checkout preview: /checkout/[course] (local course summary; payment remains unavailable).

Implemented payment detail preview: /payments/[id] (receipt details remain unavailable until records are connected).

Implemented staff preview: /teacher (active teacher access required when Supabase is configured).

Implemented staff preview now also includes /admin (admin or owner role required when Supabase is configured).

Teacher workspace coverage now includes overview, courses, exams, students, feedback, upload lecture, and create exam screens. /admin/courses is also implemented with a static, read-only preview.

Implemented admin course detail/builder preview: /admin/courses/[id] (static course content is read-only).

Five more admin screens are implemented: /admin/students, /admin/students/[id], /admin/payments, /admin/receipts, and /admin/exams.

Implemented five more admin screens: exam details, question import, exam results, assistant management, and website content.


Implemented five more screens: /admin/reports, /admin/settings, /verify/[code], /teachers/[slug], and the global not-found page.

Connected live operational routes: `/contact`, `/admin/leads`, `/app/announcements`, `/admin/announcements`, `/app/feedback`, `/admin/feedback`, `/app/profile`, `/admin/students`, `/admin/students/[id]`, and owner-only staff invitations in `/admin/settings`. Finance, assessment, course content, and lesson playback remain previews until their data and owner-approved settings are defined.

| Payment journey previews | /preview/payments/transfer, /preview/payments/upload, /preview/payments/review, /preview/payments/receipt, /preview/payments/cash-receipt |

| Learning and player previews | /preview/learning/assistant-chat, /preview/learning/assistant-floating, /preview/learning/assistant-no-answer, /preview/learning/lesson-cinema, /preview/learning/lesson-hidden |

| Night mode previews | /preview/night/student-dashboard, /preview/night/admin-overview, /preview/night/lesson-player |
| Exam and notification previews | /preview/exams/tab-switch-warning, /preview/notifications/toast-states |
