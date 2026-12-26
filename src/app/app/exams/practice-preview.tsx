"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const questions = [
  { prompt: "Which HTML element is best for a page's main navigation?", options: ["<nav>", "<span>", "<small>"], answer: 0 },
  { prompt: "In a two-column CSS Grid, what does 1fr represent?", options: ["One fixed pixel", "A share of available space", "One full viewport"], answer: 1 },
  { prompt: "Which CSS feature can adapt a layout at a chosen screen width?", options: ["A media query", "A title attribute", "A list marker"], answer: 0 },
];

export function PracticePreview() {
  const [mode, setMode] = useState<"intro" | "rules" | "attempt" | "result">("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const score = useMemo(() => answers.reduce((total, answer, questionIndex) => total + (answer === questions[questionIndex]?.answer ? 1 : 0), 0), [answers]);

  useEffect(() => {
    if (mode !== "attempt") return;
    const timer = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setMode("result");
        setSecondsLeft(0);
      } else {
        setSecondsLeft(remaining => remaining - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [mode, secondsLeft]);

  function startAttempt() {
    setIndex(0);
    setAnswers([]);
    setSecondsLeft(180);
    setMode("attempt");
  }

  const current = questions[index];
  const clock = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return <section className="practice-preview" aria-labelledby="practice-title">
    <div className="practice-preview-head"><div><p className="home-eyebrow">INTERACTIVE DEMO</p><h2 id="practice-title">Try a practice exam</h2><p>This example lets you try the exam controls without affecting your student account.</p></div><span className="practice-demo-badge">Not a real exam</span></div>
    {mode === "intro" && <div className="practice-intro-row"><div className="practice-intro-icon">P</div><div><strong>Web foundations quick check</strong><p>3 sample questions · 3 minute demo timer · result stays on this page</p></div><Link className="practice-start-button" href="/app/exams/sample-exam">View rules <span aria-hidden="true">&gt;</span></Link></div>}
    {mode === "rules" && <div className="practice-rules"><h3>Before you begin</h3><ul><li>This is a practice preview using sample questions.</li><li>Your answers and score are not saved or sent anywhere.</li><li>The demo timer runs for three minutes and submits when time ends.</li></ul><div><button type="button" className="practice-back-button" onClick={() => setMode("intro")}>Back</button><button type="button" className="practice-start-button" onClick={startAttempt}>Start practice <span aria-hidden="true">&gt;</span></button></div></div>}
    {mode === "attempt" && current && <div className="practice-attempt"><div className="practice-attempt-top"><span>Question {String(index + 1).padStart(2, "0")} of {questions.length}</span><span className="practice-clock">Time left {clock}</span></div><div className="practice-progress"><span style={{ width: `${((index + 1) / questions.length) * 100}%` }}/></div><h3>{current.prompt}</h3><div className="practice-options">{current.options.map((option,optionIndex)=><button type="button" key={option} aria-pressed={answers[index] === optionIndex} onClick={() => setAnswers(previous => { const next = [...previous]; next[index] = optionIndex; return next; })}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}</button>)}</div><div className="practice-question-actions"><button type="button" className="practice-back-button" disabled={index === 0} onClick={() => setIndex(value => Math.max(0,value - 1))}>Previous</button>{index < questions.length - 1 ? <button type="button" className="practice-start-button" onClick={() => setIndex(value => Math.min(questions.length - 1,value + 1))}>Next question <span aria-hidden="true">&gt;</span></button> : <button type="button" className="practice-start-button" onClick={() => setMode("result")}>Finish practice</button>}</div></div>}
    {mode === "result" && <div className="practice-result"><span className="practice-result-mark">✓</span><p className="home-eyebrow">PRACTICE COMPLETE</p><h3>You got {score} of {questions.length} correct.</h3><p>This is a local demo result only. It has not been saved to an account.</p><button type="button" className="practice-start-button" onClick={() => setMode("intro")}>Try again</button></div>}
  </section>;
}
