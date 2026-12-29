"use client";

import { useActionState } from "react";
import { updateAcademySettingsAction, type AcademySettingsState } from "./academy-settings-actions";

type PublicProfile = {
  academy_name: string;
  public_email: string | null;
  phone: string | null;
  whatsapp: string | null;
  campus_address: string | null;
  desk_hours: string | null;
  updated_at: string;
};

type PaymentSettings = {
  bank_name: string | null;
  bank_account_title: string | null;
  bank_iban: string | null;
  jazzcash_account: string | null;
  easypaisa_account: string | null;
  bank_transfer_enabled: boolean;
  jazzcash_enabled: boolean;
  easypaisa_enabled: boolean;
  cash_at_academy_enabled: boolean;
  updated_at: string;
};

const initialState: AcademySettingsState = { status: "idle", message: "" };

export function AcademySettingsForm({ profile, payment }: { profile: PublicProfile; payment: PaymentSettings }) {
  const [state, action, pending] = useActionState(updateAcademySettingsAction, initialState);
  return <form action={action} className="academy-settings-form">
    <section className="academy-settings-group" aria-labelledby="academy-public-settings-title"><div><p className="home-eyebrow">PUBLIC ACADEMY PROFILE</p><h3 id="academy-public-settings-title">Contact and location</h3><p>Only fields here are designed for display to website visitors.</p></div>
      <div className="academy-settings-fields"><label>Academy name<input name="academyName" required minLength={2} maxLength={100} defaultValue={profile.academy_name}/></label><label>Public email<input type="email" name="publicEmail" maxLength={254} autoComplete="email" defaultValue={profile.public_email ?? ""} placeholder="Leave blank until confirmed"/></label><label>Phone<input type="tel" name="phone" maxLength={21} autoComplete="tel" defaultValue={profile.phone ?? ""} placeholder="Leave blank until confirmed"/></label><label>WhatsApp<input type="tel" name="whatsapp" maxLength={21} autoComplete="tel" defaultValue={profile.whatsapp ?? ""} placeholder="Include country code, such as +92"/></label><label className="academy-settings-wide">Campus address<textarea name="campusAddress" maxLength={300} rows={2} defaultValue={profile.campus_address ?? ""} placeholder="Leave blank until confirmed"/></label><label className="academy-settings-wide">Desk hours<input name="deskHours" maxLength={200} defaultValue={profile.desk_hours ?? ""} placeholder="Leave blank until confirmed"/></label></div>
    </section>
    <section className="academy-settings-group" aria-labelledby="academy-payment-settings-title"><div><p className="home-eyebrow">PRIVATE PAYMENT CONFIGURATION</p><h3 id="academy-payment-settings-title">Accepted manual payments</h3><p>Transfer account details are visible only to the academy owner. A method stays disabled until its required account details are complete.</p></div>
      <div className="academy-settings-fields"><label>Bank name<input name="bankName" maxLength={120} autoComplete="off" defaultValue={payment.bank_name ?? ""}/></label><label>Account title<input name="bankAccountTitle" maxLength={120} autoComplete="off" defaultValue={payment.bank_account_title ?? ""}/></label><label className="academy-settings-wide">IBAN<input name="bankIban" maxLength={40} autoComplete="off" defaultValue={payment.bank_iban ?? ""} placeholder="Enter IBAN only if confirmed"/></label><label>JazzCash account<input name="jazzcashAccount" maxLength={60} autoComplete="off" defaultValue={payment.jazzcash_account ?? ""}/></label><label>Easypaisa account<input name="easypaisaAccount" maxLength={60} autoComplete="off" defaultValue={payment.easypaisa_account ?? ""}/></label></div>
      <fieldset className="academy-payment-toggles"><legend>Enable payment methods</legend><label><input type="checkbox" name="bankTransferEnabled" defaultChecked={payment.bank_transfer_enabled}/> Bank transfer</label><label><input type="checkbox" name="jazzcashEnabled" defaultChecked={payment.jazzcash_enabled}/> JazzCash</label><label><input type="checkbox" name="easypaisaEnabled" defaultChecked={payment.easypaisa_enabled}/> Easypaisa</label><label><input type="checkbox" name="cashAtAcademyEnabled" defaultChecked={payment.cash_at_academy_enabled}/> Cash at academy</label></fieldset>
    </section>
    <button className="home-button home-button-primary" type="submit" disabled={pending}>{pending ? "Saving settings…" : "Save academy settings"}</button>
    {state.message && <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "form-error" : "form-success"}>{state.message}</p>}
  </form>;
}
