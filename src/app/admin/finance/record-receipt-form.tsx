"use client";

import { useActionState } from "react";
import { recordReceiptAction, type RecordReceiptState } from "./actions";

type StudentOption = { id: string; student_number: string | null; full_name: string };
const initialState: RecordReceiptState = { status: "idle", message: "" };

export function RecordReceiptForm({ students }: { students: StudentOption[] }) {
  const [state, action, pending] = useActionState(recordReceiptAction, initialState);
  return <section className="admin-payment-panel">
    <div className="admin-payment-panel-heading"><div><p className="home-eyebrow">VERIFIED PAYMENT ENTRY</p><h2>Record a payment received</h2><p>This creates an academy receipt. It does not charge or transfer money.</p></div></div>
    {students.length === 0 ? <p className="admin-payment-empty">A receipt can be recorded after a student account exists.</p> : <form action={action} className="admin-payment-form">
      <label className="admin-payment-wide">Student account<select name="studentId" required defaultValue=""><option value="" disabled>Select a student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.full_name || "Name not provided"}{student.student_number ? ` · ${student.student_number}` : ""}</option>)}</select></label>
      <label>Amount received<input name="amount" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,9})(?:\.[0-9]{1,2})?" placeholder="Enter verified amount"/></label>
      <label>Currency code<input name="currency" required minLength={3} maxLength={3} pattern="[A-Z]{3}" placeholder="Three uppercase letters" autoCapitalize="characters"/></label>
      <label>Payment method<select name="paymentMethod" required defaultValue=""><option value="" disabled>Select a method</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="jazzcash">JazzCash</option><option value="easypaisa">Easypaisa</option><option value="other">Other verified method</option></select></label>
      <label>Date received<input type="date" name="receivedOn" required defaultValue={new Date().toISOString().slice(0, 10)}/></label>
      <label>Course or purpose<input name="courseLabel" maxLength={160} placeholder="Optional, enter confirmed label"/></label>
      <label>Transfer reference<input name="externalReference" maxLength={160} placeholder="Optional reference or receipt note"/></label>
      <label className="admin-payment-wide">Receipt note<textarea name="memo" rows={3} maxLength={1000} placeholder="Optional note shown with the receipt"/></label>
      <div className="admin-payment-wide"><button type="submit" disabled={pending}>{pending ? "Recording receipt…" : "Record verified payment"}</button>{state.message && <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "form-error" : "form-success"}>{state.message}{state.receiptNumber ? ` Receipt ${state.receiptNumber}.` : ""}</p>}</div>
    </form>}
  </section>;
}
