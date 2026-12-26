# Data model plan

Use Postgres with UUID primary keys, UTC timestamps, foreign keys, check constraints, indexes, and an `updated_at` trigger. Soft-delete or append history where auditability matters. Enable RLS on every exposed table and deny access by default. The complete initial entity list is from section 10 of the master prompt.

| Domain | Initial entities |
|---|---|
| Identity and access | `profiles`, `staff_invites`, `devices`, `sessions`, `device_reset_requests`, `notifications`, `settings`, `audit_log` |
| Learning catalogue | `courses`, `course_teachers`, `batches`, `chapters`, `lectures`, `lecture_files`, `lecture_notes`, `student_notes`, `lecture_progress`, `enrolments` |
| Billing | `fee_plans`, `instalments`, `coupons`, `payments`, `payment_files`, `cash_slips`, `receipts`, `gateway_events` |
| Assessment | `questions`, `exams`, immutable `exam_versions`, `exam_questions`, `exam_attempts`, `attempt_answers`, `attempt_events` |
| Outcomes and feedback | `certificates`, `feedback`, `leads` |
| Communications and AI | `announcements`, `announcement_reads`, `popups`, `popup_events`, `giveaway_entries`, `email_log`, `knowledge_sources`, `knowledge_chunks`, `chat_threads`, `chat_messages`, `unanswered_questions` |
| Website content | `site_sections`, `site_versions` |

Store money in whole PKR rupees; create public identifiers from database sequences. Record every approval, rejection, suspension, reset, price change, publish/delete, role change, and certificate action in `audit_log`. Define policies by role and ownership. Use database functions/transactions for payment approval, exam start/finalization, enrolment activation, certificate issuance, and duplicate-safe webhook processing.

The first migration now defines `profiles`, `staff_invites`, `devices`, `sessions`, `device_reset_requests`, and `audit_log`, all with RLS enabled. Application roles are stored in the database and never accepted from user metadata. A private role lookup helper prevents profile-policy recursion; bounded, authenticated RPCs handle onboarding, staff invites, and student status review. Students can read their own profile and update only contact fields. Server/service operations own role, status, invite, device, session, and audit writes.

The demo seeder is restricted to localhost and refuses production. Demo records set `is_demo=true`; any future public queries must filter those rows out. The current migration and RLS tests have not been applied to a running Postgres instance because the Docker engine is unavailable.
