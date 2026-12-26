"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { completeOnboardingAction } from "./actions";

export default function OnboardingForm({ initialName }: { initialName: string }) {
  const [fullName, setFullName] = useState(initialName);
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [learningMode, setLearningMode] = useState<"online" | "campus">("online");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const parsed = onboardingSchema.safeParse({ fullName, whatsapp, city, learningMode });
    if (!parsed.success) { setMessage(parsed.error.issues[0]?.message ?? "Review the details and try again."); return; }
    setBusy(true);
    try {
      const result = await completeOnboardingAction(parsed.data);
      if (!result.ok) throw new Error(result.message);
      router.replace("/waiting"); router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your details were not saved. Please try again.");
    } finally { setBusy(false); }
  }
  return <form className="auth-form mt-5" onSubmit={submit}>
    <label className="field-label" htmlFor="full-name">Full name</label><input className="text-field" id="full-name" name="fullName" autoComplete="name" required maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} />
    <label className="field-label" htmlFor="whatsapp">WhatsApp number</label><input className="text-field" id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" placeholder="+92 300 1234567" required value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
    <label className="field-label" htmlFor="city">City</label><input className="text-field" id="city" name="city" autoComplete="address-level2" required maxLength={100} value={city} onChange={(event) => setCity(event.target.value)} />
    <label className="field-label" htmlFor="learning-mode">Learning preference</label><select className="text-field" id="learning-mode" name="learningMode" value={learningMode} onChange={(event) => setLearningMode(event.target.value as "online" | "campus")}><option value="online">Online</option><option value="campus">Campus</option></select>
    {message && <p className="form-message" role="alert">{message}</p>}
    <button className="button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Submit access request"}</button>
  </form>;
}
