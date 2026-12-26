import Link from "next/link";

const sections = [
  ["Using the platform", "These terms should describe who may use QalamGah Academy services, account requirements, and the responsibilities of students and other users."],
  ["Student accounts", "The final terms should explain how accounts are created, how students keep sign-in details secure, and how account access may be reviewed or paused."],
  ["Courses and learning materials", "Course outlines, formats, instructors, and included materials should be confirmed for each course. The academy should explain how course access works and whether materials may be downloaded or shared."],
  ["Assessments and certificates", "Assessment rules, attempt limits, timing, pass requirements, and certificate eligibility must be stated for each applicable course before students enrol."],
  ["Fees, refunds, and cancellations", "Confirmed fees, payment methods, cancellation windows, and refund conditions must be published before any payment or enrolment flow is enabled."],
  ["Platform availability and changes", "The final terms should explain service availability, planned maintenance, and how material changes to courses or these terms will be communicated."],
  ["Questions and contact", "A verified contact channel and the process for raising a concern should be included before these terms are published."],
];

export default function TermsPage() {
  return <main className="policy-page"><header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms" className="current">Terms</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="policy-hero"><div className="policy-width"><p className="home-eyebrow">Using QalamGah Academy</p><h1>Terms of use</h1><p>Important information about accounts, courses, assessments, and platform use.</p><span className="policy-ribbon" aria-hidden="true"/></div></section>
    <div className="policy-width policy-layout"><aside className="policy-notice"><span aria-hidden="true">i</span><div><strong>Draft for review</strong><p>This working draft is not a binding agreement. Final terms, fees, refunds, and platform rules require owner confirmation and qualified legal review.</p></div></aside><article className="policy-document"><p className="policy-updated">Working draft آ· Not yet in force</p><p className="policy-intro">These draft sections identify the subjects the academyâ€™s final terms should explain. They do not replace confirmed course-specific rules or legal advice.</p>{sections.map(([title,body],index)=><section className="policy-section" key={title}><span>{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}<div className="policy-endnote"><strong>Before publication</strong><p>Confirm the legal entity, applicable jurisdiction, account and course rules, fee and refund conditions, and effective date with the owner and qualified counsel.</p><Link href="/privacy">Read the privacy draft <span aria-hidden="true">â†’</span></Link></div></article></div>
    <footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Terms of use draft for review.</span><Link href="/refund-policy">Refund policy</Link></footer></main>;
}

