import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";

const learningScreens = [
  { slug: "assistant-chat", title: "Full-page study assistant", group: "AI assistant" },
  { slug: "assistant-floating", title: "Floating assistant window", group: "AI assistant" },
  { slug: "assistant-no-answer", title: "Answer unavailable state", group: "AI assistant" },
  { slug: "lesson-cinema", title: "Cinema lesson player", group: "Lesson player" },
  { slug: "lesson-hidden", title: "Lesson access state", group: "Lesson player" },
];

export function generateStaticParams() {
  return learningScreens.map(({ slug }) => ({ screen: slug }));
}

export const instant = false;

export default function LearningPreviewPage({ params }: { params: Promise<{ screen: string }> }) {
  return <Suspense fallback={<main className="learning-preview-loading">Loading learning screen...</main>}><LearningPreviewContent params={params}/></Suspense>;
}

async function LearningPreviewContent({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  const index = learningScreens.findIndex((item) => item.slug === screen);
  const current = learningScreens[index];
  if (!current) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveStudent();
  const previous = learningScreens[(index + learningScreens.length - 1) % learningScreens.length];
  const next = learningScreens[(index + 1) % learningScreens.length];

  return <main className={`learning-preview-page ${screen.startsWith("lesson-") ? "learning-preview-player" : ""}`}>
    <header className="learning-preview-header"><Link href="/app" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><span>{current.group} · design preview</span><Link href={screen.startsWith("lesson-") ? "/app/courses" : "/app/assistant"}>Exit preview <span aria-hidden="true">&gt;</span></Link></header>
    <div className="learning-preview-width">
      <div className="learning-preview-kicker"><span>{current.group.toUpperCase()}</span><span>{index + 1} / {learningScreens.length}</span></div>
      <div className="learning-preview-notice"><span aria-hidden="true">i</span><p><strong>Preview only</strong> — AI replies, lesson video, access checks, and saved progress are not connected.</p></div>

      {screen === "assistant-chat" && <section className="learning-chat-screen"><div className="learning-chat-intro"><span className="learning-chat-orb"><PortalIcon name="assistant"/></span><p className="home-eyebrow">YOUR STUDY COMPANION</p><h1>What are you learning today?</h1><p>Ask for a study plan or help thinking through a course topic. This sample will not generate an answer.</p></div><div className="learning-chat-panel"><div className="learning-chat-panel-head"><span className="assistant-message-mark">D</span><div><strong>D8 Institute assistant</strong><small>Preview mode · replies unavailable</small></div><span className="assistant-live-mark"><i/>Offline</span></div><div className="learning-chat-empty"><span>Start with a topic or a goal.</span><div><button type="button" disabled>Help me plan a study session</button><button type="button" disabled>Explain a course concept</button><button type="button" disabled>Prepare for an exam</button></div></div><div className="learning-chat-input"><span>Message the assistant</span><button type="button" disabled aria-label="Send message">↑</button></div></div></section>}

      {screen === "assistant-floating" && <section className="learning-floating-stage"><div className="learning-fake-dashboard" aria-hidden="true"><span/><b/><div><i/><i/><i/></div><em/><em/></div><section className="learning-floating-window"><div className="learning-floating-head"><span className="assistant-message-mark">D</span><div><strong>Study assistant</strong><small>Preview only</small></div><button type="button" disabled aria-label="Close assistant">×</button></div><div className="learning-floating-body"><p className="learning-assistant-bubble">Hi! I can help with study planning and course topics once the assistant is connected.</p><span className="learning-floating-hint">Try asking about a lesson</span></div><div className="learning-floating-compose"><span>Write a question...</span><button type="button" disabled aria-label="Send question">↑</button></div></section><div className="learning-floating-trigger"><PortalIcon name="assistant"/><span>Assistant</span></div></section>}

      {screen === "assistant-no-answer" && <section className="learning-no-answer"><div className="learning-question"><span className="learning-question-avatar">S</span><div><span>YOUR QUESTION · SAMPLE</span><p>How do I connect these ideas to my course project?</p></div></div><div className="learning-answer-state"><span className="learning-answer-icon"><PortalIcon name="assistant"/></span><div><span className="payment-choice-badge">ANSWER UNAVAILABLE</span><h1>I can’t answer that yet.</h1><p>The assistant service and course knowledge sources are not connected. Check your course notes or ask your instructor for guidance.</p><div><Link href="/app/courses">Open my courses <span aria-hidden="true">&gt;</span></Link><Link href="/contact">Contact support <span aria-hidden="true">&gt;</span></Link></div></div></div><div className="learning-no-answer-foot">No AI request was sent and no answer was generated.</div></section>}

      {screen === "lesson-cinema" && <section className="learning-cinema"><div className="learning-cinema-top"><Link href="/app/courses/full-stack-web-foundations">&lt; Back to course</Link><span>CHAPTER 01 · LESSON PREVIEW</span><span className="learning-cinema-mode">CINEMA MODE</span></div><div className="learning-cinema-player"><span className="learning-cinema-logo">D</span><div className="learning-cinema-center"><span className="learning-cinema-play">▶</span><h1>Semantic layouts and responsive grids</h1><p>Video playback is unavailable in this preview.</p></div><div className="learning-cinema-controls"><span>00:00</span><i/><span>--:--</span><button type="button" disabled aria-label="Fullscreen">⛶</button></div></div><div className="learning-cinema-bottom"><span><b/> Course lesson · no progress saved</span><Link href="/app/courses/full-stack-web-foundations">View lesson outline <span aria-hidden="true">&gt;</span></Link></div></section>}

      {screen === "lesson-hidden" && <section className="learning-hidden-card"><div className="learning-hidden-art"><div className="learning-hidden-window"><span/><span/><span/><b>▣</b><i/></div></div><div className="learning-hidden-copy"><span className="payment-choice-badge">LESSON CONTENT UNAVAILABLE</span><h1>This lesson is not available here.</h1><p>Lesson content appears after course access is confirmed. This preview has no video, transcript, or saved progress.</p><div className="learning-hidden-details"><span><strong>Course access</strong> Not connected</span><span><strong>Lesson resources</strong> Unavailable</span><span><strong>Progress</strong> Not saved</span></div><Link href="/app/courses/full-stack-web-foundations">Return to course path <span aria-hidden="true">&gt;</span></Link></div></section>}

      <nav className="learning-preview-nav" aria-label="Learning design previews"><Link href={`/preview/learning/${previous.slug}`}>&lt; {previous.title}</Link><Link href={screen.startsWith("lesson-") ? "/app/courses" : "/app/assistant"}>{screen.startsWith("lesson-") ? "Lesson player" : "Assistant overview"}</Link><Link href={`/preview/learning/${next.slug}`}>{next.title} &gt;</Link></nav>
    </div>
  </main>;
}
