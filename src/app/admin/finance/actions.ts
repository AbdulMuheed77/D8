"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const recordReceiptSchema = z.object({
  studentId: z.string().uuid("Choose a student account."),
  amount: z.string().trim().regex(/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/, "Enter a positive amount with up to two decimal places.").refine((value) => Number(value) > 0, "Amount must be greater than zero."),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Enter a three-letter currency code in uppercase."),
  paymentMethod: z.enum(["cash", "bank_transfer", "jazzcash", "easypaisa", "other"]),
  receivedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date the payment was received."),
  externalReference: z.string().trim().max(160, "Reference must be 160 characters or fewer."),
  courseLabel: z.string().trim().max(160, "Course label must be 160 characters or fewer."),
  memo: z.string().trim().max(1000, "Note must be 1,000 characters or fewer."),
});

export type RecordReceiptState = { status: "idle" | "saved" | "error"; message: string; receiptNumber?: string };

export async function recordReceiptAction(_previous: RecordReceiptState, formData: FormData): Promise<RecordReceiptState> {
  const parsed = recordReceiptSchema.safeParse({
    studentId: formData.get("studentId"),
    amount: formData.get("amount"),
    currency: formData.get("currency"),
    paymentMethod: formData.get("paymentMethod"),
    receivedOn: formData.get("receivedOn"),
    externalReference: formData.get("externalReference") ?? "",
    courseLabel: formData.get("courseLabel") ?? "",
    memo: formData.get("memo") ?? "",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the receipt details." };
  if (parsed.data.receivedOn > new Date().toISOString().slice(0, 10)) {
    return { status: "error", message: "The received date cannot be in the future." };
  }

  try {
    const { supabase } = await requireActiveAdmin();
    const { data, error } = await supabase.from("payment_receipts").insert({
      student_id: parsed.data.studentId,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      payment_method: parsed.data.paymentMethod,
      received_on: parsed.data.receivedOn,
      external_reference: parsed.data.externalReference || null,
      course_label: parsed.data.courseLabel || null,
      memo: parsed.data.memo || null,
    }).select("id, receipt_number").single();
    if (error || !data) return { status: "error", message: "Receipt was not recorded. Confirm the student and retry." };
    for (const path of ["/admin", "/admin/payments", "/admin/receipts", "/app/payments"]) revalidatePath(path);
    return { status: "saved", message: "Verified payment recorded and receipt created.", receiptNumber: data.receipt_number };
  } catch {
    return { status: "error", message: "Receipt was not recorded. Sign in again and retry." };
  }
}
