import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { popupPreviews } from "@/lib/popup-previews";

export function generateStaticParams() {
  return popupPreviews.map((popup) => ({ type: popup.slug }));
}

export const instant = false;

export default function PopupPreviewPage({ params }: { params: Promise<{ type: string }> }) {
  return <Suspense fallback={<div className="popup-preview-loading">Loading message preview...</div>}><PopupPreviewContent params={params}/></Suspense>;
}

async function PopupPreviewContent({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const index = popupPreviews.findIndex((popup) => popup.slug === type);
  const popup = popupPreviews[index];
  if (!popup) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();
  const previous = popupPreviews[(index + popupPreviews.length - 1) % popupPreviews.length];
  const next = popupPreviews[(index + 1) % popupPreviews.length];

  return <main className={`popup-preview-page popup-tone-${popup.tone}`}><div className="popup-demo-backdrop" aria-hidden="true"><div className="popup-demo-page"><span/><b/><b/><i/><i/><div><span/><span/><span/></div></div></div><header className="popup-preview-topbar"><Link href="/admin/website">&lt; Website content</Link><span>Popup design preview</span><span>{index + 1} / {popupPreviews.length}</span></header><section className="popup-preview-dialog" role="dialog" aria-labelledby="popup-preview-title" aria-describedby="popup-preview-description"><Link className="popup-preview-close" href="/admin/website" aria-label="Close preview">Close</Link><span className="popup-preview-icon"><PortalIcon name={popup.icon}/></span><span className="popup-preview-kind">{popup.kind}</span><h1 id="popup-preview-title">{popup.title}</h1><p id="popup-preview-description">{popup.body}</p><Link className="home-button primary popup-preview-action" href={popup.href}>{popup.action} <span aria-hidden="true">&gt;</span></Link><p className="popup-preview-disclaimer">Sample only. This message is not scheduled, sent, or saved.</p></section><nav className="popup-preview-nav" aria-label="Popup design previews"><Link href={`/preview/popups/${previous.slug}`}>Previous design</Link><Link href="/admin/website">All message previews</Link><Link href={`/preview/popups/${next.slug}`}>Next design</Link></nav></main>;
}
