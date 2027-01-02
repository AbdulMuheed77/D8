"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
  loading?: boolean;
}) {
  const baseClass = variant === "primary" ? "button-primary d8-btn d8-btn-shimmer" : "button-secondary d8-btn";
  return (
    <button
      className={`${baseClass} inline-flex items-center justify-center gap-2 ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`glass-panel p-6 ${className}`}>{children}</section>;
}

export function SolidCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`solid-panel p-6 ${className}`}>{children}</section>;
}

export function TextField({ label, id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return <label className="field-label" htmlFor={id}>{label}<input id={id} className="text-field mt-2" {...props} /></label>;
}

export function StatusBadge({ children, tone = "success" }: { children: ReactNode; tone?: "success" | "warning" | "danger" }) {
  return <span className={`status status-${tone}`}>{children}</span>;
}

export function EmptyState({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="empty-state" role="status"><span className="empty-state-mark" aria-hidden="true" /><h3>{title}</h3><p>{detail}</p>{action}</div>;
}

type Toast = { id: number; message: string; tone: "success" | "info" | "warning" | "error" };
export function ToastStack({ items, dismiss }: { items: Toast[]; dismiss: (id: number) => void }) {
  return <div className="toast-stack" aria-live="polite" aria-relevant="additions text">{items.map((item) => <div className={`toast toast-${item.tone}`} key={item.id} role={item.tone === "error" ? "alert" : "status"} onMouseEnter={(event) => event.currentTarget.dataset.paused = "true"} onMouseLeave={(event) => event.currentTarget.dataset.paused = "false"}>{item.message}<button type="button" className="toast-dismiss" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}>×</button></div>)}</div>;
}

export function useToasts() {
  const [items, setItems] = useState<Toast[]>([]);
  const add = (message: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 5000);
  };
  return { items, add, dismiss: (id: number) => setItems((current) => current.filter((item) => item.id !== id)) };
}

export function ConfirmDialog({ open, title, detail, confirmLabel = "Confirm", onCancel, onConfirm }: { open: boolean; title: string; detail: string; confirmLabel?: string; onCancel: () => void; onConfirm: () => void }) {
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const first = document.querySelector<HTMLElement>("[role=dialog] button");
    first?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
      if (event.key === "Tab") {
        const dialog = document.querySelector<HTMLElement>("[role=dialog]");
        const controls = [...(dialog?.querySelectorAll<HTMLElement>("button") ?? [])];
        if (controls.length && event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
        else if (controls.length && !event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); previous?.focus(); };
  }, [open, onCancel]);
  if (!open) return null;
  return <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-detail"><p className="eyebrow">Please confirm</p><h2 id="confirm-title">{title}</h2><p id="confirm-detail">{detail}</p><div className="mt-6 flex justify-end gap-3"><Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button><Button type="button" onClick={onConfirm}>{confirmLabel}</Button></div></section></div>;
}

export function AppShell({ children, active = "Overview" }: { children: ReactNode; active?: string }) {
  const links = ["Overview", "My courses", "Exams", "Payments", "Certificates", "Profile"];
  return <div className="app-shell"><aside className="app-sidebar"><a className="brand" href="/dev/ui">D8 Institute <span>Academy</span></a><nav aria-label="Student navigation">{links.map((link) => <a className={active === link ? "nav-item active" : "nav-item"} href={`/dev/ui?preview=${encodeURIComponent(link.toLowerCase().replaceAll(" ", "-"))}`} key={link}>{link}</a>)}</nav><span className="sidebar-role">Student portal preview</span></aside><main className="app-main">{children}</main><nav className="mobile-nav" aria-label="Mobile navigation">{links.slice(0, 5).map((link) => <a className={active === link ? "active" : ""} href={`/dev/ui?preview=${encodeURIComponent(link.toLowerCase().replaceAll(" ", "-"))}`} key={link}>{link}</a>)}</nav></div>;
}

export function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return <div className="table-wrap"><table><thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={`${row[0]}-${index}`}>{row.map((cell, cellIndex) => <td data-label={headers[cellIndex]} key={`${cell}-${cellIndex}`}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
