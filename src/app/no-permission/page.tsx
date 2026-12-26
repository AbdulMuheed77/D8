import Link from "next/link";

export default function NoPermissionPage() {
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Access control</p>
    <h1 className="section-title">You do not have access to this page</h1>
    <p className="text-muted">Your account role does not permit this route. If you believe this is incorrect, contact the academy owner.</p>
    <Link className="button-secondary inline-flex items-center no-underline" href="/sign-in">Return to sign-in</Link>
  </section></main>;
}
