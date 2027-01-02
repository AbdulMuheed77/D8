import { connection } from "next/server";
import { getPublicAcademyProfile } from "@/lib/academy/public-profile";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ScrollProgress } from "@/components/motion/primitives";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { HomeSections } from "@/components/public/home-sections";
import type { CatalogueCourse } from "@/app/courses/catalogue-list";
import type { PublicTestimonial } from "@/components/public/testimonial-carousel";

export const instant = false;

export default async function HomePage() {
  await connection();
  const profile = await getPublicAcademyProfile();

  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
  let publishedCourses: CatalogueCourse[] = [];
  let approvedTestimonials: PublicTestimonial[] = [];

  if (configured) {
    try {
      const supabase = await createServerSupabaseClient();
      const [{ data }, { data: feedbackData }] = await Promise.all([
        supabase
          .from("academy_courses")
          .select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr")
          .eq("status", "published")
          .order("title")
          .limit(6),
        supabase
          .from("feedback")
          .select("id,topic,rating,message,created_at")
          .eq("status", "approved")
          .eq("consent_to_publish", true)
          .order("created_at", { ascending: false })
          .limit(10),
      ]);
      if (data) publishedCourses = data as CatalogueCourse[];
      if (feedbackData) {
        approvedTestimonials = feedbackData.map((item) => ({
          id: item.id,
          topic: item.topic,
          rating: item.rating,
          message: item.message,
          createdAt: item.created_at,
        }));
      }
    } catch {
      publishedCourses = [];
      approvedTestimonials = [];
    }
  }

  return (
    <div id="top" className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <ScrollProgress />
      <SiteHeader academyName={profile.academyName} />
      <main>
        <HomeSections
          academyName={profile.academyName}
          publishedCourses={publishedCourses}
          approvedTestimonials={approvedTestimonials}
        />
      </main>
      <SiteFooter profile={profile} />
    </div>
  );
}
