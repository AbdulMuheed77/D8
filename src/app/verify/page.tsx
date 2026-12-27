"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

export default function VerifyCertificatePage() {
  const [certificateCode, setCertificateCode] = useState("");
  const [message, setMessage] = useState("");

  function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!certificateCode.trim()) {
      setMessage("Enter the certificate code printed on the certificate.");
      return;
    }
    setMessage("Certificate verification will be available after the verification service is connected. Your code has not been sent or stored.");
  }

  return <main className="verify-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="verify-hero"><div className="verify-width"><p className="home-eyebrow">A credential you can check</p><h1>Verify a certificate.</h1><p>Confirm that a D8 Institute certificate is genuine using the code printed on it.</p><div className="verify-ribbon" aria-hidden="true"/></div></section>
    <section className="verify-width verify-content"><article className="verify-form-card"><div className="verify-card-head"><span className="verify-seal" aria-hidden="true">D8</span><div><p className="home-eyebrow">Certificate check</p><h2>Enter certificate code</h2></div></div><p className="verify-description">Type the full certificate code exactly as it appears. Once verification is connected, this page will confirm the record and show its published details.</p><form onSubmit={handleVerify}><label htmlFor="certificate-code">Certificate code</label><div className="verify-input-row"><input id="certificate-code" value={certificateCode} onChange={event => { setCertificateCode(event.target.value); setMessage(""); }} placeholder="For example, QG-CERT-2026-00001" autoComplete="off"/><button className="home-button primary" type="submit">Verify certificate <span aria-hidden="true">â†’</span></button></div></form>{message && <p className="verify-message" role="status">{message}</p>}<p className="verify-privacy"><span aria-hidden="true">â—‰</span> Your code stays in this page until verification is connected.</p></article>
      <aside className="verify-side-card"><div className="certificate-illustration" aria-hidden="true"><div className="certificate-ribbon"/><div className="certificate-paper"><span className="certificate-logo">D</span><span className="certificate-line long"/><span className="certificate-line medium"/><span className="certificate-script"/><span className="certificate-code-line"/></div></div><p className="home-eyebrow">For employers and institutions</p><h2>Check the details with confidence.</h2><p>Use the certificate code to confirm the award against D8 Instituteâ€™s official record when the verification service is live.</p></aside>
    </section>
    <section className="verify-width verify-help"><div><p className="home-eyebrow">A quick guide</p><h2>Where to find the code</h2><p>The certificate code is printed near the certificate details. Enter all letters, numbers, and hyphens as shown.</p></div><div className="verify-guide"><article><span>01</span><div><h3>Locate the code</h3><p>Look below the certificate title or near its QR mark.</p></div></article><article><span>02</span><div><h3>Enter it as printed</h3><p>Include the full code and keep the original order.</p></div></article><article><span>03</span><div><h3>Review the result</h3><p>The official record will confirm the award details after connection.</p></div></article></div></section>
    <section className="verify-bottom"><div className="verify-width"><div><p className="home-eyebrow">Still have a question?</p><h2>Return to your learning path.</h2></div><Link className="home-button light" href="/courses">Browse courses <span aria-hidden="true">â†’</span></Link></div></section>
    <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Certificate verification service setup is pending.</span><Link href="/verify/preview">Result detail preview</Link></footer>
  </main>;
}







