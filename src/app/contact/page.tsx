import Link from "next/link";
import { ContactForm } from "./contact-form";

export const metadata = {
  title: "Contact D8 Institute",
  description: "Send D8 Institute a question about getting started or learning support.",
};

export default function ContactPage() {
  return <main className="contact-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link><Link href="/contact" className="current">Contact</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="contact-hero"><div className="contact-width"><p className="home-eyebrow">We’re here to help</p><h1>Let’s talk about<br/>your next step.</h1><p>Ask about courses, study formats, or getting started. We’ll make it easier to find the right place to begin.</p></div></section>
    <section className="contact-width contact-layout"><ContactForm/>
      <aside className="contact-aside"><div className="contact-aside-intro"><span className="contact-aside-mark" aria-hidden="true">D</span><p className="home-eyebrow">Contact options</p><h2>Choose what works for you.</h2><p>Contact details and campus timings will appear here once the academy confirms them.</p></div><div className="contact-option"><span aria-hidden="true">✉</span><div><strong>Email</strong><p>Email address to be confirmed</p></div></div><div className="contact-option"><span aria-hidden="true">⌖</span><div><strong>Campus</strong><p>Campus address to be confirmed</p></div></div><div className="contact-option"><span aria-hidden="true">◷</span><div><strong>Desk hours</strong><p>Opening hours to be confirmed</p></div></div><Link className="contact-course-link" href="/courses">Browse courses instead <span aria-hidden="true">→</span></Link></aside></section>
    <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>We’ll help you find a next step.</span><Link href="/courses">Browse courses</Link></footer>
  </main>;
}
