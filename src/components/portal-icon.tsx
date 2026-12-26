import type { ReactNode } from "react";

type PortalIconName = "overview" | "courses" | "exams" | "certificates" | "payments" | "profile" | "announcements" | "feedback" | "assistant";

const paths: Record<PortalIconName, ReactNode> = {
  overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"/></>,
  courses: <><path d="M4 5.5c3.1-.9 5.7-.4 8 1.3v12c-2.3-1.7-4.9-2.2-8-1.3z"/><path d="M20 5.5c-3.1-.9-5.7-.4-8 1.3v12c2.3-1.7 4.9-2.2 8-1.3z"/></>,
  exams: <><path d="m7 12 3.2 3.2L17.5 8"/><circle cx="12" cy="12" r="9"/></>,
  certificates: <><circle cx="12" cy="8.5" r="5.5"/><path d="m8.5 13-1 7 4.5-2.4 4.5 2.4-1-7"/></>,
  payments: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/></>,
  profile: <><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.4 3-5 7-5s6.3 1.6 7 5"/></>,
  announcements: <><path d="M5 10v4h3l8 4V6l-8 4z"/><path d="M8 14l1 5h3l-1.5-4.2M19 9c1 1.7 1 4.3 0 6"/></>,
  feedback: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/></>,
  assistant: <><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4.1"/></>,
};

export function PortalIcon({ name, className = "" }: { name: PortalIconName; className?: string }) {
  return <svg className={`portal-icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
