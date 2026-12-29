import Link from "next/link";
import { CatalogueList, type CatalogueCourse } from "./catalogue-list";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const instant = false;

export default async function CoursesPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  let courses: CatalogueCourse[] = [];
  let loadError = false;
  if (configured) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase.from("academy_courses").select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr").eq("status", "published").order("title");
      if (error) loadError = true;
      else courses = (data ?? []) as CatalogueCourse[];
    } catch { loadError = true; }
  }
  return <main className="catalog-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    {loadError ? <section className="catalog-width catalog-results"><div className="catalog-empty"><h1>Courses are temporarily unavailable</h1><p>Please refresh in a moment or contact D8 Institute.</p></div></section> : <CatalogueList courses={courses}/>}
    <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Explore at your own pace.</span><Link href="/sign-in">Student sign in</Link></footer>
  </main>;
}
