import CodeForm from "@/app/sign-in/code/code-form";

export const instant = false;

export default async function StaffCodePage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email = "" } = await searchParams;
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Staff portal</p>
    <h1 className="section-title">Verify your invited email</h1>
    <p className="text-muted">Enter the one-time code sent to {email || "your email"}.</p>
    <CodeForm email={email} configured={Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)} staffMode />
  </section></main>;
}
