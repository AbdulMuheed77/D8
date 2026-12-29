import Link from "next/link";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";

type AuditRow = {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
};

export const instant = false;

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  if (!configured) {
    return <AdminWorkspaceShell active="activity" title="Activity"><ActivityPreview/></AdminWorkspaceShell>;
  }

  const admin = await requireActiveAdmin();
  const { data, count, error } = await admin.supabase
    .from("audit_log")
    .select("id, action, entity_type, entity_id, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(100);

  const entries = (data ?? []) as AuditRow[];
  const filtered = query
    ? entries.filter((entry) => `${entry.action} ${entry.entity_type} ${entry.entity_id ?? ""}`.toLowerCase().includes(query.toLowerCase()))
    : entries;

  return <AdminWorkspaceShell active="activity" title="Activity">
    <section className="admin-section-hero"><div><p className="home-eyebrow">ACCOUNTABILITY</p><h1>Activity log</h1><p>Recent recorded administrative changes. Sensitive detail payloads are not displayed here.</p></div><span className="admin-welcome-mark"><PortalIcon name="overview"/></span></section>
    <section className="admin-section-status-grid" aria-label="Activity log summary"><article><span>Records matched</span><strong>{error ? "Unavailable" : filtered.length}</strong></article><article><span>Total recorded</span><strong>{error ? "Unavailable" : count ?? 0}</strong></article><article><span>Signed in as</span><strong>{admin.profile.full_name || "Owner / admin"}</strong></article></section>
    {error ? <section className="admin-record-empty" role="alert"><span className="admin-record-empty-icon"><PortalIcon name="overview"/></span><div><span className="admin-record-status">LOAD ERROR</span><h2>Activity could not be loaded.</h2><p>The protected audit query failed. Reload this page to retry. No changes were made.</p><Link className="admin-record-link" href="/admin/activity">Retry activity log <span aria-hidden="true">&gt;</span></Link></div></section> : <>
      <form className="admin-activity-filter" action="/admin/activity" method="get"><label htmlFor="activity-search">Search recent activity</label><div><input id="activity-search" name="q" type="search" maxLength={80} placeholder="Action, record type, or record ID" defaultValue={query}/><button type="submit">Search</button>{query && <Link href="/admin/activity">Clear</Link>}</div><p>Search covers the latest 100 records. Timestamps are shown in Pakistan Standard Time.</p></form>
      {filtered.length ? <div className="admin-activity-table-wrap"><table className="admin-activity-table"><caption>Latest administrative activity</caption><thead><tr><th scope="col">Action</th><th scope="col">Record</th><th scope="col">Reference</th><th scope="col">Time (PKT)</th></tr></thead><tbody>{filtered.map((entry) => <tr key={entry.id}><td><strong>{entry.action.replaceAll("_", " ")}</strong></td><td>{entry.entity_type}</td><td><span className="admin-activity-reference">{entry.entity_id ?? "—"}</span></td><td><time dateTime={entry.created_at}>{new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(new Date(entry.created_at))}</time></td></tr>)}</tbody></table></div> : <section className="admin-record-empty"><span className="admin-record-empty-icon"><PortalIcon name="overview"/></span><div><span className="admin-record-status">{query ? "NO MATCHES" : "NO ACTIVITY"}</span><h2>{query ? "No recent activity matches that search." : "No administrative activity has been recorded yet."}</h2><p>{query ? "Try a shorter action, record type, or reference." : "Approved, rejected, published, and other audited changes will appear here."}</p></div></section>}
      <footer className="student-footer"><span>Showing {filtered.length} of the latest {Math.min(count ?? 0, 100)} records{count && count > 100 ? ` · ${count - 100} older records are outside this view` : ""}.</span><Link href="/admin">Back to admin overview</Link></footer>
    </>}
  </AdminWorkspaceShell>;
}

function ActivityPreview() {
  return <><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Preview mode</strong> - connect Supabase to read the protected activity log.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">ACCOUNTABILITY</p><h1>Activity log</h1><p>Recent recorded administrative changes.</p></div><span className="admin-welcome-mark"><PortalIcon name="overview"/></span></section><section className="admin-record-empty"><span className="admin-record-empty-icon"><PortalIcon name="overview"/></span><div><span className="admin-record-status">NOT CONNECTED</span><h2>Audit records are unavailable in preview mode.</h2><p>No activity has been claimed or shown as live.</p></div></section></>;
}
