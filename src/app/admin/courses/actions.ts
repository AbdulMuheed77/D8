"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

export type CourseActionState = { status: "idle" | "saved" | "error"; message: string; id?: string };
const initialError = (message: string): CourseActionState => ({ status: "error", message });

const courseSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the URL."),
  description: z.string().trim().max(4000),
  subject: z.string().trim().min(2).max(80),
  durationLabel: z.string().trim().max(80),
  deliveryMode: z.enum(["online", "campus", "hybrid"]),
  level: z.string().trim().max(80),
  teacherName: z.string().trim().max(120),
  price: z.string().trim().regex(/^(?:|0|[1-9]\d{0,7})$/, "Enter a whole PKR amount, or leave it blank."),
  status: z.enum(["draft", "published"]),
});

export async function createAcademyCourseAction(_state: CourseActionState, formData: FormData): Promise<CourseActionState> {
  const parsed = courseSchema.safeParse({
    title: formData.get("title"), slug: formData.get("slug"), description: formData.get("description"),
    subject: formData.get("subject"), durationLabel: formData.get("durationLabel"),
    deliveryMode: formData.get("deliveryMode"), level: formData.get("level"), teacherName: formData.get("teacherName"),
    price: formData.get("price"), status: formData.get("status"),
  });
  if (!parsed.success) return initialError(parsed.error.issues[0]?.message ?? "Review the course details.");
  try {
    const { supabase, user } = await requireActiveAdmin();
    const { data, error } = await supabase.from("academy_courses").insert({
      title: parsed.data.title, slug: parsed.data.slug, description: parsed.data.description,
      subject: parsed.data.subject, duration_label: parsed.data.durationLabel,
      delivery_mode: parsed.data.deliveryMode, level: parsed.data.level, teacher_name: parsed.data.teacherName,
      price_pkr: parsed.data.price === "" ? null : Number(parsed.data.price), status: parsed.data.status, created_by: user.id,
    }).select("id").single();
    if (error || !data) return initialError(error?.code === "23505" ? "That course URL already exists." : "Course could not be saved. Check access and try again.");
    revalidatePath("/admin/courses");
    revalidatePath("/courses");
    revalidatePath("/app/courses");
    return { status: "saved", message: parsed.data.status === "published" ? "Course published." : "Draft course created.", id: data.id };
  } catch {
    return initialError("Course could not be saved. Sign in again and retry.");
  }
}

export async function updateAcademyCourseStatusAction(_state: CourseActionState, formData: FormData): Promise<CourseActionState> {
  const parsed = z.object({ id: z.string().uuid(), status: z.enum(["draft", "published", "archived"]) }).safeParse({ id: formData.get("id"), status: formData.get("status") });
  if (!parsed.success) return initialError("Choose a valid course status.");
  try {
    const { supabase } = await requireActiveAdmin();
    const { error } = await supabase.from("academy_courses").update({ status: parsed.data.status }).eq("id", parsed.data.id);
    if (error) return initialError("Course status could not be saved.");
    revalidatePath("/admin/courses");
    revalidatePath(`/admin/courses/${parsed.data.id}`);
    revalidatePath("/app/courses");
    revalidatePath("/courses");
    return { status: "saved", message: `Course is ${parsed.data.status}.` };
  } catch { return initialError("Course status could not be saved. Sign in again and retry."); }
}

const chapterSchema = z.object({ courseId: z.string().uuid(), title: z.string().trim().min(2).max(180), description: z.string().trim().max(2000) });
export async function createAcademyChapterAction(_state: CourseActionState, formData: FormData): Promise<CourseActionState> {
  const parsed = chapterSchema.safeParse({ courseId: formData.get("courseId"), title: formData.get("title"), description: formData.get("description") });
  if (!parsed.success) return initialError(parsed.error.issues[0]?.message ?? "Review the chapter details.");
  try {
    const { supabase } = await requireActiveAdmin();
    const { data: last } = await supabase.from("academy_chapters").select("position").eq("course_id", parsed.data.courseId).order("position", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("academy_chapters").insert({ course_id: parsed.data.courseId, title: parsed.data.title, description: parsed.data.description, position: (last?.position ?? 0) + 1 });
    if (error) return initialError("Chapter could not be added. Check the course and try again.");
    revalidatePath(`/admin/courses/${parsed.data.courseId}`);
    revalidatePath("/app/courses");
    return { status: "saved", message: "Chapter added." };
  } catch { return initialError("Chapter could not be added. Sign in again and retry."); }
}

const lectureSchema = z.object({ chapterId: z.string().uuid(), title: z.string().trim().min(2).max(180), description: z.string().trim().max(4000), duration: z.string().trim().regex(/^(?:|[1-9]\d{0,3})$/, "Enter lesson minutes from 1 to 360 minutes, or leave blank."), isPreview: z.boolean() });
export async function createAcademyLectureAction(_state: CourseActionState, formData: FormData): Promise<CourseActionState> {
  const parsed = lectureSchema.safeParse({ chapterId: formData.get("chapterId"), title: formData.get("title"), description: formData.get("description"), duration: formData.get("duration"), isPreview: formData.get("isPreview") === "on" });
  if (!parsed.success) return initialError(parsed.error.issues[0]?.message ?? "Review the lesson details.");
  const minutes = parsed.data.duration === "" ? null : Number(parsed.data.duration);
  if (minutes !== null && (minutes < 1 || minutes > 360)) return initialError("Lesson duration must be between 1 and 360 minutes.");
  try {
    const { supabase, user } = await requireActiveAdmin();
    const { data: last } = await supabase.from("academy_lectures").select("position").eq("chapter_id", parsed.data.chapterId).order("position", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("academy_lectures").insert({ chapter_id: parsed.data.chapterId, title: parsed.data.title, description: parsed.data.description, position: (last?.position ?? 0) + 1, duration_seconds: minutes === null ? null : minutes * 60, is_preview: parsed.data.isPreview, created_by: user.id });
    if (error) return initialError("Lesson could not be added. Check the chapter and try again.");
    revalidatePath("/admin/courses", "layout");
    return { status: "saved", message: "Lesson added." };
  } catch { return initialError("Lesson could not be added. Sign in again and retry."); }
}

const enrollmentReviewSchema = z.object({ id: z.string().uuid(), status: z.enum(["awaiting_payment", "active", "paused", "completed", "cancelled", "refunded"]), note: z.string().trim().max(1000), receiptId: z.string().uuid().or(z.literal("")) });
export async function reviewAcademyEnrollmentAction(_state: CourseActionState, formData: FormData): Promise<CourseActionState> {
  const parsed = enrollmentReviewSchema.safeParse({ id: formData.get("id"), status: formData.get("status"), note: formData.get("note") ?? "", receiptId: formData.get("receiptId") ?? "" });
  if (!parsed.success) return initialError(parsed.error.issues[0]?.message ?? "Review the enrolment update.");
  try {
    const { supabase } = await requireActiveAdmin();
    const { error } = await supabase.rpc("review_academy_enrollment", { p_enrollment_id: parsed.data.id, p_status: parsed.data.status, p_review_note: parsed.data.note, p_payment_receipt_id: parsed.data.receiptId || null });
    if (error) return initialError(error.message.includes("verified PKR receipt") ? "Paid course activation needs a verified receipt for this student that covers the full course price." : "Enrolment could not be updated. Check the receipt and current status.");
    revalidatePath("/admin/courses");
    revalidatePath("/app/courses");
    return { status: "saved", message: "Enrolment status saved and audit-recorded." };
  } catch { return initialError("Enrolment could not be updated. Sign in again and retry."); }
}
