import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1320px] flex-1 items-center justify-center px-4 py-20 sm:px-8">
        <div className="max-w-lg rounded-3xl border border-[#D8D3C8] bg-white p-10 text-center shadow-[0_20px_48px_-20px_rgba(11,27,42,0.16)]">
          <p className="m-0 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
            404 &middot; Page not found
          </p>
          <h1 className="mt-3 mb-2 font-[family-name:var(--font-display)] text-4xl font-medium text-[#0B1B2A]">
            This page could not be found.
          </h1>
          <p className="text-sm leading-relaxed text-[#65717D]">
            The link may have moved or is no longer available. Return to the homepage or browse published courses.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="d8-btn d8-btn-primary d8-btn-shimmer inline-flex min-h-11 items-center gap-2 rounded-full bg-[#142B40] px-6 text-sm font-semibold text-white no-underline hover:bg-[#0B1B2A]"
            >
              Return home <ArrowRight className="d8-btn-arrow h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
            </Link>
            <Link
              href="/courses"
              className="d8-btn d8-btn-secondary inline-flex min-h-11 items-center rounded-full border border-[#D8D3C8] bg-[#F7F5F0] px-6 text-sm font-semibold text-[#142B40] no-underline hover:border-[#142B40]"
            >
              Browse courses
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
