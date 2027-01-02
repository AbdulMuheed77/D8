"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react";

const primaryLinks = [
  { href: "/courses", label: "Courses" },
  { href: "/teachers", label: "Teachers" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const exploreLinks = [
  { href: "/results", label: "Results Lookup", note: "Check published assessment outcomes" },
  { href: "/verify", label: "Verify Certificate", note: "Validate an academy credential code" },
  { href: "/faqs", label: "FAQs", note: "Common questions about learning at D8" },
  { href: "/privacy", label: "Privacy Policy", note: "How student data is handled" },
];

const THEME_CHANGE_EVENT = "d8-theme-change";

function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

function getThemeSnapshot() {
  return document.documentElement.dataset.d8Theme === "dark";
}

function getServerThemeSnapshot() {
  return false;
}

export function SiteHeader({ academyName = "D8 Institute" }: { academyName?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const darkTheme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("d8-theme");
    const useDarkTheme = savedTheme === "dark";
    document.documentElement.dataset.d8Theme = useDarkTheme ? "dark" : "light";
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = () => {
    const nextTheme = darkTheme ? "light" : "dark";
    document.documentElement.dataset.d8Theme = nextTheme;
    window.localStorage.setItem("d8-theme", nextTheme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setDropdownOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-[#D8D3C8]/80 bg-[#F7F5F0]/90 shadow-[0_8px_30px_-12px_rgba(11,27,42,0.14)] backdrop-blur-xl"
          : "border-b border-[#D8D3C8]/50 bg-[#F7F5F0]/75 backdrop-blur-md"
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1320px] items-center justify-between gap-6 px-4 transition-all duration-300 sm:px-8 ${
          scrolled ? "h-16" : "h-18"
        }`}
      >
        <Link
          href="/"
          className="group flex items-center gap-3 text-[#0B1B2A] no-underline"
          aria-label={`${academyName} home`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B40] font-[family-name:var(--font-display)] text-lg font-medium text-white shadow-sm ring-1 ring-[#C4A46B]/40 transition-transform duration-300 group-hover:scale-105">
            D8
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-[#0B1B2A]">
              {academyName}
            </span>
            <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#65717D] uppercase">
              Academy &middot; Lahore &amp; Online
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {primaryLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-4 py-2 text-sm font-medium no-underline transition-colors ${
                  active ? "text-[#142B40]" : "text-[#65717D] hover:text-[#0B1B2A]"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[#C4A46B]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}

          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-[#65717D] transition-colors hover:text-[#0B1B2A]"
            >
              Resources
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-full right-0 mt-2 w-72 rounded-2xl border border-[#D8D3C8] bg-white p-2 shadow-[0_20px_48px_-16px_rgba(11,27,42,0.2)]"
                >
                  {exploreLinks.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setDropdownOpen(false)}
                      className="flex flex-col gap-0.5 rounded-xl px-3.5 py-2.5 no-underline transition-colors hover:bg-[#F7F5F0]"
                    >
                      <span className="text-sm font-semibold text-[#0B1B2A]">{sub.label}</span>
                      <span className="text-xs text-[#65717D]">{sub.note}</span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${darkTheme ? "light" : "dark"} theme`}
            title={`Switch to ${darkTheme ? "light" : "dark"} theme`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8D3C8] bg-white text-[#142B40] transition-colors hover:border-[#C4A46B] hover:bg-[#F7F5F0]"
          >
            {darkTheme ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <Link
            href="/sign-in"
            className="d8-btn d8-btn-primary d8-btn-shimmer group hidden items-center gap-2 rounded-full bg-[#142B40] px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-sm hover:bg-[#0B1B2A] sm:inline-flex"
          >
            <span>Student sign in</span>
            <ArrowUpRight
              className="d8-btn-arrow h-4 w-4 text-[#C4A46B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="d8-btn flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D3C8] bg-white text-[#0B1B2A] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#D8D3C8] bg-white lg:hidden"
          >
            <nav className="mx-auto flex max-w-[1320px] flex-col gap-1 px-4 py-4 sm:px-8" aria-label="Mobile navigation">
              {[...primaryLinks, ...exploreLinks].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold no-underline transition-colors ${
                    pathname === item.href
                      ? "bg-[#F7F5F0] text-[#142B40]"
                      : "text-[#0B1B2A] hover:bg-[#F7F5F0]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/sign-in"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#142B40] px-4 py-3 text-sm font-semibold text-white no-underline"
              >
                Student sign in
                <ArrowUpRight className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
