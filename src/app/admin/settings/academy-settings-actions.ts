"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const phonePattern = /^\+?[0-9][0-9 ()-]{7,19}$/;
const settingsSchema = z.object({
  academyName: z.string().trim().min(2).max(100),
  publicEmail: z.string().trim().max(254).refine((value) => !value || z.email().safeParse(value).success, "Enter a valid public email."),
  phone: z.string().trim().max(21).refine((value) => !value || phonePattern.test(value), "Enter a valid phone number or leave it blank."),
  whatsapp: z.string().trim().max(21).refine((value) => !value || phonePattern.test(value), "Enter a valid WhatsApp number or leave it blank."),
  campusAddress: z.string().trim().max(300),
  deskHours: z.string().trim().max(200),
  bankName: z.string().trim().max(120).refine((value) => !value || value.length >= 2, "Enter at least two characters for the bank name."),
  bankAccountTitle: z.string().trim().max(120).refine((value) => !value || value.length >= 2, "Enter at least two characters for the account title."),
  bankIban: z.string().trim().transform((value) => value.replace(/\s/g, "").toUpperCase()).refine((value) => !value || (/^[A-Z0-9]+$/.test(value) && value.length >= 15 && value.length <= 34), "Enter a valid 15–34 character IBAN, or leave it blank."),
  jazzcashAccount: z.string().trim().max(60).refine((value) => !value || value.length >= 6, "Enter at least six characters for the JazzCash account."),
  easypaisaAccount: z.string().trim().max(60).refine((value) => !value || value.length >= 6, "Enter at least six characters for the Easypaisa account."),
  bankTransferEnabled: z.boolean(),
  jazzcashEnabled: z.boolean(),
  easypaisaEnabled: z.boolean(),
  cashAtAcademyEnabled: z.boolean(),
}).superRefine((value, context) => {
  if (value.bankTransferEnabled && (!value.bankName || !value.bankAccountTitle || !value.bankIban)) context.addIssue({ code: "custom", message: "Add the bank name, account title, and IBAN before enabling bank transfer." });
  if (value.jazzcashEnabled && value.jazzcashAccount.length < 6) context.addIssue({ code: "custom", message: "Add a JazzCash account number before enabling JazzCash." });
  if (value.easypaisaEnabled && value.easypaisaAccount.length < 6) context.addIssue({ code: "custom", message: "Add an Easypaisa account number before enabling Easypaisa." });
});

export type AcademySettingsState = { status: "idle" | "saved" | "error"; message: string };

function stringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function updateAcademySettingsAction(_previous: AcademySettingsState, formData: FormData): Promise<AcademySettingsState> {
  const parsed = settingsSchema.safeParse({
    academyName: stringField(formData, "academyName"),
    publicEmail: stringField(formData, "publicEmail"),
    phone: stringField(formData, "phone"),
    whatsapp: stringField(formData, "whatsapp"),
    campusAddress: stringField(formData, "campusAddress"),
    deskHours: stringField(formData, "deskHours"),
    bankName: stringField(formData, "bankName"),
    bankAccountTitle: stringField(formData, "bankAccountTitle"),
    bankIban: stringField(formData, "bankIban"),
    jazzcashAccount: stringField(formData, "jazzcashAccount"),
    easypaisaAccount: stringField(formData, "easypaisaAccount"),
    bankTransferEnabled: formData.get("bankTransferEnabled") === "on",
    jazzcashEnabled: formData.get("jazzcashEnabled") === "on",
    easypaisaEnabled: formData.get("easypaisaEnabled") === "on",
    cashAtAcademyEnabled: formData.get("cashAtAcademyEnabled") === "on",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the academy settings." };

  try {
    const { supabase, profile } = await requireActiveAdmin();
    if (profile.role !== "owner") return { status: "error", message: "Only the academy owner can change these settings." };
    const value = parsed.data;
    const { error } = await supabase.rpc("update_academy_settings", {
      p_academy_name: value.academyName,
      p_public_email: value.publicEmail,
      p_phone: value.phone,
      p_whatsapp: value.whatsapp,
      p_campus_address: value.campusAddress,
      p_desk_hours: value.deskHours,
      p_bank_name: value.bankName,
      p_bank_account_title: value.bankAccountTitle,
      p_bank_iban: value.bankIban,
      p_jazzcash_account: value.jazzcashAccount,
      p_easypaisa_account: value.easypaisaAccount,
      p_bank_transfer_enabled: value.bankTransferEnabled,
      p_jazzcash_enabled: value.jazzcashEnabled,
      p_easypaisa_enabled: value.easypaisaEnabled,
      p_cash_at_academy_enabled: value.cashAtAcademyEnabled,
    });
    if (error) return { status: "error", message: "Settings could not be saved. Check the values and try again." };
    revalidatePath("/admin/settings");
    revalidatePath("/");
    revalidatePath("/contact");
    return { status: "saved", message: "Academy settings saved." };
  } catch {
    return { status: "error", message: "Settings could not be saved. Sign in again and retry." };
  }
}
