"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return <main className="contact-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link><Link href="/contact" className="current">Contact</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="contact-hero"><div className="contact-width"><p className="home-eyebrow">Weâ€™re here to help</p><h1>Letâ€™s talk about<br/>your next step.</h1><p>Ask about courses, study formats, or getting started. Weâ€™ll make it easier to find the right place to begin.</p></div></section>
    <section className="contact-width contact-layout"><article className="contact-form-card"><p className="home-eyebrow">Send a question</p><h2>How can we help?</h2><p className="contact-form-intro">Share a few details so the academy team can understand what you need.</p><form onSubmit={handleSubmit} onChange={() => setSubmitted(false)}><div className="contact-form-grid"><label>Your name<input name="name" autoComplete="name" required placeholder="Name"/></label><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label></div><label>What is your question about?<select name="topic" defaultValue="course"><option value="course">Choosing a course</option><option value="enrolment">Getting started</option><option value="learning">Learning support</option><option value="other">Something else</option></select></label><label>Your message<textarea name="message" rows={5} required placeholder="Tell us what you would like to knowâ€¦"/></label><button className="home-button primary" type="submit">Prepare message <span aria-hidden="true">â†’</span></button></form>{submitted && <p className="contact-status" role="status">Your message is ready, but the contact service is not connected yet. Nothing was sent or stored.</p>}<p className="contact-privacy">This form is a local preview. It does not transmit or save your details.</p></article>
      <aside className="contact-aside"><div className="contact-aside-intro"><span className="contact-aside-mark" aria-hidden="true">Q</span><p className="home-eyebrow">Contact options</p><h2>Choose what works for you.</h2><p>Contact details and campus timings will appear here once the academy confirms them.</p></div><div className="contact-option"><span aria-hidden="true">âœ‰</span><div><strong>Email</strong><p>Email address to be confirmed</p></div></div><div className="contact-option"><span aria-hidden="true">âŒ–</span><div><strong>Campus</strong><p>Campus address to be confirmed</p></div></div><div className="contact-option"><span aria-hidden="true">â—·</span><div><strong>Desk hours</strong><p>Opening hours to be confirmed</p></div></div><Link className="contact-course-link" href="/courses">Browse courses instead <span aria-hidden="true">â†’</span></Link></aside></section>
    <footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Weâ€™ll help you find a next step.</span><Link href="/courses">Browse courses</Link></footer>
  </main>;
}




