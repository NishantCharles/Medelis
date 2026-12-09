import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import {
  approvedTestimonialCount,
  nextTestimonialSortOrder,
} from "@/lib/admin/testimonials";
import { IconChevronLeft } from "@/components/admin/icons";
import TestimonialForm, { type TestimonialFormValues } from "../TestimonialForm";

export const metadata = {
  title: "New testimonial",
  robots: { index: false, follow: false },
};

export default async function NewTestimonialPage() {
  await requireAdmin();

  const [approved, sortOrder] = await Promise.all([
    approvedTestimonialCount(),
    nextTestimonialSortOrder(),
  ]);

  /**
   * A blank testimonial, filed after every existing one and **not approved**.
   *
   * The sort order is filled in rather than left at the column's default of 0,
   * which would put a brand-new quote at the head of the band the moment it
   * was approved. `isApproved` starts off — the opposite of the other four
   * modules, and the whole point of this one: see
   * `src/lib/admin/testimonial-schema.ts`.
   */
  const blank: TestimonialFormValues = {
    authorName: "",
    designation: "",
    company: "",
    photoUrl: "",
    quote: "",
    sortOrder: String(sortOrder),
    isApproved: false,
  };

  return (
    <>
      <Link
        href="/admin/testimonials"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All testimonials
      </Link>

      <h1 className="adm-page-title">New testimonial</h1>
      <p className="adm-page-lede mb-5">
        A quote and the name of the person who said it are all that is required. It is saved
        unapproved, so nothing reaches the site until the approval box is ticked — record it
        now and approve it when the written permission is in hand.
      </p>

      <TestimonialForm testimonialId={null} initial={blank} otherApproved={approved} />
    </>
  );
}
