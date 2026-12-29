import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { StudentDirectory } from "@/app/admin/students/student-directory";
import { RecordReceiptForm } from "@/app/admin/finance/record-receipt-form";
import { CreateExamForm } from "@/app/admin/exams/exam-forms";

const screens = {
  students: { title: "Students", heading: "Student accounts", eyebrow: "STUDENT ACCESS", icon: "profile" as const, description: "Review learner access and account status.", empty: "No student records are connected.", note: "Student names, access status, and course assignments are not available in this preview." },
  payments: { title: "Payments", heading: "Payment approvals", eyebrow: "FINANCE WORKSPACE", icon: "payments" as const, description: "Review confirmed charges and payment status.", empty: "No payment submissions are available.", note: "No real charges, payment screenshots, or approval decisions are available here." },
  receipts: { title: "Receipts", heading: "Receipt records", eyebrow: "FINANCE WORKSPACE", icon: "certificates" as const, description: "Find receipts created for verified payments.", empty: "No receipt records are connected.", note: "Receipt references and downloadable files will appear after verified payments are connected." },
  exams: { title: "Exams", heading: "Assessment management", eyebrow: "ASSESSMENT WORKSPACE", icon: "exams" as const, description: "Review exam setup, schedules, and results.", empty: "No admin exam records are available.", note: "Assessment setup and publication remain unavailable until exam records are connected." },
};

export function generateStaticParams() {
  return Object.keys(screens).map((section) => ({ section }));
}

export const instant = false;

export default function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading admin workspace...</div>}><AdminSectionContent params={params}/></Suspense>;
}

async function AdminSectionContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const screen = screens[section as keyof typeof screens];
  if (!screen) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const admin = configured ? await requireActiveAdmin() : null;
  if (section === "students" && admin) {
    const { data } = await admin.supabase.from("profiles")
      .select("id, student_number, full_name, city, learning_mode, status, is_onboarded, created_at")
      .eq("role", "student").order("created_at", { ascending: false }).limit(200);
    return <AdminWorkspaceShell active="students" title="Students"><StudentDirectory students={data ?? []}/></AdminWorkspaceShell>;
  }
  if ((section === "payments" || section === "receipts") && admin) {
    const [{ data: receiptRows, error: receiptError }, { data: studentRows }] = await Promise.all([
      admin.supabase.from("payment_receipts")
        .select("id, receipt_number, student_id, amount, currency, payment_method, external_reference, course_label, received_on, created_at")
        .order("created_at", { ascending: false }).limit(200),
      section === "payments"
        ? admin.supabase.from("profiles").select("id, student_number, full_name").eq("role", "student").order("full_name").limit(500)
        : Promise.resolve({ data: [] }),
    ]);
    const receipts = receiptRows ?? [];
    const studentsById = new Map((studentRows ?? []).map((student) => [student.id, student]));
    const title = section === "payments" ? "Payments" : "Receipts";
    return <AdminWorkspaceShell active={section} title={title}>
      <section className="admin-section-hero"><div><p className="home-eyebrow">FINANCE WORKSPACE</p><h1>{section === "payments" ? "Verified payment records" : "Receipt register"}</h1><p>Records here confirm payments already received by the academy. No money is charged or transferred by this workspace.</p></div></section>
      <section className="admin-section-status-grid" aria-label="Receipt totals"><article><span>Receipts recorded</span><strong>{receiptError ? "Unavailable" : receipts.length}</strong></article><article><span>Payment processing</span><strong>Manual verification</strong></article><article><span>Online charges</span><strong>Disabled</strong></article></section>
      {section === "payments" && <RecordReceiptForm students={studentRows ?? []}/>}
      <section className="admin-payment-panel"><div className="admin-payment-panel-heading"><div><p className="home-eyebrow">SAVED RECORDS</p><h2>{section === "payments" ? "Recent verified payments" : "Receipt register"}</h2><p>Up to 200 latest records are shown. Receipt records cannot be edited or deleted from the app.</p></div>{section === "receipts" && <Link href="/admin/payments">Record a verified payment <span aria-hidden="true">&gt;</span></Link>}</div>
        {receiptError ? <p className="admin-payment-empty" role="alert">Receipt records could not load. Refresh and retry.</p> : receipts.length === 0 ? <p className="admin-payment-empty">No verified payment receipts have been recorded.</p> : <div className="admin-student-table-wrap"><table className="admin-student-table admin-payment-table"><thead><tr><th>Receipt</th><th>Student</th><th>Amount</th><th>Method</th><th>Purpose</th><th>Received</th></tr></thead><tbody>{receipts.map((receipt) => { const student = studentsById.get(receipt.student_id); return <tr key={receipt.id}><td><strong>{receipt.receipt_number}</strong><small>{receipt.external_reference || "No transfer reference"}</small></td><td><strong>{student?.full_name || "Student account"}</strong><small>{student?.student_number || receipt.student_id}</small></td><td><strong>{receipt.currency} {receipt.amount}</strong></td><td>{receipt.payment_method.replaceAll("_", " ")}</td><td>{receipt.course_label || "General payment"}</td><td>{receipt.received_on}</td></tr>; })}</tbody></table></div>}
      </section>
      <footer className="student-footer"><span>Only authenticated admins and owners can record or view all payment receipts.</span><Link href="/admin">Back to overview</Link></footer>
    </AdminWorkspaceShell>;
  }
  if (section === "exams" && admin) {
    const { data: exams, error } = await admin.supabase.from("academy_exams")
      .select("id, title, status, schedule_note, total_marks, updated_at")
      .order("updated_at", { ascending: false }).limit(200);
    return <AdminWorkspaceShell active="exams" title="Exams">
      <section className="admin-section-hero"><div><p className="home-eyebrow">ASSESSMENT WORKSPACE</p><h1>Exams and results</h1><p>Create an exam notice, confirm its student-facing schedule, and record verified scores after the exam.</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section>
      <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Manual assessment records</strong> - question authoring, timed attempts, and automated scoring are not connected.</p></div>
      <CreateExamForm/>
      <section className="admin-payment-panel"><div className="admin-payment-panel-heading"><div><p className="home-eyebrow">SAVED ASSESSMENTS</p><h2>Recent exams</h2><p>Drafts are visible to admins. Scheduled and completed exams appear in active student accounts.</p></div></div>
        {error ? <p className="admin-payment-empty" role="alert">Exam records could not load. Refresh and retry.</p> : !exams?.length ? <p className="admin-payment-empty">No exam records have been created.</p> : <div className="admin-student-table-wrap"><table className="admin-student-table admin-payment-table"><thead><tr><th>Exam</th><th>Status</th><th>Schedule</th><th>Total marks</th><th>Actions</th></tr></thead><tbody>{exams.map((exam) => <tr key={exam.id}><td><strong>{exam.title}</strong></td><td><span className={`admin-account-status is-${exam.status === "completed" ? "active" : exam.status === "archived" ? "rejected" : "pending"}`}>{exam.status}</span></td><td>{exam.schedule_note || "Not scheduled"}</td><td>{exam.total_marks}</td><td><Link href={`/admin/exams/${exam.id}`}>Details</Link><small><Link href={`/admin/exams/${exam.id}/results`}>Results</Link></small></td></tr>)}</tbody></table></div>}
      </section>
      <footer className="student-footer"><span>Only admin-entered scores can be published from this workspace.</span><Link href="/admin">Back to overview</Link></footer>
    </AdminWorkspaceShell>;
  }

  return <AdminWorkspaceShell active={section} title={screen.title}><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - live {screen.title.toLowerCase()} data and admin actions are not connected.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">{screen.eyebrow}</p><h1>{screen.heading}</h1><p>{screen.description}</p></div><span className="admin-welcome-mark"><PortalIcon name={screen.icon}/></span></section><section className="admin-section-status-grid"><article><span>Record source</span><strong>Not connected</strong></article><article><span>Live records</span><strong>Unavailable</strong></article><article><span>Admin actions</span><strong>Disabled</strong></article></section><section className="admin-record-empty"><span className="admin-record-empty-icon"><PortalIcon name={screen.icon}/></span><div><span className="admin-record-status">NO CONNECTED RECORDS</span><h2>{screen.empty}</h2><p>{screen.note}</p>{section === "students" && <Link className="admin-record-link" href="/admin/students/preview">Open student detail preview <span aria-hidden="true">&gt;</span></Link>}{section === "payments" && <Link className="admin-record-link" href="/admin/receipts">Review receipt records <span aria-hidden="true">&gt;</span></Link>}{section === "receipts" && <Link className="admin-record-link" href="/admin/payments">Go to payment approvals <span aria-hidden="true">&gt;</span></Link>}{section === "receipts" && <Link className="admin-record-link" href="/preview/payments/cash-receipt">Cash receipt screen preview <span aria-hidden="true">&gt;</span></Link>}{section === "exams" && <Link className="admin-record-link" href="/admin/exams/preview">Open exam detail preview <span aria-hidden="true">&gt;</span></Link>}</div></section><section className="admin-records-note"><span>i</span><p>Only authorized admin or owner accounts can access this workspace when Supabase authentication is configured.</p></section><footer className="student-footer"><span>No {screen.title.toLowerCase()} records were created, reviewed, or changed.</span><Link href="/admin">Back to admin overview</Link></footer></AdminWorkspaceShell>;
}
