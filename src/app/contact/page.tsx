import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { getPublicAcademyProfile, phoneHref, whatsappHref } from "@/lib/academy/public-profile";
import { ContactForm } from "./contact-form";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { Reveal, TextReveal } from "@/components/motion/primitives";

export const metadata = {
  title: "Contact D8 Institute",
  description: "Send D8 Institute a question about getting started or learning support.",
};

export const instant = false;

export default async function ContactPage() {
  await connection();
  const profile = await getPublicAcademyProfile();
  const configuredOptions = [
    profile.publicEmail,
    profile.phone,
    profile.whatsapp,
    profile.campusAddress,
    profile.deskHours,
  ].some(Boolean);

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader academyName={profile.academyName} />
      <main>
        <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <Reveal>
              <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                We&apos;re here to help
              </p>
            </Reveal>
            <TextReveal
              as="h1"
              text="Let's talk about your next step."
              className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
            />
            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-base text-[#65717D] sm:text-lg">
                Ask about courses, study formats, or getting started. We&apos;ll make it easier to find the right place to begin.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1320px] gap-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.25fr_0.75fr]">
          <ContactForm />

          <aside className="h-fit rounded-3xl border border-[#D8D3C8] bg-white p-7 shadow-[0_14px_36px_-18px_rgba(11,27,42,0.12)]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142B40] font-[family-name:var(--font-display)] text-lg text-white">
              D8
            </span>
            <p className="mt-5 mb-1 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
              Contact options
            </p>
            <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A]">
              Choose what works for you.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#65717D]">
              {configuredOptions
                ? `Contact ${profile.academyName} using the confirmed details below.`
                : "Send a message through the form and the academy team will follow up."}
            </p>

            <div className="mt-6 space-y-4">
              {profile.publicEmail && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EFECE4] bg-[#F7F5F0] p-3.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#142B40]" aria-hidden="true" />
                  <div>
                    <strong className="block text-xs text-[#0B1B2A]">Email</strong>
                    <a href={`mailto:${profile.publicEmail}`} className="text-sm text-[#142B40] no-underline hover:underline">
                      {profile.publicEmail}
                    </a>
                  </div>
                </div>
              )}
              {profile.phone && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EFECE4] bg-[#F7F5F0] p-3.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#142B40]" aria-hidden="true" />
                  <div>
                    <strong className="block text-xs text-[#0B1B2A]">Phone</strong>
                    <a href={phoneHref(profile.phone)} className="text-sm text-[#142B40] no-underline hover:underline">
                      {profile.phone}
                    </a>
                  </div>
                </div>
              )}
              {profile.whatsapp && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EFECE4] bg-[#F7F5F0] p-3.5">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#142B40]" aria-hidden="true" />
                  <div>
                    <strong className="block text-xs text-[#0B1B2A]">WhatsApp</strong>
                    <a href={whatsappHref(profile.whatsapp)} target="_blank" rel="noreferrer" className="text-sm text-[#142B40] no-underline hover:underline">
                      {profile.whatsapp}
                    </a>
                  </div>
                </div>
              )}
              {profile.campusAddress && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EFECE4] bg-[#F7F5F0] p-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#142B40]" aria-hidden="true" />
                  <div>
                    <strong className="block text-xs text-[#0B1B2A]">Campus</strong>
                    <p className="m-0 text-sm text-[#65717D]">{profile.campusAddress}</p>
                  </div>
                </div>
              )}
              {profile.deskHours && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EFECE4] bg-[#F7F5F0] p-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#142B40]" aria-hidden="true" />
                  <div>
                    <strong className="block text-xs text-[#0B1B2A]">Desk hours</strong>
                    <p className="m-0 text-sm text-[#65717D]">{profile.deskHours}</p>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/courses"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline hover:text-[#C4A46B]"
            >
              Browse courses instead <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </section>
      </main>
      <SiteFooter profile={profile} />
    </div>
  );
}
