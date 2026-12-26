import Link from "next/link";

const sections = [
  ["Information you provide", "The academy may ask for details such as your name, email address, account information, course activity, or a question you send. The exact information collected depends on the features that are enabled."],
  ["How information may be used", "Information may be used to provide learning access, support student accounts, manage course participation, respond to questions, and maintain the safety of the platform."],
  ["Learning and assessment records", "If these features are enabled, course progress, assessment attempts, results, and certificate records may be associated with a student account. Access rules and retention periods need to be confirmed before launch."],
  ["Service providers", "The academy may use service providers to host the platform, authenticate accounts, deliver learning content, or operate other features. Provider names, locations, and data handling terms must be listed after they are selected."],
  ["Retention and security", "The academy should keep information only for an approved period and use suitable safeguards. Specific retention schedules and security practices need owner confirmation and legal review."],
  ["Your choices and questions", "Before publication, the academy should explain how students can request access, correction, or deletion where applicable, and provide a confirmed contact channel for privacy questions."],
];

export default function PrivacyPage() {
  return <main className="policy-page"><header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy" className="current">Privacy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="policy-hero"><div className="policy-width"><p className="home-eyebrow">Your information matters</p><h1>Privacy policy</h1><p>How information may be handled while you use QalamGah Academy services.</p><span className="policy-ribbon" aria-hidden="true"/></div></section>
    <div className="policy-width policy-layout"><aside className="policy-notice"><span aria-hidden="true">i</span><div><strong>Draft for review</strong><p>This policy is a working draft. The academyâ€™s actual data practices, providers, retention periods, and privacy contact must be confirmed before publication.</p></div></aside><article className="policy-document"><p className="policy-updated">Working draft آ· Details to be confirmed</p><p className="policy-intro">This draft describes topics the final privacy notice should cover. It is not a statement that every listed feature or practice is currently active.</p>{sections.map(([title,body],index)=><section className="policy-section" key={title} id={`policy-${index+1}`}><span>{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}<section className="policy-section"><span>07</span><div><h2>Updates to this notice</h2><p>The final notice should include an effective date and explain how material changes will be communicated to students.</p></div></section><div className="policy-endnote"><strong>Before this page is published</strong><p>Confirm the academyâ€™s data collection, service providers, student rights process, retention schedule, and privacy contact with the owner and qualified counsel.</p><Link href="/contact">Go to contact page <span aria-hidden="true">â†’</span></Link></div></article></div>
    <footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Privacy policy draft for review.</span><Link href="/terms">Terms of use</Link></footer></main>;
}



