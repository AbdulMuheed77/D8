import CodeForm from "./code-form";

export const instant = false;

export default async function EnterCodePage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email = "" } = await searchParams;
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" />
    <p className="eyebrow">Email verification</p>
    <h1 className="section-title">Enter your code</h1>
    <p className="text-muted">Enter the one-time code sent to {email || "your email"}.</p>
    <CodeForm email={email} configured={Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)} />
  </section></main>;
}
