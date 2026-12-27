import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (process.env.NODE_ENV === "production") throw new Error("Demo user seeding is disabled in production.");
if (!url || !serviceKey) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.");
const parsedUrl = new URL(url);
if (!["localhost", "127.0.0.1", "::1"].includes(parsedUrl.hostname)) throw new Error("Demo users can only be seeded into a localhost Supabase project.");

const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
const accounts = [
  { email: "demo.pending@example.test", name: "Demo Pending Student", role: "student", status: "pending", number: "QG-STU-2026-90001" },
  { email: "demo.active@example.test", name: "Demo Active Student", role: "student", status: "active", number: "QG-STU-2026-90002" },
  { email: "demo.paused@example.test", name: "Demo Paused Student", role: "student", status: "paused", number: "QG-STU-2026-90003" },
  { email: "demo.teacher@example.test", name: "Demo Teacher", role: "teacher", status: "active" },
  { email: "demo.admin@example.test", name: "Demo Admin", role: "admin", status: "active" },
  { email: "demo.owner@example.test", name: "Demo Owner", role: "owner", status: "active" },
];
const password = "D8InstituteLocal!2026";
const { data: listed, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
if (listError) throw listError;

for (const account of accounts) {
  let user = listed.users.find((candidate) => candidate.email === account.email);
  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({ email: account.email, password, email_confirm: true, user_metadata: { full_name: account.name } });
    if (error) throw error;
    user = data.user;
  } else {
    const { error } = await supabase.auth.admin.updateUserById(user.id, { password, email_confirm: true, user_metadata: { full_name: account.name } });
    if (error) throw error;
  }
  const onboarded = account.status !== "pending" || account.role === "student";
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: account.name,
    role: account.role,
    status: account.status,
    student_number: account.number ?? null,
    is_onboarded: onboarded,
    onboarded_at: onboarded ? new Date().toISOString() : null,
    is_demo: true,
  });
  if (error) throw error;
  console.log(`Seeded ${account.role} (${account.status}): ${account.email}`);
}

console.log("Local-only demo accounts are ready. Shared password: D8InstituteLocal!2026");
