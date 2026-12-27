"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

export default function ResultsPage() {
  const [candidateId, setCandidateId] = useState("");
  const [message, setMessage] = useState("");

  function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!candidateId.trim()) {
      setMessage("Enter your candidate or student ID to continue.");
      return;
    }
    setMessage("Public result lookup will be available after the results service is connected. Your ID has not been sent or stored.");
  }

  return <main className="results-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="results-hero"><div className="results-width"><p className="home-eyebrow">Your work deserves to be seen</p><h1>Results, made clear.</h1><p>Look up a published assessment result using the ID on your student slip.</p><div className="results-bookmark" aria-hidden="true"/></div></section>
    <section className="results-width results-main"><div className="results-lookup"><div className="lookup-heading"><span className="lookup-icon" aria-hidden="true">â†—</span><div><p className="home-eyebrow">Result lookup</p><h2>Find your result</h2></div></div><p className="lookup-copy">Enter the candidate or student ID printed on your exam slip. Weâ€™ll show the published result and its verification status.</p><form onSubmit={handleLookup}><label htmlFor="candidate-id">Candidate or student ID</label><div className="lookup-input-row"><input id="candidate-id" value={candidateId} onChange={event => { setCandidateId(event.target.value); setMessage(""); }} placeholder="For example, your QG student ID"/><button className="home-button primary" type="submit">Look up result <span aria-hidden="true">â†’</span></button></div></form>{message && <p className="lookup-message" role="status">{message}</p>}<p className="privacy-note"><span aria-hidden="true">â—‰</span> Your ID stays in this page until the results service is connected.</p></div>
      <aside className="results-side-note"><span className="results-side-mark" aria-hidden="true">âœ“</span><p className="home-eyebrow">Published with care</p><h2>Clear status. Verified details.</h2><p>When results are connected, this page will show confirmed assessment outcomes and the information needed to check them.</p><Link href="/courses">Explore courses <span aria-hidden="true">â†’</span></Link></aside>
    </section>
    <section className="results-width results-help"><div><p className="home-eyebrow">Need a hand?</p><h2>Where to find your ID</h2><p>Your candidate ID is printed on your exam slip. Your student ID is available in your D8 Institute account.</p></div><div className="help-steps"><article><span>01</span><div><h3>Check your exam slip</h3><p>Use the candidate ID shown on the slip for that assessment.</p></div></article><article><span>02</span><div><h3>Use your student account</h3><p>Sign in if you need to check your student ID.</p></div><Link href="/sign-in">Sign in <span aria-hidden="true">â†’</span></Link></article><article><span>03</span><div><h3>Keep your details private</h3><p>Only enter your ID on the official D8 Institute results page.</p></div></article></div></section>
    <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Results service setup is pending.</span><Link href="/courses">Browse courses</Link></footer>
  </main>;
}







