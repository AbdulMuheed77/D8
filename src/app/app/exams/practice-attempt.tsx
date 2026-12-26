"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const questions = [
  { prompt: "Which HTML element is best for a page's main navigation?", options: ["<nav>", "<span>", "<small>"], answer: 0 },
  { prompt: "In a two-column CSS Grid, what does 1fr represent?", options: ["One fixed pixel", "A share of available space", "One full viewport"], answer: 1 },
  { prompt: "Which CSS feature can adapt a layout at a chosen screen width?", options: ["A media query", "A title attribute", "A list marker"], answer: 0 },
];

export function PracticeAttempt() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [finished, setFinished] = useState(false);
  const score = useMemo(() => answers.reduce((total, answer, questionIndex) => total + (answer === questions[questionIndex]?.answer ? 1 : 0), 0), [answers]);

  useEffect(() => {
    if (finished) return;
    const timer = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        setFinished(true);
      } else {
        setSecondsLeft(value => value - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [finished, secondsLeft]);

  function restart() {
    setIndex(0);
    setAnswers([]);
    setSecondsLeft(180);
    setFinished(false);
  }

  const clock = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;
  const current = questions[index];

  if (finished) return <section className="attempt-result-card"><span className="attempt-result-symbol">✓</span><p className="home-eyebrow">PRACTICE FINISHED</p><h2>{secondsLeft === 0 ? "Time is up." : "Nice work finishing."}</h2><p>Your local practice score is <strong>{score} / {questions.length}</strong>.</p><p className="attempt-result-detail">This result is only a preview. It has not been saved or added to your exam history.</p><div><button type="button" className="practice-back-button" onClick={restart}>Try again</button><Link className="practice-start-button" href={`/app/exams/sample-exam/result?score=${score}&total=${questions.length}`}>Open result screen</Link></div></section>;

  return <section className="attempt-workspace"><header className="attempt-question-top"><div><span className="attempt-question-count">QUESTION {String(index + 1).padStart(2, "0")} / {questions.length}</span><h2>{current.prompt}</h2></div><div className="attempt-timer"><span>TIME LEFT</span><strong>{clock}</strong></div></header><div className="attempt-progress"><span style={{ width: `${((index + 1) / questions.length) * 100}%` }}/></div><div className="attempt-answer-list" role="group" aria-label="Answer choices">{current.options.map((option,optionIndex)=><button type="button" key={option} aria-pressed={answers[index] === optionIndex} onClick={() => setAnswers(previous => { const next = [...previous]; next[index] = optionIndex; return next; })}><span>{String.fromCharCode(65 + optionIndex)}</span><code>{option}</code>{answers[index] === optionIndex && <b aria-hidden="true">Selected</b>}</button>)}</div><footer className="attempt-controls"><button type="button" className="practice-back-button" disabled={index === 0} onClick={() => setIndex(value => Math.max(0,value - 1))}>Previous</button><span>{answers.filter(answer => answer !== undefined).length} of {questions.length} answered</span>{index < questions.length - 1 ? <button type="button" className="practice-start-button" onClick={() => setIndex(value => Math.min(questions.length - 1,value + 1))}>Next question <span aria-hidden="true">&gt;</span></button> : <button type="button" className="practice-start-button" onClick={() => setFinished(true)}>Finish practice</button>}</footer></section>;
}
