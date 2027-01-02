"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { submitContactLeadAction, type ContactLeadState } from "./actions";

const initialState: ContactLeadState = { status: "idle", message: "" };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactLeadAction, initialState);

  return <article className="contact-form-card">
    <p className="home-eyebrow">Send a question</p>
    <h2>How can we help?</h2>
    <p className="contact-form-intro">Share a few details so the academy team can understand what you need.</p>
    <form action={formAction}>
      <div className="contact-form-grid">
        <label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder="Name"/></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label>
      </div>
      <label>What is your question about?<select name="topic" defaultValue="course"><option value="course">Choosing a course</option><option value="enrolment">Getting started</option><option value="learning">Learning support</option><option value="other">Something else</option></select></label>
      <label>Your message<textarea name="message" rows={5} minLength={10} maxLength={3000} required placeholder="Tell us what you would like to know…"/></label>
      <label className="contact-consent"><input name="privacyAcknowledged" type="checkbox" required/><span>I agree that the academy may use these details to respond to my request. See the <Link href="/privacy">privacy notice</Link>.</span></label>
      <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <button className="home-button primary d8-btn d8-btn-shimmer" type="submit" disabled={pending} aria-busy={pending}>{pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{pending ? "Sending…" : "Send message"} <span aria-hidden="true">→</span></button>
    </form>
    {state.message && <p className={`contact-status ${state.status}`} role="status" aria-live="polite">{state.message}</p>}
    <p className="contact-privacy">Your message is stored for academy staff to respond. Please do not include passwords or payment-card details.</p>
  </article>;
}
