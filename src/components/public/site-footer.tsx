import Link from "next/link";
import type { PublicAcademyProfile } from "@/lib/academy/public-profile";

export function SiteFooter({ profile }: { profile?: PublicAcademyProfile }) {
  const academyName = profile?.academyName || "D8 Institute";

  return (
    <footer className="border-t border-[#D8D3C8] bg-[#0B1B2A] text-[#F7F5F0]">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 text-white no-underline">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B40] font-[family-name:var(--font-display)] text-lg font-medium text-white ring-1 ring-[#C4A46B]/50">
                D8
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-medium">
                {academyName}
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#A8B4C0]">
              Structured, practical education designed to build genuine capability across online and Lahore campus pathways.
            </p>
            {(profile?.campusAddress || profile?.deskHours) && (
              <div className="space-y-1 pt-1 text-xs text-[#A8B4C0]">
                {profile.campusAddress && <p className="m-0">{profile.campusAddress}</p>}
                {profile.deskHours && <p className="m-0">{profile.deskHours}</p>}
              </div>
            )}
          </div>

          <div>
            <p className="mb-4 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
              Academy
            </p>
            <ul className="m-0 list-none space-y-2.5 p-0 text-sm">
              <li><Link href="/courses" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Courses</Link></li>
              <li><Link href="/teachers" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Teachers</Link></li>
              <li><Link href="/about" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">About D8</Link></li>
              <li><Link href="/contact" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <p className="mb-4 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
              Verification &amp; Help
            </p>
            <ul className="m-0 list-none space-y-2.5 p-0 text-sm">
              <li><Link href="/results" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Results lookup</Link></li>
              <li><Link href="/verify" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Verify certificate</Link></li>
              <li><Link href="/faqs" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">FAQs</Link></li>
              <li><Link href="/sign-in" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Student portal</Link></li>
            </ul>
          </div>

          <div>
            <p className="mb-4 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
              Policies &amp; Access
            </p>
            <ul className="m-0 list-none space-y-2.5 p-0 text-sm">
              <li><Link href="/privacy" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Privacy policy</Link></li>
              <li><Link href="/terms" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Terms of use</Link></li>
              <li><Link href="/refund-policy" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Refund policy</Link></li>
              <li><Link href="/staff/sign-in" className="d8-underline-link text-[#D4DCE3] no-underline transition-colors hover:text-white">Staff sign in</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A8B4C0] sm:flex-row sm:items-center">
          <span>&copy; 2026 {academyName}. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            {profile?.publicEmail && (
              <a href={`mailto:${profile.publicEmail}`} className="text-[#C4A46B] no-underline hover:underline">
                {profile.publicEmail}
              </a>
            )}
            <span>Education that moves you forward.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
