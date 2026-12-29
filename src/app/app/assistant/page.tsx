import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { requireActiveStudent } from "@/lib/auth/guards";
import { AssistantPanel } from "./assistant-panel";

export const instant = false;

export default async function StudentAssistantPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;

  return <main className="student-dashboard">
    <aside className="student-sidebar">
      <Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link>
      <p className="student-nav-label">LEARNING SPACE</p>
      <nav aria-label="Student navigation">
        <Link href="/app"><PortalIcon name="overview"/>Overview</Link>
        <Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link>
        <Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link>
        <Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link>
        <Link href="/app/certificates"><PortalIcon name="certificates"/>Certificates</Link>
        <Link href="/app/payments"><PortalIcon name="payments"/>Payments</Link>
        <Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link>
        <Link href="/app/feedback"><PortalIcon name="feedback"/>Feedback</Link>
        <Link href="/app/assistant" className="student-nav-active"><PortalIcon name="assistant"/>Learning assistant</Link>
      </nav>
      <StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} />
    </aside>
    <section className="student-main">
      <header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Learning assistant</div><Link className="student-public-link" href="/app/courses">Browse course paths <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content assistant-content">
        <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - the learning assistant service is not connected. Drafts stay on this page and receive no generated answer.</p></div>
        <section className="assistant-heading"><div><p className="home-eyebrow">A STUDY COMPANION</p><h1>Learning assistant</h1><p>Get help thinking through a topic, planning your study time, or preparing for an assessment.</p></div><span className="assistant-heading-art" aria-hidden="true"><PortalIcon name="assistant"/></span></section>
        <div className="assistant-layout"><AssistantPanel/><aside className="assistant-guide-card"><span className="assistant-guide-mark"><PortalIcon name="courses"/></span><p className="home-eyebrow">LEARNING SUPPORT</p><h2>Use it to move forward.</h2><div className="assistant-guide-item"><span>01</span><div><strong>Ask a focused question</strong><p>Share the lesson or idea you are working through.</p></div></div><div className="assistant-guide-item"><span>02</span><div><strong>Try the next small step</strong><p>Use guidance to shape your own practice and study plan.</p></div></div><div className="assistant-guide-item"><span>03</span><div><strong>Check course materials</strong><p>Use your course outline and instructor notes as the source of truth.</p></div></div><Link className="assistant-course-link" href="/app/courses">Open my course paths <span aria-hidden="true">&gt;</span></Link></aside></div>
        <div className="assistant-boundary-note"><span aria-hidden="true">i</span><p>This preview does not send your message anywhere. For account or enrolment questions, use <Link href="/contact">academy support</Link>.</p></div>
        <footer className="student-footer"><span>Assistant replies are unavailable until the service is connected.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/assistant"><PortalIcon name="assistant"/>Assistant</Link></nav>
  </main>;
}
