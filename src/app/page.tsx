import Link from "next/link";

const tokens = [
  ["Ink", "#0E2A2B", "Primary text"],
  ["Deep teal", "#07403F", "Primary action"],
  ["Petrol teal", "#0B6E6B", "Links and progress"],
  ["Turmeric", "#F5B81C", "Bookmark ribbon only"],
  ["Mist", "#EAF3F0", "Canvas"],
  ["Pistachio", "#CFE6D8", "Ambient field"],
  ["Pale sky", "#D5E8F2", "Ambient field"],
  ["White", "#FFFFFF", "Forms and reading"],
];

export default function UiKitPage() {
  return (
    <main className="min-h-screen px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">QalamGah Academy · Phase 1</p>
            <h1 className="display-title mt-3">A calmer way to learn.</h1>
            <p className="mt-3 max-w-2xl text-muted">The shared visual foundation: botanical teals, morning mist, crisp reading surfaces, and one bookmark ribbon marking the next step.</p>
          </div>
          <span className="bookmark-ribbon" aria-label="Next step" />
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <article className="glass-panel p-6 sm:p-8">
            <p className="eyebrow">Buttons and chips</p>
            <h2 className="section-title mt-2">Clear, tactile actions</h2>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button className="button-primary" type="button">Explore courses</button>
              <button className="button-secondary" type="button">View outline</button>
              <button className="chip" type="button" aria-pressed="true">Career growth</button>
              <button className="chip" type="button" aria-pressed="false">Matric</button>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <label className="field-label">Search courses
                <input className="text-field mt-2" type="search" placeholder="Try web development" />
              </label>
              <label className="field-label">Email address
                <input className="text-field mt-2" type="email" placeholder="you@example.com" />
              </label>
            </div>
          </article>

          <article className="solid-panel p-6 sm:p-8">
            <p className="eyebrow">Solid reading surface</p>
            <h2 className="section-title mt-2">Built for focus</h2>
            <p className="mt-4 text-muted">Forms, tables, long reading blocks, and exam questions stay on white for legible contrast. The course fee is presented as a database-backed value once the catalogue is connected.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="status status-success">Active</span>
              <span className="status status-warning">Under review</span>
              <span className="status status-danger">Needs attention</span>
            </div>
          </article>
        </section>

        <section className="mt-8 glass-panel p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Color tokens</p><h2 className="section-title mt-2">Morning mist palette</h2></div>
            <p className="text-sm text-muted">Exact values from the supplied design system</p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tokens.map(([name, color, use]) => <div className="token-card" key={name}>
              <span className="token-swatch" style={{ backgroundColor: color }} />
              <strong>{name}</strong><code>{color}</code><small>{use}</small>
            </div>)}
          </div>
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-2">
          <article className="glass-panel p-6 sm:p-8">
            <p className="eyebrow">Course card</p>
            <div className="mt-4 flex items-start justify-between gap-4"><div><h2 className="section-title">Full-Stack Web Development</h2><p className="mt-2 text-muted">Build practical skills with a guided course path.</p></div><span className="course-mark" aria-hidden="true">Q</span></div>
            <div className="mt-6 flex items-center justify-between border-t border-teal-900/10 pt-4"><span className="text-sm text-muted">Published outline · 8 chapters</span><button className="button-primary" type="button">View course</button></div>
          </article>
          <article className="glass-panel p-6 sm:p-8">
            <p className="eyebrow">States</p><h2 className="section-title mt-2">Helpful feedback</h2>
            <div className="mt-5 space-y-3">
              <div className="state-row"><span className="state-dot state-dot-live" />Live exam window <span className="ml-auto font-mono text-sm">00:05:00</span></div>
              <div className="state-row"><span className="state-dot state-dot-good" />Your changes are saved after confirmation</div>
              <div className="state-row"><span className="state-dot state-dot-warn" />Payment is waiting for review</div>
            </div>
          </article>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <article className="night glass-panel p-6 sm:p-8">
            <p className="eyebrow">Night theme</p><h2 className="section-title mt-2">A quieter evening palette</h2>
            <p className="mt-3 text-muted">The same hierarchy and contrast roles carry through the night theme.</p>
            <button className="button-primary mt-5" type="button">Continue learning</button>
          </article>
          <article className="glass-panel p-6 sm:p-8" dir="rtl" lang="ur">
            <p className="eyebrow" dir="ltr">Urdu typography</p><h2 className="section-title mt-2" style={{ fontFamily: "'Noto Nastaliq Urdu', serif", lineHeight: 1.9 }}>سیکھنے کا نیا سفر</h2>
            <p className="mt-3" style={{ fontFamily: "'Noto Nastaliq Urdu', serif", lineHeight: 2 }}>اپنی رفتار سے سیکھیں اور ہر قدم پر اپنی پیش رفت دیکھیں۔</p>
            <button className="button-primary mt-5" type="button">مزید جانیں</button>
          </article>
        </section>

        <footer className="py-10 text-center text-sm text-muted">QalamGah Academy · Design system preview · <Link href="/dev/ui" className="text-link">Open /dev/ui</Link></footer>
      </div>
    </main>
  );
}
