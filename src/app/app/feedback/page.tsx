
import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";
import { WorkspaceMotionContent } from "@/components/motion/primitives";
import { FeedbackForm, type FeedbackEntry } from "./feedback-form";

export const instant = false;
export const metadata = { title: "Feedback | D8 Institute", description: "Send and review feedback for D8 Institute." };

export default async function StudentFeedbackPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;
  const { data, error } = context ? await context.supabase.from("feedback")
    .select("id, topic, rating, message, consent_to_publish, status, admin_response, created_at")
    .eq("user_id", context.user.id).order("created_at", { ascending: false }).limit(20) : { data: [], error: null };
  const entries = (data ?? []) as FeedbackEntry[];

  return <main className="student-dashboard">
    <aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview" />Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements" />Announcements</Link><Link href="/app/courses"><PortalIcon name="courses" />My courses</Link><Link href="/app/exams"><PortalIcon name="exams" />Exams</Link><Link href="/app/certificates"><PortalIcon name="certificates" />Certificates</Link><Link href="/app/payments"><PortalIcon name="payments" />Payments</Link><Link href="/app/profile"><PortalIcon name="profile" />Profile</Link><Link href="/app/feedback" className="student-nav-active"><PortalIcon name="feedback" />Feedback</Link></nav><div className="sidebar-profile"><span className="student-avatar">S</span><span><strong>{context?.profile.full_name || "Student"}</strong><small>{context ? "Student account" : "Supabase setup needed"}</small></span></div></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Feedback</div><Link className="student-public-link" href="/contact">Contact support <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content feedback-content"><WorkspaceMotionContent><section className="feedback-heading"><div><p className="home-eyebrow">HELP US IMPROVE</p><h1>Share feedback</h1><p>Your suggestions can help shape a better learning experience.</p></div><span className="feedback-heading-icon"><PortalIcon name="feedback" /></span></section>
        {!configured ? <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Supabase connection needed</strong> - add the project URL and publishable key before using student feedback.</p></div> : error ? <div className="student-preview-banner" role="alert"><span aria-hidden="true">!</span><p>Your feedback history could not load. Refresh to retry.</p></div> : <>
          <div className="feedback-layout"><section className="feedback-form-card"><div className="feedback-card-heading"><div><p className="home-eyebrow">YOUR VOICE MATTERS</p><h2>Tell us what you think.</h2></div><span className="feedback-time-tag">About 2 minutes</span></div><FeedbackForm /></section><aside className="feedback-side-card"><span className="feedback-side-icon"><PortalIcon name="announcements" /></span><p className="home-eyebrow">BEFORE YOU SEND</p><h2>What makes helpful feedback?</h2><ul><li>Share what you were trying to do.</li><li>Tell us what worked or felt confusing.</li><li>Suggest one change that could help.</li></ul><div className="feedback-confidential-note"><strong>Need help with your account?</strong><p>For private account or payment questions, contact support directly.</p><Link href="/contact">Contact the academy <span aria-hidden="true">&gt;</span></Link></div></aside></div>
          <section className="feedback-history"><div className="announcement-list-heading"><h2>Your feedback</h2><span>{entries.length} saved</span></div>{entries.length === 0 ? <p className="feedback-empty">Feedback you submit will appear here with its review status.</p> : <div className="feedback-history-list">{entries.map((entry) => <article className="feedback-history-card" key={entry.id}><header><div><span className={`feedback-status ${entry.status}`}>{entry.status}</span><span className="feedback-history-topic">{entry.topic.replaceAll("_", " ")} · {entry.rating}/5</span></div><time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleDateString("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" })}</time></header>{entry.status === "pending" ? <FeedbackForm entry={entry} /> : <><p>{entry.message}</p>{entry.admin_response && <div className="feedback-admin-response"><strong>Academy response</strong><p>{entry.admin_response}</p></div>}</>}</article>)}</div>}</section>
        </>}
        <footer className="student-footer"><span>Only you and academy admins can see your feedback.</span><Link href="/app">Back to overview</Link></footer>
      </WorkspaceMotionContent></div>
    </section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview" />Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements" />Updates</Link><Link href="/app/courses"><PortalIcon name="courses" />Courses</Link><Link href="/app/exams"><PortalIcon name="exams" />Exams</Link><Link href="/app/feedback"><PortalIcon name="feedback" />Feedback</Link></nav>
  </main>;
}
