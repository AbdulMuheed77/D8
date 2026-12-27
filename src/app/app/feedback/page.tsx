import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";
import { FeedbackForm } from "./feedback-form";

export const instant = false;

export default async function StudentFeedbackPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveStudent();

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
        <Link href="/app/feedback" className="student-nav-active"><PortalIcon name="feedback"/>Feedback</Link>
      </nav>
      <div className="sidebar-profile"><span className="student-avatar">S</span><span><strong>Student preview</strong><small>Demo dashboard</small></span></div>
    </aside>
    <section className="student-main">
      <header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Feedback</div><Link className="student-public-link" href="/contact">Contact support <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content feedback-content">
        <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - feedback can be drafted and previewed, but is not sent or saved until the feedback service is connected.</p></div>
        <section className="feedback-heading"><div><p className="home-eyebrow">HELP US IMPROVE</p><h1>Share feedback</h1><p>Your suggestions can help shape a better learning experience.</p></div><span className="feedback-heading-icon"><PortalIcon name="feedback"/></span></section>
        <div className="feedback-layout"><section className="feedback-form-card"><div className="feedback-card-heading"><div><p className="home-eyebrow">YOUR VOICE MATTERS</p><h2>Tell us what you think.</h2></div><span className="feedback-time-tag">About 2 minutes</span></div><FeedbackForm/></section><aside className="feedback-side-card"><span className="feedback-side-icon"><PortalIcon name="announcements"/></span><p className="home-eyebrow">BEFORE YOU SEND</p><h2>What makes helpful feedback?</h2><ul><li>Share what you were trying to do.</li><li>Tell us what worked or felt confusing.</li><li>Suggest one change that could help.</li></ul><div className="feedback-confidential-note"><strong>Need help with your account?</strong><p>For private account or payment questions, contact support directly.</p><Link href="/contact">Contact the academy <span aria-hidden="true">&gt;</span></Link></div></aside></div>
        <footer className="student-footer"><span>Feedback preview stays on this page and is not submitted.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/feedback"><PortalIcon name="feedback"/>Feedback</Link></nav>
  </main>;
}
