import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import {
  approvedTestimonialCount,
  getTestimonialForEdit,
} from "@/lib/admin/testimonials";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import TestimonialForm, { type TestimonialFormValues } from "../../TestimonialForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.testimonials.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getTestimonialForEdit(id) : null;

  return {
    title: record ? record.authorName : "Testimonial",
    robots: { index: false, follow: false },
  };
}

export default async function EditTestimonialPage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  const [record, approved] = await Promise.all([
    getTestimonialForEdit(id),
    approvedTestimonialCount(),
  ]);
  if (!record) notFound();

  /*
   * What the band would show *without* this record — so the form can describe
   * the layout this card is joining rather than counting itself.
   */
  const otherApproved = record.isApproved ? approved - 1 : approved;

  const initial: TestimonialFormValues = {
    authorName: record.authorName,
    designation: record.designation ?? "",
    company: record.company ?? "",
    photoUrl: record.photoUrl ?? "",
    quote: record.quote,
    sortOrder: String(record.sortOrder),
    isApproved: record.isApproved,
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

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{record.authorName}</h1>
          <p className="adm-hint mt-1.5">
            Last edited {formatPanelDateTime(record.updatedAt)}
            {record.isApproved
              ? " · approved, so it is on the homepage and the about page"
              : " · awaiting approval, so it is on neither page"}
          </p>
        </div>

        {/* Withheld unless the quote really is on the page — a link to a band
            this card is not in is exactly what would be misread as a bug. A
            testimonial has no page of its own, so this opens the band. */}
        {record.isApproved && (
          <a
            href="/#testimonials"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View on the site
          </a>
        )}
      </div>

      <TestimonialForm testimonialId={id} initial={initial} otherApproved={otherApproved} />
    </>
  );
}
