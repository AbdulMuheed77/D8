import { CatalogueList, type CatalogueCourse } from "./catalogue-list";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const instant = false;

export default async function CoursesPage() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
  let courses: CatalogueCourse[] = [];
  let loadError = false;
  if (configured) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase
        .from("academy_courses")
        .select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr")
        .eq("status", "published")
        .order("title");
      if (error) loadError = true;
      else courses = (data ?? []) as CatalogueCourse[];
    } catch {
      loadError = true;
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        {loadError ? (
          <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8">
            <div className="rounded-3xl border border-dashed border-[#D8D3C8] bg-white p-12 text-center">
              <h1 className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A]">
                Courses are temporarily unavailable
              </h1>
              <p className="mt-3 text-sm text-[#65717D]">
                Please refresh in a moment or contact D8 Institute.
              </p>
            </div>
          </section>
        ) : (
          <CatalogueList courses={courses} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
