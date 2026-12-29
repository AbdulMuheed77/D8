import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { requireActiveStudent } from "@/lib/auth/guards";

export const instant = false;

export default async function StudentPaymentsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;
  const { data: receiptRows, error: receiptError } = context
    ? await context.supabase.from("payment_receipts")
      .select("id, receipt_number, amount, currency, payment_method, course_label, received_on, created_at")
      .eq("student_id", context.user.id).order("received_on", { ascending: false }).limit(100)
    : { data: null, error: null };
  const receipts = receiptRows ?? [];
  const currencyTotals = new Map<string, number>();
  for (const receipt of receipts) currencyTotals.set(receipt.currency, (currencyTotals.get(receipt.currency) ?? 0) + Math.round(Number(receipt.amount) * 100));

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
        {!configured && <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - connect Supabase to display verified receipt records. No payment is collected here.</p></div>}
        <section className="payments-heading"><div><p className="home-eyebrow">ACCOUNT &amp; ENROLMENT</p><h1>Payments</h1><p>Review verified payment records and receipts in one place.</p></div><span className="payments-heading-icon"><PortalIcon name="payments"/></span></section>
        <section className="payments-status-card"><div className="payments-status-top"><span className="payments-status-mark"><PortalIcon name="payments"/></span><span className="payments-status-pill">{receiptError ? "Unable to load" : configured ? "Verified records" : "Records not connected"}</span></div><p className="home-eyebrow">YOUR PAYMENT HISTORY</p><h2>{receiptError ? "Payment records could not load." : receipts.length ? `${receipts.length} verified receipt${receipts.length === 1 ? "" : "s"}` : "No verified payments yet."}</h2><p>{configured ? "The academy records a receipt only after a payment has been received and verified. Online payment is not enabled." : "Once the academy connects Supabase, verified receipts will appear here."}</p><div className="payments-empty-stats"><div><span>Receipts</span><strong>{receiptError ? "Unavailable" : configured ? receipts.length : "Unavailable"}</strong></div>{Array.from(currencyTotals.entries()).map(([currency, cents]) => <div key={currency}><span>Total recorded in {currency}</span><strong>{currency} {(cents / 100).toFixed(2)}</strong></div>)}</div>{!configured && <Link className="payments-record-preview-link" href="/payments/preview">Open payment details preview <span aria-hidden="true">&gt;</span></Link>}</section>
        {receiptError ? <section className="admin-payment-empty" role="alert">Refresh the page to retry, or contact academy support if it continues.</section> : receipts.length > 0 && <section className="payments-receipts" aria-label="Verified payment receipts"><div className="teacher-section-heading"><div><p className="home-eyebrow">RECEIPT HISTORY</p><h2>Your verified receipts</h2></div></div>{receipts.map((receipt) => <Link className="payments-receipt-row" href={`/payments/${receipt.id}`} key={receipt.id}><span><strong>{receipt.receipt_number}</strong><small>{receipt.course_label || "General payment"} · {receipt.payment_method.replaceAll("_", " ")}</small></span><span className="payments-receipt-amount">{receipt.currency} {receipt.amount}<small>{receipt.received_on}</small></span><span aria-hidden="true">&gt;</span></Link>)}</section>}
        <section className="payments-help-grid"><article><span className="payments-help-icon"><PortalIcon name="courses"/></span><div><strong>Course fees</strong><p>Confirmed course prices will be shown with enrolment details before any payment step is enabled.</p><Link href="/courses">Browse courses <span aria-hidden="true">&gt;</span></Link></div></article><article><span className="payments-help-icon"><PortalIcon name="announcements"/></span><div><strong>Need help with a payment?</strong><p>Contact the academy if you need help understanding a future transaction or receipt.</p><Link href="/contact">Contact support <span aria-hidden="true">&gt;</span></Link></div></article></section>
        {!configured && <section className="payment-flow-shortcuts"><div><p className="home-eyebrow">PAYMENT JOURNEY PREVIEWS</p><h2>Explore the next steps.</h2></div><div><Link href="/preview/payments/transfer">Payment methods</Link><Link href="/preview/payments/upload">Upload proof</Link><Link href="/preview/payments/review">Review status</Link><Link href="/preview/payments/receipt">Receipt design</Link></div></section>}
        <div className="payments-policy-note"><span aria-hidden="true">i</span><p>Fees, accepted payment methods, and refund conditions have not been confirmed. Review the <Link href="/terms">terms</Link> and <Link href="/refund-policy">refund policy</Link> before any payment service is enabled.</p></div>
        <footer className="student-footer"><span>Only receipts recorded by the academy as verified appear here.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/payments"><PortalIcon name="payments"/>Payments</Link></nav>
  </main>;
}
