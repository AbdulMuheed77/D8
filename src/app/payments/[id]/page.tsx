import Link from "next/link";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";

export const instant = false;

export default function PaymentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="payment-detail-loading">Loading payment details...</main>}><PaymentDetailsContent params={params}/></Suspense>;
}

async function PaymentDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveStudent();
  const { id } = await params;
  void id;

  return <main className="payment-detail-page">
    <header className="payment-detail-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><Link href="/contact" className="payment-detail-help">Need help? <span aria-hidden="true">&gt;</span></Link></header>
    <div className="payment-detail-width"><div className="payment-detail-breadcrumb"><Link href="/app/payments">Payment history</Link><span>/</span>Payment details</div>
      <section className="payment-detail-heading"><span className="payment-detail-heading-icon"><PortalIcon name="payments"/></span><p className="home-eyebrow">PAYMENT RECORD</p><h1>Payment details</h1><p>Receipts and transaction information will be available here after payment records are connected.</p></section>
      <section className="payment-record-empty"><div className="payment-record-art" aria-hidden="true"><div className="payment-record-sheet"><span className="payment-record-check"><PortalIcon name="payments"/></span><i/><b/><b/><em/></div></div><div className="payment-record-copy"><span className="payment-record-status">RECORD UNAVAILABLE</span><h2>No payment record is available.</h2><p>There is no connected transaction or receipt to show for this page. No payment was made through this preview.</p><div className="payment-record-actions"><Link className="home-button primary" href="/app/payments">Go to payment history <span aria-hidden="true">&gt;</span></Link><Link className="payment-record-secondary" href="/contact">Ask the academy for help <span aria-hidden="true">&gt;</span></Link></div></div></section>
      <section className="payment-detail-grid"><article><span className="payment-detail-tile-icon"><PortalIcon name="courses"/></span><div><strong>Course and charge</strong><p>Course, amount, and payment status appear once verified records are available.</p></div></article><article><span className="payment-detail-tile-icon"><PortalIcon name="certificates"/></span><div><strong>Receipt</strong><p>A receipt link is shown only after a payment is confirmed by the academy.</p></div></article></section>
      <div className="payment-detail-notice"><span aria-hidden="true">i</span><p>Do not treat this page as proof of payment. For confirmed fee or refund information, see the <Link href="/refund-policy">refund policy</Link> or <Link href="/contact">contact support</Link>.</p></div>
      <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Payment details are not connected.</span><Link href="/app">Student portal</Link></footer>
    </div>
  </main>;
}
