import Link from "next/link";

export default function SessionMovedPage() {
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Account session</p>
    <h1 className="section-title">Your session moved to another device</h1>
    <p className="text-muted">Only one device can use your account at a time. Sign in here again if you intended to move your session.</p>
    <Link className="button-primary inline-flex items-center no-underline" href="/sign-in">Sign in on this device</Link>
  </section></main>;
}
