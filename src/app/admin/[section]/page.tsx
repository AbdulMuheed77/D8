import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { StudentDirectory } from "@/app/admin/students/student-directory";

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

  return <AdminWorkspaceShell active={section} title={screen.title}><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - live {screen.title.toLowerCase()} data and admin actions are not connected.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">{screen.eyebrow}</p><h1>{screen.heading}</h1><p>{screen.description}</p></div><span className="admin-welcome-mark"><PortalIcon name={screen.icon}/></span></section><section className="admin-section-status-grid"><article><span>Record source</span><strong>Not connected</strong></article><article><span>Live records</span><strong>Unavailable</strong></article><article><span>Admin actions</span><strong>Disabled</strong></article></section><section className="admin-record-empty"><span className="admin-record-empty-icon"><PortalIcon name={screen.icon}/></span><div><span className="admin-record-status">NO CONNECTED RECORDS</span><h2>{screen.empty}</h2><p>{screen.note}</p>{section === "students" && <Link className="admin-record-link" href="/admin/students/preview">Open student detail preview <span aria-hidden="true">&gt;</span></Link>}{section === "payments" && <Link className="admin-record-link" href="/admin/receipts">Review receipt records <span aria-hidden="true">&gt;</span></Link>}{section === "receipts" && <Link className="admin-record-link" href="/admin/payments">Go to payment approvals <span aria-hidden="true">&gt;</span></Link>}{section === "receipts" && <Link className="admin-record-link" href="/preview/payments/cash-receipt">Cash receipt screen preview <span aria-hidden="true">&gt;</span></Link>}{section === "exams" && <Link className="admin-record-link" href="/admin/exams/preview">Open exam detail preview <span aria-hidden="true">&gt;</span></Link>}</div></section><section className="admin-records-note"><span>i</span><p>Only authorized admin or owner accounts can access this workspace when Supabase authentication is configured.</p></section><footer className="student-footer"><span>No {screen.title.toLowerCase()} records were created, reviewed, or changed.</span><Link href="/admin">Back to admin overview</Link></footer></AdminWorkspaceShell>;
}
