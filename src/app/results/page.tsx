"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, CheckCircle2, FileSearch, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { Reveal, TextReveal } from "@/components/motion/primitives";

export default function ResultsPage() {
  const [candidateId, setCandidateId] = useState("");
  const [message, setMessage] = useState("");

  function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!candidateId.trim()) {
      setMessage("Enter your candidate or student ID to continue.");
      return;
    }
    setMessage(
      "Public result lookup will be available after the results service is connected. Your ID has not been sent or stored.",
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <Reveal>
              <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                Your work deserves to be seen
              </p>
            </Reveal>
            <TextReveal
              as="h1"
              text="Results, made clear."
              className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
            />
            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-base text-[#65717D] sm:text-lg">
                Look up a published assessment result using the ID on your student slip.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1320px] gap-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-3xl border border-[#D8D3C8] bg-white p-7 shadow-[0_14px_36px_-18px_rgba(11,27,42,0.12)] sm:p-10">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#142B40] text-[#C4A46B]">
                <FileSearch className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="m-0 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
                  Result lookup
                </p>
                <h2 className="mt-0.5 mb-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A]">
                  Find your result
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#65717D]">
              Enter the candidate or student ID printed on your exam slip. We&apos;ll show the published result and its verification status.
            </p>

            <form onSubmit={handleLookup} className="mt-6">
              <label htmlFor="candidate-id" className="block text-xs font-bold text-[#0B1B2A]">
                Candidate or student ID
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id="candidate-id"
                  value={candidateId}
                  onChange={(event) => {
                    setCandidateId(event.target.value);
                    setMessage("");
                  }}
                  placeholder="For example, your D8 student ID"
                  className="min-h-12 flex-1 rounded-xl border border-[#D8D3C8] bg-[#F7F5F0] px-4 text-sm text-[#0B1B2A] placeholder:text-[#65717D] focus:border-[#142B40] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="d8-btn d8-btn-primary d8-btn-shimmer inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#142B40] px-7 text-sm font-semibold text-white hover:bg-[#0B1B2A]"
                >
                  Look up result <ArrowRight className="d8-btn-arrow h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
                </button>
              </div>
            </form>

            {message && (
              <p
                role="status"
                className="mt-4 rounded-xl border border-[#D8D3C8] bg-[#F7F5F0] px-4 py-3 text-sm text-[#142B40]"
              >
                {message}
              </p>
            )}

            <p className="mt-5 flex items-center gap-2 text-xs text-[#65717D]">
              <ShieldCheck className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
              Your ID stays in this page until the results service is connected.
            </p>
          </div>

          <aside className="h-fit rounded-3xl border border-[#D8D3C8] bg-[#142B40] p-7 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#C4A46B]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-5 mb-1 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
              Published with care
            </p>
            <h2 className="m-0 font-[family-name:var(--font-display)] text-2xl font-medium text-white">
              Clear status. Verified details.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C8D3DC]">
              When results are connected, this page will show confirmed assessment outcomes and the information needed to check them.
            </p>
            <Link
              href="/courses"
              className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#C4A46B] no-underline hover:underline"
            >
              Explore courses <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
