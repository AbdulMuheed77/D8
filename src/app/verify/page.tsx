"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, Award, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { Reveal, TextReveal } from "@/components/motion/primitives";

export default function VerifyCertificatePage() {
  const [certificateCode, setCertificateCode] = useState("");
  const [message, setMessage] = useState("");

  function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!certificateCode.trim()) {
      setMessage("Enter the certificate code printed on the certificate.");
      return;
    }
    setMessage(
      "Certificate verification will be available after the verification service is connected. Your code has not been sent or stored.",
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
                A credential you can check
              </p>
            </Reveal>
            <TextReveal
              as="h1"
              text="Verify a certificate."
              className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
            />
            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-base text-[#65717D] sm:text-lg">
                Confirm that a D8 Institute certificate is genuine using the code printed on it.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1320px] gap-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.2fr_0.8fr]">
          <article className="rounded-3xl border border-[#D8D3C8] bg-white p-7 shadow-[0_14px_36px_-18px_rgba(11,27,42,0.12)] sm:p-10">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C4A46B] bg-[#142B40] font-[family-name:var(--font-display)] text-lg text-white">
                D8
              </span>
              <div>
                <p className="m-0 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
                  Certificate check
                </p>
                <h2 className="mt-0.5 mb-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A]">
                  Enter certificate code
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#65717D]">
              Type the full certificate code exactly as it appears. Once verification is connected, this page will confirm the record and show its published details.
            </p>

            <form onSubmit={handleVerify} className="mt-6">
              <label htmlFor="certificate-code" className="block text-xs font-bold text-[#0B1B2A]">
                Certificate code
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id="certificate-code"
                  value={certificateCode}
                  onChange={(event) => {
                    setCertificateCode(event.target.value);
                    setMessage("");
                  }}
                  placeholder="For example, D8-CERT-2026-00001"
                  autoComplete="off"
                  className="min-h-12 flex-1 rounded-xl border border-[#D8D3C8] bg-[#F7F5F0] px-4 font-[family-name:var(--font-mono)] text-sm text-[#0B1B2A] placeholder:font-[family-name:var(--font-interface)] placeholder:text-[#65717D] focus:border-[#142B40] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="d8-btn d8-btn-primary d8-btn-shimmer inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#142B40] px-7 text-sm font-semibold text-white hover:bg-[#0B1B2A]"
                >
                  Verify certificate <ArrowRight className="d8-btn-arrow h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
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
              Your code stays in this page until verification is connected.
            </p>
          </article>

          <aside className="rounded-3xl border border-[#D8D3C8] bg-[#142B40] p-7 text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#C4A46B]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-5 mb-1 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
              For employers and institutions
            </p>
            <h2 className="m-0 font-[family-name:var(--font-display)] text-2xl font-medium text-white">
              Check the details with confidence.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C8D3DC]">
              Use the certificate code to confirm the award against D8 Institute&apos;s official record when the verification service is live.
            </p>
            <Link
              href="/verify/preview"
              className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#C4A46B] no-underline hover:underline"
            >
              Result detail preview <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
