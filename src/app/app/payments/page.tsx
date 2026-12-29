import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { requireActiveStudent } from "@/lib/auth/guards";

export const instant = false;

export default async function StudentPaymentsPage() {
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
        <Link href="/app/payments" className="student-nav-active"><PortalIcon name="payments"/>Payments</Link>
        <Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link>
      </nav>
      <StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} />
    </aside>
    <section className="student-main">
      <header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Payments</div><Link className="student-public-link" href="/refund-policy">Refund policy <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content payments-content">
        <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - payment records, fees, and payment methods are not connected. No payment is collected here.</p></div>
        <section className="payments-heading"><div><p className="home-eyebrow">ACCOUNT &amp; ENROLMENT</p><h1>Payments</h1><p>Review course charges and receipts in one place.</p></div><span className="payments-heading-icon"><PortalIcon name="payments"/></span></section>
        <section className="payments-status-card"><div className="payments-status-top"><span className="payments-status-mark"><PortalIcon name="payments"/></span><span className="payments-status-pill">Records not connected</span></div><p className="home-eyebrow">YOUR PAYMENT HISTORY</p><h2>Your transactions will appear here.</h2><p>Once the academy connects enrolment and payment records, you can review confirmed charges, payment status, and receipts from this page.</p><div className="payments-empty-stats"><div><span>Course charges</span><strong>Unavailable</strong></div><div><span>Payments received</span><strong>Unavailable</strong></div><div><span>Receipts</span><strong>Unavailable</strong></div></div><Link className="payments-record-preview-link" href="/payments/preview">Open payment details preview <span aria-hidden="true">&gt;</span></Link></section>
        <section className="payments-help-grid"><article><span className="payments-help-icon"><PortalIcon name="courses"/></span><div><strong>Course fees</strong><p>Confirmed course prices will be shown with enrolment details before any payment step is enabled.</p><Link href="/courses">Browse courses <span aria-hidden="true">&gt;</span></Link></div></article><article><span className="payments-help-icon"><PortalIcon name="announcements"/></span><div><strong>Need help with a payment?</strong><p>Contact the academy if you need help understanding a future transaction or receipt.</p><Link href="/contact">Contact support <span aria-hidden="true">&gt;</span></Link></div></article></section>
        <section className="payment-flow-shortcuts"><div><p className="home-eyebrow">PAYMENT JOURNEY PREVIEWS</p><h2>Explore the next steps.</h2></div><div><Link href="/preview/payments/transfer">Payment methods</Link><Link href="/preview/payments/upload">Upload proof</Link><Link href="/preview/payments/review">Review status</Link><Link href="/preview/payments/receipt">Receipt design</Link></div></section>`r`n        <div className="payments-policy-note"><span aria-hidden="true">i</span><p>Fees, accepted payment methods, and refund conditions have not been confirmed. Review the <Link href="/terms">terms</Link> and <Link href="/refund-policy">refund policy</Link> before any payment service is enabled.</p></div>
        <footer className="student-footer"><span>Payment history is unavailable until enrolment and payment data are connected.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/payments"><PortalIcon name="payments"/>Payments</Link></nav>
  </main>;
}
