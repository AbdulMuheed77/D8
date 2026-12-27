"use client";

import Link from "next/link";
import { useState } from "react";

const questions = [
  { category: "Courses", question: "How do I choose a course?", answer: "Browse the course catalogue to compare subjects, course outlines, and study formats. Choose a path that fits your current goals and experience." },
  { category: "Courses", question: "Can I study online or on campus?", answer: "Study format is shown on each course card and detail page. Availability depends on the course and will be confirmed during enrolment." },
  { category: "Getting started", question: "How do I create a student account?", answer: "Use Student sign in to begin. Account access and approval steps depend on the academy setup." },
  { category: "Learning", question: "Where can I see my course outline?", answer: "Open a course from the catalogue and view its learning outcomes and chapter outline on the course detail page." },
  { category: "Results", question: "How do I check an assessment result?", answer: "The Results page is designed for a candidate or student ID lookup. The live results service still needs to be connected." },
  { category: "Certificates", question: "How can I verify a certificate?", answer: "Use the Verify Certificate page and enter the code printed on the certificate. The verification service is not connected yet." },
  { category: "Payments", question: "Where can I find course fees and payment options?", answer: "Confirmed fees and payment options will be shown after the academy provides and configures those details. No payment is collected on this site yet." },
  { category: "Support", question: "How do I contact the academy?", answer: "The Contact page has a question form preview. It does not send or store messages until the contact service is connected." },
];

const categories = ["All questions", "Courses", "Getting started", "Learning", "Results", "Certificates", "Payments", "Support"];

export default function FAQsPage() {
  const [category, setCategory] = useState("All questions");
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);
  const visible = questions.map((item,index)=>({ ...item,index })).filter(item=>category === "All questions" || item.category === category);

  return <main className="faqs-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="faqs-hero"><div className="faqs-width"><p className="home-eyebrow">A little more clarity</p><h1>Frequently asked<br/>questions.</h1><p>Find quick guidance about courses, getting started, results, and certificates.</p><span className="faqs-ribbon" aria-hidden="true"/></div></section>
    <section className="faqs-width faqs-layout"><aside className="faq-category-panel"><p className="home-eyebrow">Browse by topic</p><div className="faq-category-list">{categories.map(item=><button type="button" aria-pressed={item===category} onClick={()=>{setCategory(item);setOpenQuestion(null);}} key={item}>{item}<span>{item==="All questions"?questions.length:questions.filter(q=>q.category===item).length}</span></button>)}</div><div className="faq-contact-box"><strong>Need more help?</strong><p>Send a question to the academy team.</p><Link href="/contact">Contact us <span aria-hidden="true">â†’</span></Link></div></aside><div className="faq-question-list"><div className="faq-list-heading"><div><p className="home-eyebrow">{category}</p><h2>Answers to get you started.</h2></div><span>{visible.length} questions</span></div>{visible.map(item=><article className={`faq-item ${openQuestion===item.index?"is-open":""}`} key={item.question}><button type="button" aria-expanded={openQuestion===item.index} onClick={()=>setOpenQuestion(openQuestion===item.index?null:item.index)}><span>{item.question}</span><span className="faq-toggle" aria-hidden="true">{openQuestion===item.index?"âˆ’":"+"}</span></button>{openQuestion===item.index&&<p>{item.answer}</p>}</article>)}</div></section>
    <section className="faqs-bottom"><div className="faqs-width"><div><p className="home-eyebrow">Keep exploring</p><h2>A good next step starts with a question.</h2></div><Link className="home-button light" href="/courses">Browse courses <span aria-hidden="true">â†’</span></Link></div></section><footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Learn with purpose.</span><Link href="/contact">Contact the academy</Link></footer>
  </main>;
}



