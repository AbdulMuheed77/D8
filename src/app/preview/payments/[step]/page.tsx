import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin, requireActiveStudent } from "@/lib/auth/guards";

const paymentScreens = [
  { slug: "transfer", label: "Transfer method", group: "Student payment flow" },
  { slug: "upload", label: "Upload payment proof", group: "Student payment flow" },
  { slug: "review", label: "Payment review status", group: "Student payment flow" },
  { slug: "receipt", label: "Payment receipt", group: "Student payment flow" },
  { slug: "cash-receipt", label: "Record cash receipt", group: "Admin payment flow" },
];

export function generateStaticParams() {
  return paymentScreens.map(({ slug }) => ({ step: slug }));
}

export const instant = false;

export default function PaymentFlowPreviewPage({ params }: { params: Promise<{ step: string }> }) {
  return <Suspense fallback={<main className="payment-flow-loading">Loading payment preview...</main>}><PaymentFlowContent params={params}/></Suspense>;
}

async function PaymentFlowContent({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  const index = paymentScreens.findIndex((item) => item.slug === step);
  const current = paymentScreens[index];
  if (!current) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) {
    if (step === "cash-receipt") await requireActiveAdmin();
    else await requireActiveStudent();
  }

  const previous = paymentScreens[(index + paymentScreens.length - 1) % paymentScreens.length];
  const next = paymentScreens[(index + 1) % paymentScreens.length];
  const isAdmin = step === "cash-receipt";

  return <main className="payment-flow-page">
    <header className="payment-flow-header"><Link href={isAdmin ? "/admin" : "/app/payments"} className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><span>{current.group}</span><Link href={isAdmin ? "/admin/receipts" : "/app/payments"}>Exit preview <span aria-hidden="true">&gt;</span></Link></header>
    <div className="payment-flow-width">
      <div className="payment-flow-progress"><span>PAYMENT JOURNEY PREVIEW</span><span>{index + 1} of {paymentScreens.length}</span><div><i style={{ width: `${((index + 1) / paymentScreens.length) * 100}%` }}/></div></div>
      <div className="payment-flow-banner"><span aria-hidden="true">i</span><p><strong>Sample preview only</strong> — no payment, receipt, or upload is recorded. Fees and provider details have not been confirmed.</p></div>
      <section className="payment-flow-heading"><span className="payment-flow-icon"><PortalIcon name={isAdmin ? "announcements" : "payments"}/></span><p className="home-eyebrow">{current.group.toUpperCase()}</p><h1>{step === "transfer" ? "Choose a payment method." : step === "upload" ? "Share payment proof." : step === "review" ? "Check your payment status." : step === "receipt" ? "Your receipt details." : "Record a cash payment."}</h1><p>{step === "transfer" ? "A real checkout will show only academy-approved payment methods and confirmed amounts." : step === "upload" ? "Students can attach a transfer image after payment upload is connected." : step === "review" ? "Review and rejection states will use verified payment records and staff comments." : step === "receipt" ? "Confirmed payment receipts will appear here after an authorized record is available." : "Authorized staff can issue a receipt after verifying a cash payment."}</p></section>

      {step === "transfer" && <section className="payment-flow-card"><div className="payment-choice-grid"><article><span className="payment-choice-icon"><PortalIcon name="payments"/></span><div><span className="payment-choice-badge">NOT CONFIGURED</span><h2>Online payment</h2><p>No payment gateway or confirmed fee is connected.</p><button type="button" disabled>Continue online</button></div></article><article><span className="payment-choice-icon"><PortalIcon name="announcements"/></span><div><span className="payment-choice-badge">NOT CONFIGURED</span><h2>Bank or in-person transfer</h2><p>Verified account instructions will appear after the academy confirms them.</p><Link href="/preview/payments/upload">View proof upload preview <span aria-hidden="true">&gt;</span></Link></div></article></div><div className="payment-flow-note">No bank account, phone number, or payment amount is displayed until the academy confirms it.</div></section>}

      {step === "upload" && <section className="payment-flow-card payment-upload-card"><span className="payment-upload-art"><PortalIcon name="payments"/></span><div><span className="payment-choice-badge">UPLOAD DISABLED</span><h2>Payment screenshot</h2><p>Upload controls remain disabled until secure payment records and file storage are connected.</p><label htmlFor="payment-proof-file">Choose an image or PDF</label><input id="payment-proof-file" type="file" accept="image/*,.pdf" disabled/><small>Accepted formats and size limit will be shown after upload rules are configured.</small></div></section>}

      {step === "review" && <section className="payment-flow-card payment-status-grid"><article className="payment-status-pending"><span className="payment-status-dot"/><span className="payment-choice-badge">EXAMPLE STATE</span><h2>Under review</h2><p>Staff review status and next steps will appear here for a verified submission.</p><strong>Waiting for connected records</strong></article><article className="payment-status-rejected"><span className="payment-status-dot"/><span className="payment-choice-badge">EXAMPLE STATE</span><h2>Update requested</h2><p>If a submission needs changes, staff instructions and a resubmission link will appear here.</p><strong>No real payment was rejected</strong></article><div className="payment-flow-note">These are separate design states. No transaction, rejection, or staff decision exists in this preview.</div></section>}

      {step === "receipt" && <section className="payment-flow-card payment-receipt-preview"><div className="payment-receipt-top"><span className="payment-receipt-mark"><PortalIcon name="certificates"/></span><span className="payment-choice-badge">SAMPLE RECEIPT DESIGN</span></div><h2>Payment confirmed</h2><p>This receipt layout is an example. It is not evidence of a payment.</p><dl><div><dt>Receipt reference</dt><dd>Unavailable</dd></div><div><dt>Student and course</dt><dd>Not connected</dd></div><div><dt>Verified amount</dt><dd>Not confirmed</dd></div><div><dt>Payment date</dt><dd>Not available</dd></div></dl><div className="payment-flow-note">A receipt will be generated only from a verified transaction record.</div><button type="button" disabled>Download receipt</button></section>}

      {step === "cash-receipt" && <section className="payment-flow-card payment-cash-card"><div className="payment-cash-heading"><span className="payment-choice-icon"><PortalIcon name="payments"/></span><div><span className="payment-choice-badge">ADMIN SCREEN PREVIEW</span><h2>Cash payment receipt</h2><p>Payment entry and receipt issuance are disabled until admin billing records are connected.</p></div></div><div className="payment-cash-fields"><label>Student<input disabled placeholder="Student lookup unavailable"/></label><label>Course<input disabled placeholder="Course lookup unavailable"/></label><label>Amount<input disabled placeholder="No confirmed fee"/></label><label>Payment date<input disabled placeholder="Date unavailable"/></label><label className="payment-cash-wide">Staff note<textarea disabled placeholder="Notes are not saved in this preview"/></label></div><button type="button" disabled>Save and issue receipt</button><div className="payment-flow-note">No student, amount, date, or receipt is fabricated or saved.</div></section>}

      <nav className="payment-flow-nav" aria-label="Payment screen previews"><Link href={`/preview/payments/${previous.slug}`}>&lt; Previous: {previous.label}</Link><Link href="/app/payments">Payment overview</Link><Link href={`/preview/payments/${next.slug}`}>Next: {next.label} &gt;</Link></nav>
    </div>
  </main>;
}
