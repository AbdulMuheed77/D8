import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getPublicAcademyProfile } from "@/lib/academy/public-profile";

const tracks = [
  {
    title: "Full-Stack Web Foundations",
    detail: "Build a strong start with accessible web design, practical coding, and projects that make ideas real.",
    teacher: "Hamza Qureshi",
    image: "/stitch/home/image_4.webp",
    tags: ["Web development", "Online & campus"],
    number: "01",
  },
  {
    title: "Applied English & IELTS",
    detail: "Grow your confidence in speaking, writing, listening, and the academic skills behind a strong result.",
    teacher: "Zara Khan",
    image: "/stitch/home/image_3.webp",
    tags: ["English", "Guided practice"],
    number: "02",
  },
  {
    title: "Freelancing & UI Craft",
    detail: "Practise thoughtful interface design, client communication, and the habits that move a portfolio forward.",
    teacher: "Sana Farooq",
    image: "/stitch/home/image_5.webp",
    tags: ["Freelancing", "Portfolio"],
    number: "03",
  },
];

const steps = [
  ["Sign in", "Create your student account and set up a learning profile."],
  ["Choose a course", "Explore a learning path that fits your goals and schedule."],
  ["Learn step by step", "Follow lessons and practise each topic as you go."],
  ["Check your progress", "Use chapter activities to see what you have learned."],
  ["Complete the course", "Finish the learning path and its required assessments."],
  ["Show what you know", "Course completion and certificate details are available in your student portal."],
];

export const instant = false;

export default async function HomePage() {
  await connection();
  const profile = await getPublicAcademyProfile();

  return (
    <main id="top" className="home-page luxury-home">
      <div className="home-contact">
        <span><i aria-hidden="true" /> {profile.academyName} <b>·</b> Learning with purpose</span>
        <span>Online learning <b>+</b> Lahore campus pathways</span>
      </div>

      <header className="home-header luxury-header">
        <Link className="home-brand" href="#top" aria-label={`${profile.academyName} home`}>
          <span className="brand-mark" aria-hidden="true">D8</span>
          <span>{profile.academyName}<small>ACADEMY · EST. TO INSPIRE</small></span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/courses">Courses</Link>
          <a href="#journey">Our approach</a>
          <Link href="/teachers">Teachers</Link>
          <Link href="/about">About</Link>
        </nav>
        <Link className="home-signin luxury-signin" href="/sign-in">Student sign in <span aria-hidden="true">↗</span></Link>
      </header>

      <section className="home-hero luxury-hero section-wrap" aria-labelledby="hero-title">
        <div className="hero-copy luxury-hero-copy">
          <p className="home-eyebrow"><span className="eyebrow-line" /> Learn with intention</p>
          <h1 id="hero-title">Learn it well.<br /><em>Go further.</em></h1>
          <p className="hero-description">A more considered way to learn practical skills. Find your path, build confidence through practice, and keep moving at your own pace.</p>
          <div className="hero-actions">
            <Link className="home-button primary" href="/courses">Explore the institute <span aria-hidden="true">↗</span></Link>
            <Link className="home-button secondary" href="/sign-in">Student sign in</Link>
          </div>
          <div className="hero-signals" aria-label="Learning options">
            <span><i aria-hidden="true">✳</i> Practical learning</span>
            <span><i aria-hidden="true">⌁</i> Guided progress</span>
            <span><i aria-hidden="true">◌</i> Online & campus</span>
          </div>
        </div>

        <div className="hero-art luxury-hero-art">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-visual-frame">
            <Image src="/stitch/home/classroom-hero-4k.webp" alt="University instructor guiding students through a lesson" fill priority sizes="(max-width: 800px) 100vw, 58vw" />
            <div className="hero-image-shade" aria-hidden="true" />
            <div className="hero-image-label"><span>D8 / LEARNING STUDIO</span><span>01 — 06</span></div>
          </div>
          <div className="hero-glass-note hero-note-top">
            <span className="hero-note-icon" aria-hidden="true">✳</span>
            <span><small>YOUR LEARNING JOURNEY</small><strong>One clear step at a time</strong></span>
          </div>
          <div className="hero-glass-note hero-note-bottom">
            <span className="hero-live-dot" aria-hidden="true" />
            <span><small>LEARN · PRACTISE · GROW</small><strong>A little progress, every day.</strong></span>
          </div>
          <div className="hero-orbit" aria-hidden="true"><span>D8</span><i /></div>
        </div>
      </section>

      <section className="home-proof section-wrap" aria-label="D8 learning experience">
        <span>Designed around the learner</span><i aria-hidden="true" />
        <span>Meaningful practice</span><i aria-hidden="true" />
        <span>Progress you can follow</span><i aria-hidden="true" />
        <span>Support along the way</span>
      </section>

      <section className="motion-section" id="journey" aria-labelledby="motion-title">
        <div className="motion-inner section-wrap">
          <div className="motion-copy">
            <p className="home-eyebrow"><span className="eyebrow-line" /> A closer look at D8</p>
            <h2 id="motion-title">Good learning<br /><em>has a rhythm.</em></h2>
            <p>Clear ideas. Room to try. A little more confidence after every step. Take a moving look at the kind of learning experience we are building.</p>
            <Link href="/about" className="motion-link">Get to know D8 <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="motion-stage" role="img" aria-label="Animated photo sequence of a D8 classroom, an instructor, and a student learning at a desk">
            <div className="motion-scene motion-scene-one"><Image src="/stitch/home/classroom-hero-4k.webp" alt="" fill sizes="(max-width: 760px) 100vw, 56vw" /></div>
            <div className="motion-scene motion-scene-two"><Image src="/stitch/home/classroom-collaboration-4k.webp" alt="" fill sizes="(max-width: 760px) 100vw, 56vw" /></div>
            <div className="motion-scene motion-scene-three"><Image src="/stitch/home/classroom-study-4k.webp" alt="" fill sizes="(max-width: 760px) 100vw, 56vw" /></div>
            <div className="motion-vignette" aria-hidden="true" />
            <div className="motion-corner-mark" aria-hidden="true">D8<span>●</span></div>
            <div className="motion-caption glass-panel">
              <div className="motion-caption-top"><span><i aria-hidden="true" /> LEARNING IN MOTION</span><span>VISUAL PREVIEW</span></div>
              <strong>Curiosity becomes capability.</strong>
              <div className="motion-progress" aria-hidden="true"><i /></div>
            </div>
            <span className="motion-orb motion-orb-one" aria-hidden="true" />
            <span className="motion-orb motion-orb-two" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="section-wrap courses-section luxury-courses" id="courses" aria-labelledby="courses-title">
        <div className="section-heading luxury-section-heading">
          <div>
            <p className="home-eyebrow"><span className="eyebrow-line" /> Find your next step</p>
            <h2 id="courses-title">What would you<br /><em>love to learn?</em></h2>
            <p>Explore a few sample learning paths, then visit the live catalogue for currently published courses.</p>
          </div>
          <Link href="/courses" className="section-link">Browse live catalogue <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="demo-note"><span aria-hidden="true">✳</span><p><strong>Sample content preview</strong> These example courses and teacher profiles are design previews. They are not published courses, and enrolment is available only for courses in the live catalogue.</p></div>
        <div className="goal-list" aria-label="Example learning goals"><span>Get a job</span><span>Improve English</span><span>Learn computer skills</span><span>Prepare for a test</span><span>Start freelancing</span></div>
        <div className="track-grid luxury-track-grid">
          {tracks.map((track) => (
            <article className="track-card luxury-track-card" key={track.title}>
              <div className="track-image luxury-track-image">
                <Image src={track.image} alt={`${track.teacher}, sample instructor portrait`} fill sizes="(max-width: 700px) 92vw, 30vw" />
                <span className="preview-ribbon">Preview</span>
                <span className="track-index">{track.number} / SAMPLE PATH</span>
              </div>
              <div className="track-body">
                <p className="track-teacher">Sample instructor <span>·</span> {track.teacher}</p>
                <h3>{track.title}</h3>
                <p>{track.detail}</p>
                <div className="track-tags">{track.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <Link href="/courses" className="track-link">See published courses <span aria-hidden="true">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="story-section section-wrap luxury-story" aria-labelledby="story-title">
        <div className="story-photo luxury-story-photo">
          <Image src="/stitch/home/image_2.webp" alt="Educator in a calm library setting" fill sizes="(max-width: 800px) 90vw, 40vw" />
          <span className="story-photo-note">A place to focus, grow, and begin again.</span>
        </div>
        <article className="story-card luxury-story-card">
          <p className="home-eyebrow"><span className="eyebrow-line" /> The D8 approach</p>
          <h2 id="story-title">Built for the moment a new idea clicks.</h2>
          <p>D8 Institute brings structured learning and practical guidance together. Take the next step with a clear course path, thoughtful practice, and a learning space designed to help you keep going.</p>
          <div className="story-principles"><span><b>01</b> Purposeful lessons</span><span><b>02</b> Practice that sticks</span><span><b>03</b> A path with direction</span></div>
          <Link className="story-link" href="/about">Discover our approach <span aria-hidden="true">↗</span></Link>
        </article>
      </section>

      <section className="section-wrap teachers-section luxury-teachers" aria-labelledby="teachers-title">
        <div className="section-heading luxury-section-heading">
          <div><p className="home-eyebrow"><span className="eyebrow-line" /> People who help you progress</p><h2 id="teachers-title">Meet your <em>teachers.</em></h2><p>Sample educator cards for the design preview. Open the teacher directory for published profiles.</p></div>
          <Link href="/teachers" className="section-link">Teacher directory <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="teacher-grid luxury-teacher-grid">
          {tracks.map((track, index) => <article className="teacher-card luxury-teacher-card" key={track.teacher}>
            <div className="teacher-image"><Image src={track.image} alt="" fill sizes="(max-width: 700px) 70vw, 24vw" /><span className="teacher-count">0{index + 1}</span></div>
            <div><span className="teacher-sample">SAMPLE PROFILE</span><h3>{track.teacher}</h3><p>{track.title}</p></div>
          </article>)}
        </div>
      </section>

      <section className="section-wrap steps-section luxury-steps" id="how-it-works" aria-labelledby="steps-title">
        <div className="center-heading luxury-center-heading"><p className="home-eyebrow"><span className="eyebrow-line" /> A steady way forward</p><h2 id="steps-title">Your journey, <em>beautifully clear.</em></h2><p>Six simple steps to get started and keep making progress.</p></div>
        <div className="steps-grid luxury-steps-grid">{steps.map(([title, detail], index) => <article className="step-card luxury-step-card" key={title}><span className="step-number">0{index + 1}</span><span className="step-marker" aria-hidden="true">↗</span><h3>{title}</h3><p>{detail}</p></article>)}</div>
      </section>

      <section className="home-cta luxury-cta"><div className="section-wrap cta-inner"><div><p className="home-eyebrow"><span className="eyebrow-line" /> Your next chapter starts here</p><h2>Ready when you are.</h2><p>Take a look around D8 and find a first step that feels right for you.</p></div><Link className="home-button light" href="/courses">Explore D8 Institute <span aria-hidden="true">↗</span></Link><span className="cta-seal" aria-hidden="true">D8<br /><small>LEARN WELL</small></span></div></section>

      <footer className="home-footer luxury-footer"><Link className="home-brand" href="#top"><span className="brand-mark" aria-hidden="true">D8</span><span>{profile.academyName}<small>LEARN WITH PURPOSE</small></span></Link><div className="footer-links"><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/verify">Certificate verification</Link></div><div className="footer-last"><span>Learn with purpose.</span><Link href="/sign-in">Student sign in ↗</Link></div></footer>
    </main>
  );
}
