import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalIcon } from "@/components/portal-icon";
import { ReceiptPrintButton } from "@/components/receipt-print-button";
import { requireActiveStudent } from "@/lib/auth/guards";

export const instant = false;

export default async function PaymentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const { id } = await params;
  if (configured) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
    const { supabase, profile } = await requireActiveStudent();
    const { data: receipt, error } = await supabase.from("payment_receipts")
      .select("receipt_number, amount, currency, payment_method, external_reference, course_label, memo, received_on, created_at")
      .eq("id", id).maybeSingle();
    if (error || !receipt) notFound();
    return <main className="payment-detail-page">
      <header className="payment-detail-header receipt-print-hide"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><Link href="/contact" className="payment-detail-help">Need help? <span aria-hidden="true">&gt;</span></Link></header>
      <div className="payment-detail-width"><div className="payment-detail-breadcrumb receipt-print-hide"><Link href="/app/payments">Payment history</Link><span>/</span>{receipt.receipt_number}</div>
        <section className="payment-detail-heading"><span className="payment-detail-heading-icon"><PortalIcon name="payments"/></span><p className="home-eyebrow">D8 INSTITUTE · VERIFIED PAYMENT</p><h1>Payment receipt</h1><p>This receipt records a payment already received and verified by the academy.</p></section>
        <section className="payment-live-receipt" aria-label={`Receipt ${receipt.receipt_number}`}>
          <div className="payment-live-receipt-top"><div><p className="home-eyebrow">RECEIPT NUMBER</p><h2>{receipt.receipt_number}</h2></div><span className="payment-live-receipt-status">Verified</span></div>
          <div className="payment-live-receipt-amount"><span>Amount received</span><strong>{receipt.currency} {receipt.amount}</strong></div>
          <dl><div><dt>Student</dt><dd>{profile.full_name || "Student"}</dd></div><div><dt>Purpose</dt><dd>{receipt.course_label || "General payment"}</dd></div><div><dt>Payment method</dt><dd>{receipt.payment_method.replaceAll("_", " ")}</dd></div><div><dt>Date received</dt><dd>{receipt.received_on}</dd></div>{receipt.external_reference && <div><dt>Payment reference</dt><dd>{receipt.external_reference}</dd></div>}{receipt.memo && <div><dt>Receipt note</dt><dd>{receipt.memo}</dd></div>}</dl>
          <div className="receipt-print-hide"><ReceiptPrintButton/></div>
        </section>
        <div className="payment-detail-notice receipt-print-hide"><span aria-hidden="true">i</span><p>For questions about this record or a refund, <Link href="/contact">contact the academy</Link> and include the receipt number.</p></div>
        <footer className="catalog-footer receipt-print-hide"><Link href="/">D8 Institute</Link><span>Receipt issued by academy administration</span><Link href="/app/payments">Payment history</Link></footer>
      </div>
    </main>;
  }

  return <main className="payment-detail-page">
    <header className="payment-detail-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><Link href="/contact" className="payment-detail-help">Need help? <span aria-hidden="true">&gt;</span></Link></header>
    <div className="payment-detail-width"><div className="payment-detail-breadcrumb"><Link href="/app/payments">Payment history</Link><span>/</span>Payment details</div>
      <section className="payment-detail-heading"><span className="payment-detail-heading-icon"><PortalIcon name="payments"/></span><p className="home-eyebrow">PAYMENT RECORD</p><h1>Payment details</h1><p>Receipt information appears after a payment has been verified by the academy.</p></section>
      <section className="payment-record-empty"><div className="payment-record-art" aria-hidden="true"><div className="payment-record-sheet"><span className="payment-record-check"><PortalIcon name="payments"/></span><i/><b/><b/><em/></div></div><div className="payment-record-copy"><span className="payment-record-status">RECORD UNAVAILABLE</span><h2>No payment record is available.</h2><p>Sign in to your student account to view a receipt assigned to you. This preview is not proof of payment.</p><div className="payment-record-actions"><Link className="home-button primary" href="/app/payments">Go to payment history <span aria-hidden="true">&gt;</span></Link><Link className="payment-record-secondary" href="/contact">Ask the academy for help <span aria-hidden="true">&gt;</span></Link></div></div></section>
      <div className="payment-detail-notice"><span aria-hidden="true">i</span><p>Fees and refund terms need academy confirmation. See the <Link href="/refund-policy">refund policy</Link> or <Link href="/contact">contact support</Link>.</p></div>
      <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Payment details are not connected.</span><Link href="/app">Student portal</Link></footer>
    </div>
  </main>;
}
