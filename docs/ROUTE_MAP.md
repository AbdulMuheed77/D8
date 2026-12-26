# Route map

Desktop, mobile, and night design exports map to a responsive themed route; they are not independent pages. This map follows the supplied section 7.

| Route group | Routes |
|---|---|
| Public | `/`, `/courses`, `/courses/[slug]`, `/results`, `/verify`, `/verify/[code]`, `/about`, `/teachers`, `/teachers/[slug]`, `/contact`, `/faqs`, `/privacy`, `/terms`, `/refund-policy` |
| Student access | `/sign-in`, `/sign-in/code`, `/staff/sign-in`, `/staff/sign-in/code`, `/onboarding`, `/waiting`, `/device-reset`, `/session-moved`, `/paused`, `/no-permission` |
| Student portal | `/app`, `/app/announcements`, `/app/courses`, `/app/courses/[slug]`, `/app/learn/[lectureId]`, `/app/exams`, `/app/exams/[id]`, `/app/exams/[id]/attempt`, `/app/exams/[id]/result`, `/app/certificates`, `/app/payments`, `/app/feedback`, `/app/profile`, `/app/assistant` |
| Checkout and payments | `/checkout/[course]`, `/payments/[id]` |
| Staff and admin | `/teacher`, `/admin`, `/admin/courses`, `/admin/courses/[id]`, `/admin/students`, `/admin/students/[id]`, `/admin/payments`, `/admin/receipts`, `/admin/exams`, `/admin/exams/[id]`, `/admin/exams/[id]/import`, `/admin/exams/[id]/results`, `/admin/assistant`, `/admin/website`, `/admin/reports`, `/admin/settings` |
| Shared overlays | Popup engine, global toast stack, role-limited global search, confirmation dialogs |
| Development preview | `/dev/ui` (Phase 1 only) |

Implemented in Phase 2 so far: `/sign-in`, `/sign-in/code`, `/staff/sign-in`, `/staff/sign-in/code`, `/onboarding`, `/waiting`, `/device-reset`, `/session-moved`, `/paused`, `/no-permission`, `/auth/callback`, `/api/session/register`, plus Next.js `proxy.ts` access gates. Most portal routes remain to be built.

Common missing/error routes to add: `404`, server error, offline, maintenance, and no-permission. Route handlers and server actions are not implemented yet.
