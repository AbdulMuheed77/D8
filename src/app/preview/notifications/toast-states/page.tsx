import Link from "next/link";
import { ToastPreview } from "../toast-preview";

export default function ToastStatesPreviewPage() {
  return <main className="toast-states-page"><header className="toast-states-header"><Link href="/app" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><span>SHARED UI · NOTIFICATION PREVIEW</span><Link href="/app">Exit preview <span aria-hidden="true">&gt;</span></Link></header><div className="toast-states-width"><div className="toast-states-kicker"><span>FOUR MESSAGE TYPES</span><span>PREVIEW ONLY</span></div><section className="toast-states-intro"><span className="toast-states-mark">✓</span><div><p className="home-eyebrow">TOAST NOTIFICATIONS</p><h1>Small updates, clearly shown.</h1><p>Success, info, warning, and error notices share one consistent layout and can be dismissed.</p></div></section><ToastPreview/><footer className="toast-states-footer"><span>Sample notices are not saved or sent.</span><Link href="/app">Back to student portal</Link></footer></div></main>;
}
