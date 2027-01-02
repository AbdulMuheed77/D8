import Link from "next/link";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { DeviceResetReviewForm } from "@/app/admin/students/device-reset-review-form";

export const instant = false;

export default async function AdminDeviceResetQueuePage() {
  const { supabase } = await requireActiveAdmin();
  const { data: requests, error } = await supabase.from("device_reset_requests")
    .select("id, user_id, requested_kind, reason, status, created_at")
    .eq("status", "open")
    .order("created_at", { ascending: true })
    .limit(200);
  const userIds = [...new Set((requests ?? []).map((request) => request.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id, full_name, role, status, student_number").in("id", userIds)
    : { data: [] };
  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  return <AdminWorkspaceShell active="device-resets" title="Device resets">
    <div className="admin-detail-breadcrumb">Admin workspace <span>/</span> Device resets</div>
    <section className="admin-section-hero"><div><p className="home-eyebrow">ACCOUNT SECURITY</p><h1>Device reset requests</h1><p>Review reset requests from student, teacher, admin, and owner accounts.</p></div></section>
    <section className="admin-detail-panel">
      <div className="teacher-section-heading"><div><p className="home-eyebrow">REVIEW QUEUE</p><h2>Open requests</h2></div><span className="admin-record-status">{requests?.length ?? 0} open</span></div>
      {error ? <p className="admin-payment-empty" role="alert">Device reset requests could not load. Refresh and retry.</p>
        : !requests?.length ? <p className="admin-payment-empty">No device reset requests are waiting for review.</p>
        : <div className="admin-student-reset-requests">{requests.map((request) => {
          const profile = profileById.get(request.user_id);
          return <article key={request.id}>
            <div><strong>{profile?.full_name || "Account"} · {profile?.role || "account"} · {request.requested_kind}</strong>
              <small>{profile?.student_number ? `${profile.student_number} · ` : ""}{new Date(request.created_at).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })}</small>
              <p>{request.reason}</p>
              <DeviceResetReviewForm requestId={request.id}/>
            </div>
          </article>;
        })}</div>}
    </section>
    <footer className="student-footer"><span>Approving a request revokes the registered device for its requested slot.</span><Link href="/admin">Back to overview</Link></footer>
  </AdminWorkspaceShell>;
}
