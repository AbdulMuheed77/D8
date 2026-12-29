import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getPublicAcademyProfile } from "@/lib/academy/public-profile";

const tracks = [
  { title: "Full-Stack Web Foundations", detail: "Semantic HTML, responsive layouts, backend APIs, and practical projects.", teacher: "Hamza Qureshi", image: "/stitch/home/image_4.png", tags: ["Web development", "Online & campus"] },
  { title: "Applied English & IELTS", detail: "Build confidence in speaking, writing, listening, and academic English.", teacher: "Zara Khan", image: "/stitch/home/image_3.png", tags: ["English", "Guided practice"] },
  { title: "Freelancing & UI Craft", detail: "Learn client communication and create thoughtful digital experiences.", teacher: "Sana Farooq", image: "/stitch/home/image_5.png", tags: ["Freelancing", "Portfolio"] },
];

const steps = [
  ["Sign in", "Create your student account and set up your learning profile."],
  ["Choose a course", "Explore a learning path that fits your goals and schedule."],
  ["Learn step by step", "Follow lessons and practise each topic as you go."],
  ["Check your progress", "Use chapter activities to see what you have learned."],
  ["Complete the course", "Finish the learning path and its required assessments."],
  ["Show what you know", "Course completion and certificate details will be available in your student portal."],
];

export const instant = false;

export default async function HomePage() {
  await connection();
  const profile = await getPublicAcademyProfile();
  return (
    <main id="top" className="home-page">
      <div className="home-contact"><span>{profile.academyName}</span><span>Learning with purpose, one step at a time</span></div>
        <header className="home-header"><Link className="home-brand" href="#top"><span className="brand-mark" aria-hidden="true">D</span> {profile.academyName}</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="home-signin" href="/sign-in">Sign in</Link></header>

      <section className="home-hero section-wrap">
        <div className="hero-copy"><p className="home-eyebrow">Learning that moves with you</p><h1>Learn it properly.<br/>Prove it on time.</h1><p className="hero-description">Build practical skills with clear lessons, guided practice, and a learning path designed to help you keep moving forward.</p><div className="hero-actions"><Link className="home-button primary" href="#courses">Explore courses <span aria-hidden="true">â†—</span></Link><Link className="home-button secondary" href="/sign-in">Student sign in</Link></div><p className="hero-note">Online learning and Lahore campus pathways</p></div>
        <div className="hero-art"><div className="book-back book-back-one"/><div className="book-back book-back-two"/><article className="lesson-card"><div className="lesson-image"><Image src="/stitch/home/image_1.png" alt="Instructor teaching a lesson in a bright classroom" fill priority sizes="(max-width: 800px) 90vw, 42vw"/></div><div className="lesson-content"><p className="home-eyebrow">A lesson, at your pace</p><h2>Make every topic click.</h2><p>Learn the idea, try it yourself, and build confidence as you go.</p><div className="lesson-progress"><span>Learning path</span><span className="progress-track"><i/></span><span>Step by step</span></div></div><span className="bookmark" aria-hidden="true"/></article><div className="hero-caption">A clearer path from curiosity to capability.</div></div>
      </section>

      <section className="section-wrap courses-section" id="courses"><div className="section-heading"><div><p className="home-eyebrow">Find your next step</p><h2>What brings you here?</h2><p>Start with a direction. Explore a course that matches your goals.</p></div><a href="#teachers" className="section-link">Meet the teachers <span aria-hidden="true">â†’</span></a></div><div className="goal-list" aria-label="Learning goals"><a href="#course-web">Get a job</a><a href="#course-english">Improve English</a><a href="#course-web">Learn computer skills</a><a href="#how-it-works">Prepare for a test</a><a href="#course-freelance">Start freelancing</a></div><div className="track-grid">{tracks.map((track, index) => <article className="track-card" id={["course-web", "course-english", "course-freelance"][index]} key={track.title}><div className="track-image"><Image src={track.image} alt={`${track.teacher}, instructor`} fill sizes="(max-width: 700px) 90vw, 30vw"/></div><div className="track-body"><p className="track-teacher">{track.teacher}</p><h3>{track.title}</h3><p>{track.detail}</p><div className="track-tags">{track.tags.map(tag => <span key={tag}>{tag}</span>)}</div><a href="/sign-in" className="track-link">View learning path <span aria-hidden="true">â†’</span></a></div></article>)}</div></section>

      <section className="story-section section-wrap" id="teachers"><div className="story-photo"><Image src="/stitch/home/image_2.png" alt="D8 Institute principal in a library" fill sizes="(max-width: 800px) 90vw, 38vw"/></div><article className="story-card"><p className="home-eyebrow">Learn with people who care</p><h2>Built for students who finish what they start.</h2><p>D8 Institute brings structured learning and practical guidance together. Take the next step with a clear course path and support from instructors who want to see you progress.</p><div className="story-signature"><span>Tariq Mahmood</span><small>Principal, D8 Institute</small></div></article></section>

      <section className="section-wrap teachers-section"><div className="section-heading"><div><p className="home-eyebrow">Guidance along the way</p><h2>Meet your teachers</h2><p>Learn from instructors across practical subjects.</p></div></div><div className="teacher-grid">{tracks.map(track => <article className="teacher-card" key={track.teacher}><div className="teacher-image"><Image src={track.image} alt={track.teacher} fill sizes="(max-width: 700px) 70vw, 24vw"/></div><div><h3>{track.teacher}</h3><p>{track.title}</p></div></article>)}</div></section>

      <section className="section-wrap steps-section" id="how-it-works"><div className="center-heading"><p className="home-eyebrow">A steady way forward</p><h2>How it works</h2><p>Six simple steps to get started and keep making progress.</p></div><div className="steps-grid">{steps.map(([title, detail], index) => <article className="step-card" key={title}><span className="step-number">0{index + 1}</span><h3>{title}</h3><p>{detail}</p></article>)}</div></section>

      <section className="home-cta"><div className="section-wrap cta-inner"><div><p className="home-eyebrow">Your next chapter starts here</p><h2>Ready to find your learning path?</h2><p>Explore the courses and choose a first step that feels right for you.</p></div><Link className="home-button light" href="#courses">Explore courses <span aria-hidden="true">â†—</span></Link></div></section>
      <footer className="home-footer"><Link className="home-brand" href="#top"><span className="brand-mark" aria-hidden="true">D</span> {profile.academyName}</Link><span>Learn with purpose.</span><Link href="/sign-in">Student sign in</Link></footer>
    </main>
  );
}






