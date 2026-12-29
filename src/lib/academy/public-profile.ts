import { createServerSupabaseClient } from "@/lib/supabase/server";

export type PublicAcademyProfile = {
  academyName: string;
  publicEmail: string | null;
  phone: string | null;
  whatsapp: string | null;
  campusAddress: string | null;
  deskHours: string | null;
};

const fallback: PublicAcademyProfile = {
  academyName: "D8 Institute",
  publicEmail: null,
  phone: null,
  whatsapp: null,
  campusAddress: null,
  deskHours: null,
};

export async function getPublicAcademyProfile(): Promise<PublicAcademyProfile> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("academy_public_profile")
      .select("academy_name, public_email, phone, whatsapp, campus_address, desk_hours")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return fallback;
    return {
      academyName: data.academy_name || fallback.academyName,
      publicEmail: data.public_email,
      phone: data.phone,
      whatsapp: data.whatsapp,
      campusAddress: data.campus_address,
      deskHours: data.desk_hours,
    };
  } catch {
    return fallback;
  }
}

export function phoneHref(value: string): string {
  return `tel:${value.replace(/[^+\d]/g, "")}`;
}

export function whatsappHref(value: string): string {
  return `https://wa.me/${value.replace(/\D/g, "")}`;
}
