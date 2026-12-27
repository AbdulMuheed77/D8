import Link from "next/link";
import { Suspense } from "react";

export default function CertificateDetailPage({ params }: { params: Promise<{ code: string }> }) {
  return <Suspense fallback={<div className="certificate-detail-loading">Loading certificate check...</div>}><CertificateDetailContent params={params}/></Suspense>;
}

async function CertificateDetailContent({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  void code;

  return <main className="certificate-detail-page"><header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/teachers">Teachers</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header><div className="certificate-detail-width"><div className="course-breadcrumb"><Link href="/verify">Certificate verification</Link><span aria-hidden="true">/</span><span>Result</span></div><section className="certificate-detail-hero"><span className="certificate-detail-mark"><span>?</span></span><p className="home-eyebrow">VERIFICATION RESULT</p><h1>Certificate record unavailable.</h1><p>The verification service is not connected, so this page cannot confirm a certificate code or show award details.</p><span className="certificate-detail-status">NOT VERIFIED</span></section><section className="certificate-detail-result-card"><div><p className="home-eyebrow">CERTIFICATE INFORMATION</p><h2>No verified record to display.</h2><p>Student name, course, issue date, and certificate status will appear only after a matching official record is available.</p></div><dl><div><dt>Certificate holder</dt><dd>Unavailable</dd></div><div><dt>Course</dt><dd>Unavailable</dd></div><div><dt>Issue date</dt><dd>Unavailable</dd></div><div><dt>Verification status</dt><dd>Service not connected</dd></div></dl></section><div className="certificate-detail-actions"><Link className="home-button primary" href="/verify">Check another certificate <span aria-hidden="true">&gt;</span></Link><Link className="certificate-detail-help" href="/contact">Contact the academy <span aria-hidden="true">&gt;</span></Link></div><div className="certificate-detail-warning"><span>i</span><p>This page does not confirm whether a certificate is genuine. No certificate code was sent or stored.</p></div></div></main>;
}
