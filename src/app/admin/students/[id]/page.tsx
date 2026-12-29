import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { StudentReviewForm } from "../student-review-form";
import { DeviceResetReviewForm } from "../device-reset-review-form";

export const instant = false;

export default function AdminStudentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading student details...</div>}><AdminStudentDetailsContent params={params}/></Suspense>;
}

async function AdminStudentDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const { supabase } = await requireActiveAdmin();
  const { data: student, error } = await supabase.from("profiles")
    .select("id, student_number, full_name, whatsapp, city, learning_mode, role, status, status_reason, is_onboarded, onboarded_at, created_at, updated_at")
    .eq("id", id).eq("role", "student").maybeSingle();
  if (error || !student) notFound();
  const [{ data: devices }, { data: resetRequests }, { data: receipts }] = await Promise.all([
    supabase.from("devices").select("id, kind, label, platform, browser, last_seen_at, revoked_at").eq("user_id", id).order("last_seen_at", { ascending: false }),
    supabase.from("device_reset_requests").select("id, requested_kind, reason, status, review_note, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(20),
    supabase.from("payment_receipts").select("id, receipt_number, amount, currency, payment_method, course_label, received_on").eq("student_id", id).order("received_on", { ascending: false }).limit(100),
  ]);

  return <AdminWorkspaceShell active="students" title="Student details">
    <div className="admin-content"><div className="admin-detail-breadcrumb"><Link href="/admin/students">Students</Link><span>/</span>{student.student_number || "Student account"}</div>
      <section className="admin-student-detail-hero"><span className="admin-student-avatar"><PortalIcon name="profile"/></span><div><p className="home-eyebrow">STUDENT RECORD</p><h1>{student.full_name || "Name not provided"}</h1><p>{student.student_number || "Student number not assigned"} · Joined {new Date(student.created_at).toLocaleDateString()}</p></div><span className={`admin-account-status is-${student.status}`}>{student.status}</span></section>
      <div className="admin-student-detail-grid"><section className="admin-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">ACCOUNT INFORMATION</p><h2>Profile details</h2></div></div><dl className="admin-student-detail-list"><div><dt>Student number</dt><dd>{student.student_number || "Not assigned"}</dd></div><div><dt>WhatsApp</dt><dd>{student.whatsapp || "Not provided"}</dd></div><div><dt>City</dt><dd>{student.city || "Not provided"}</dd></div><div><dt>Learning mode</dt><dd>{student.learning_mode || "Not selected"}</dd></div><div><dt>Onboarding</dt><dd>{student.is_onboarded ? `Complete${student.onboarded_at ? ` · ${new Date(student.onboarded_at).toLocaleDateString()}` : ""}` : "Incomplete"}</dd></div><div><dt>Last profile update</dt><dd>{new Date(student.updated_at).toLocaleDateString()}</dd></div></dl></section>
        <section className="admin-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">ACCOUNT ACCESS</p><h2>Review status</h2></div></div>{student.status_reason && <p className="admin-current-reason"><strong>Previous review</strong><br/>{student.status_reason}</p>}<StudentReviewForm studentId={student.id} currentStatus={student.status}/></section>
      </div>
      <section className="admin-detail-panel admin-student-device-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">DEVICE SECURITY</p><h2>Registered devices</h2></div><span>{devices?.length ?? 0} records</span></div>{devices?.length ? <div className="admin-student-table-wrap"><table className="admin-student-table"><thead><tr><th>Device</th><th>Kind</th><th>Browser</th><th>Last active</th><th>State</th></tr></thead><tbody>{devices.map((device) => <tr key={device.id}><td>{device.label}<small>{device.platform}</small></td><td>{device.kind}</td><td>{device.browser}</td><td>{new Date(device.last_seen_at).toLocaleString()}</td><td>{device.revoked_at ? "Revoked" : "Registered"}</td></tr>)}</tbody></table></div> : <p>No registered devices.</p>}
        <div className="admin-student-reset-requests"><h3>Device reset requests</h3>{resetRequests?.length ? resetRequests.map((request) => <article key={request.id}><div><strong>{request.requested_kind} · {request.status}</strong><small>{new Date(request.created_at).toLocaleString()}</small><p>{request.reason}</p>{request.review_note && <p>Review note: {request.review_note}</p>}{request.status === "open" && <DeviceResetReviewForm requestId={request.id}/>}</div></article>) : <p>No device reset requests.</p>}</div>
      </section>
      <section className="admin-detail-panel admin-student-device-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">PAYMENT HISTORY</p><h2>Verified receipts</h2></div><Link href="/admin/receipts">Receipt register <span aria-hidden="true">&gt;</span></Link></div>{receipts?.length ? <div className="admin-student-table-wrap"><table className="admin-student-table"><thead><tr><th>Receipt</th><th>Purpose</th><th>Amount</th><th>Method</th><th>Date</th></tr></thead><tbody>{receipts.map((receipt) => <tr key={receipt.id}><td><strong>{receipt.receipt_number}</strong></td><td>{receipt.course_label || "General payment"}</td><td><strong>{receipt.currency} {receipt.amount}</strong></td><td>{receipt.payment_method.replaceAll("_", " ")}</td><td>{receipt.received_on}</td></tr>)}</tbody></table></div> : <p>No verified receipts for this student.</p>}</section>
      <footer className="student-footer"><span>Verified receipts appear in this student record. Course enrolments and assessment history are pending.</span><Link href="/admin/students">Back to students</Link></footer>
    </div>
  </AdminWorkspaceShell>;
}
