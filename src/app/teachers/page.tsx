import Image from "next/image";
import Link from "next/link";
import { instructors } from "@/lib/teachers";


export default function TeachersPage() {
  return <main className="teachers-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers" className="current">Teachers</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="teachers-hero"><div className="teachers-width"><p className="home-eyebrow">People who teach</p><h1>Meet your teachers.</h1><p>Learn with instructors who bring care, practice, and clear guidance to every subject.</p><div className="teacher-subject-links"><a href="#teacher-hamza">Technology</a><a href="#teacher-zara">English</a><a href="#teacher-sana">Design & freelancing</a><a href="#teacher-bilal">Test preparation</a></div></div></section>
    <section className="teachers-width teachers-list"><div className="teachers-list-heading"><div><p className="home-eyebrow">A guide for each learning path</p><h2>Learn from practitioners.</h2></div><p>Meet the people supporting D8 Instituteâ€™s current course areas.</p></div><div className="teacher-profile-grid">{instructors.map((teacher,index)=><article className="teacher-profile" id={`teacher-${["zara","hamza","sana","bilal"][index]}`} key={teacher.name}><div className="profile-image"><Image src={teacher.image} alt={teacher.name} fill sizes="(max-width: 700px) 90vw, 40vw"/></div><div className="profile-content"><p className="home-eyebrow">{teacher.focus}</p><h3>{teacher.name}</h3><p className="profile-subject">{teacher.subject}</p><p className="profile-description">{teacher.description}</p><Link href={`/teachers/${teacher.slug}`} className="profile-link">View teacher profile <span aria-hidden="true">â†’</span></Link></div></article>)}</div></section>
    <section className="teacher-method"><div className="teachers-width"><div><p className="home-eyebrow">Learning together</p><h2>Clear explanations.<br/>Useful practice.</h2><p>Good teaching makes it easier to understand a topic, try it out, and ask the next question. Each course page outlines its learning path so you can decide where to begin.</p><Link className="home-button light" href="/courses">Explore courses <span aria-hidden="true">â†’</span></Link></div><div className="method-points"><article><span>01</span><div><h3>Start with the foundations</h3><p>Build understanding before moving to more challenging ideas.</p></div></article><article><span>02</span><div><h3>Practise in context</h3><p>Use examples and activities to connect knowledge with real tasks.</p></div></article><article><span>03</span><div><h3>Keep your progress visible</h3><p>Follow a clear course outline and know what comes next.</p></div></article></div></div></section>
    <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Learn with purpose.</span><Link href="/courses">Browse courses</Link></footer>
  </main>;
}





