import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { courses } from "@/lib/courses";

export function generateStaticParams() {
  return courses.map((course) => ({ course: course.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ course: string }> }) {
  const { course: slug } = await params;
  const course = courses.find((item) => item.slug === slug);
  return { title: course ? `Enrolment preview | ${course.title}` : "Enrolment preview | QalamGah Academy" };
}

export default function CheckoutPreviewPage({ params }: { params: Promise<{ course: string }> }) {
  return <Suspense fallback={<div className="checkout-loading">Loading enrolment preview...</div>}><CheckoutContent params={params}/></Suspense>;
}

async function CheckoutContent({ params }: { params: Promise<{ course: string }> }) {
  const { course: slug } = await params;
  const course = courses.find((item) => item.slug === slug);
  if (!course) notFound();

  return <main className="checkout-page">
    <header className="checkout-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><div className="checkout-steps"><span className="checkout-step-active"><b>1</b> Review</span><i/><span><b>2</b> Payment</span><i/><span><b>3</b> Confirmation</span></div><Link href="/contact" className="checkout-help-link">Need help?</Link></header>
    <div className="checkout-width">
      <div className="checkout-back"><Link href={`/courses/${course.slug}`}>&lt; Back to course</Link><span>Course enrolment preview</span></div>
      <div className="checkout-preview-banner"><span aria-hidden="true">i</span><p><strong>Preview only</strong> - course fees and payment options have not been confirmed. You cannot place an order or pay here.</p></div>
      <section className="checkout-heading"><p className="home-eyebrow">YOUR NEXT LEARNING STEP</p><h1>Review your course.</h1><p>Check the course details before continuing to the secure enrolment process.</p></section>
      <div className="checkout-layout"><section className="checkout-course-card"><div className="checkout-course-image"><Image src={course.image} alt={`${course.title} instructor`} fill sizes="(max-width: 700px) 90vw, 40vw"/></div><div className="checkout-course-copy"><span className="catalog-area">{course.area}</span><h2>{course.title}</h2><p>with {course.teacher}</p><p className="checkout-course-description">{course.description}</p><div className="checkout-course-facts"><span>{course.length}</span><span>{course.format}</span><span>{course.level}</span></div><Link href={`/courses/${course.slug}`}>Review course outline <span aria-hidden="true">&gt;</span></Link></div></section>
        <aside className="checkout-summary-card"><p className="home-eyebrow">ENROLMENT SUMMARY</p><h2>Course details</h2><div className="checkout-summary-line"><span>Course</span><strong>{course.title}</strong></div><div className="checkout-summary-line"><span>Instructor</span><strong>{course.teacher}</strong></div><div className="checkout-summary-line"><span>Duration</span><strong>{course.length}</strong></div><div className="checkout-summary-total"><span>Course fee</span><strong>Not confirmed</strong></div><p className="checkout-summary-note">A confirmed fee and payment method will be shown here before any payment is requested.</p><button className="checkout-disabled-button" type="button" disabled>Continue to payment</button><Link className="checkout-signin-link" href="/sign-in">Already have an account? Sign in</Link></aside>
      </div>
      <div className="checkout-policy-links"><span>Before enrolment, review:</span><Link href="/terms">Terms of use</Link><Link href="/refund-policy">Refund policy</Link><Link href="/privacy">Privacy notice</Link></div>
      <footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>No payment is collected in this preview.</span><Link href="/contact">Contact support</Link></footer>
    </div>
  </main>;
}
