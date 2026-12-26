# Phase 0 risks and dependencies

- **Provider decisions and keys:** payment, video, email, AI, and Supabase access are absent. Adapters and test-mode behavior must be implemented before integration. Production actions stay disabled until real services and keys are configured.
- **Payment readiness:** merchant onboarding, signed webhook verification, refund policy, and bank/mobile wallet details require owner input and provider validation.
- **Course content and media rights:** the design's images, teachers, reviews, results, and numbers are examples. Production needs owned/approved image assets and consented real content.
- **Exam integrity:** server timing, one-device attempts, answer secrecy, tab-leave reporting, retry safety, and simultaneous starts require database transactions and adversarial tests.
- **Access control:** role scoping must be enforced in RLS and server actions, not just route visibility; teachers are restricted to assigned records.
- **Personal data:** restrict public certificate fields, keep uploads private, short-lived file links, and avoid personal data in URLs/logs.
- **Legal and operational facts:** campus address, support contacts, payment details, privacy/terms/refund language, and production statistics need owner verification. Legal copy remains draft until reviewed.
- **Export fidelity:** the source uses CDN dependencies, embedded/temp images, and many nonfunctional links; none should be carried into production. Rebuild assets locally with alt text and trace all 1,040 source controls through the interaction inventory.
- **Scope:** the master prompt describes a large production platform. Phase 1 currently establishes the visual foundation; it does not mean accounts, payments, exams, storage, email, AI, or deployment work.
