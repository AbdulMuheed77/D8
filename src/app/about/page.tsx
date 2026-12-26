import Image from "next/image";
import Link from "next/link";

const principles = [
  ["Learn with structure", "Clear lessons and an ordered course path make it easier to know what to do next."],
  ["Practise as you go", "Small activities help connect new ideas to skills you can use."],
  ["Get thoughtful guidance", "Teachers and learning support help students keep moving through difficult topics."],
];

const team = [
  { name: "Zara Khan", subject: "Applied English & IELTS", image: "/stitch/home/image_3.png" },
  { name: "Hamza Qureshi", subject: "Full-Stack Web & Python", image: "/stitch/home/image_4.png" },
  { name: "Sana Farooq", subject: "Freelancing & UI Craft", image: "/stitch/home/image_5.png" },
  { name: "Bilal Ahmed", subject: "Quantitative Skills & Test Prep", image: "/stitch/home/image_6.png" },
];

export default function AboutPage() {
  return <main className="about-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="about-hero"><div className="about-width about-hero-inner"><div><p className="home-eyebrow">A place to keep learning</p><h1>Good learning gives you room to grow.</h1><p>QalamGah Academy brings structured courses, practical learning, and supportive teaching together for students building their next step.</p><Link className="home-button primary" href="/courses">Explore courses <span aria-hidden="true">â†’</span></Link></div><div className="about-hero-image"><Image src="/stitch/home/image_2.png" alt="QalamGah Academy principal in a library" fill priority sizes="(max-width: 760px) 90vw, 46vw"/><span className="bookmark" aria-hidden="true"/></div></div></section>
    <section className="about-width about-story"><div><p className="home-eyebrow">Our approach</p><h2>Make the next step feel possible.</h2></div><div className="about-story-copy"><p>Learning can feel difficult when it has no clear direction. We shape courses into manageable steps, combine explanation with practice, and make progress easier to follow.</p><p>Whether you are exploring a new skill or preparing for a goal, the work should be useful, welcoming, and grounded in steady effort.</p><div className="about-signature"><span>Tariq Mahmood</span><small>Principal, QalamGah Academy</small></div></div></section>
    <section className="about-principles"><div className="about-width"><div className="center-heading"><p className="home-eyebrow">What guides us</p><h2>Learning with care and purpose.</h2><p>Every course should help students understand, practise, and move forward.</p></div><div className="principle-grid">{principles.map(([title,description],index)=><article className="principle-card" key={title}><span>0{index+1}</span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>
    <section className="about-width about-team"><div className="section-heading"><div><p className="home-eyebrow">People who teach</p><h2>Meet the instructors.</h2><p>Explore the subjects they support at QalamGah.</p></div><Link className="section-link" href="/courses">Browse course paths <span aria-hidden="true">â†’</span></Link></div><div className="about-team-grid">{team.map(member=><article className="teacher-card" key={member.name}><div className="teacher-image"><Image src={member.image} alt={member.name} fill sizes="(max-width: 700px) 80vw, 24vw"/></div><div><h3>{member.name}</h3><p>{member.subject}</p></div></article>)}</div></section>
    <section className="about-bottom"><div className="about-width"><div><p className="home-eyebrow">Take a first step</p><h2>Find a course that fits your goals.</h2></div><Link className="home-button light" href="/courses">Explore courses <span aria-hidden="true">â†’</span></Link></div></section>
    <footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Learn with purpose.</span><Link href="/verify">Verify a certificate</Link></footer>
  </main>;
}







