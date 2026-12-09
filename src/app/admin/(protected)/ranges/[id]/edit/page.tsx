import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getRangeForEdit, MIN_PRODUCTS_PER_RANGE } from "@/lib/admin/ranges";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import RangeForm, { type RangeFormValues } from "../../RangeForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.therapeuticRanges.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getRangeForEdit(id) : null;

  return {
    title: record ? record.range.title : "Range",
    robots: { index: false, follow: false },
  };
}

export default async function EditRangePage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  const record = await getRangeForEdit(id);
  if (!record) notFound();

  const { range, publishedProducts } = record;

  const initial: RangeFormValues = {
    slug: range.slug,
    title: range.title,
    shortTitle: range.shortTitle ?? "",
    description: range.description,
    longDescription: range.longDescription ?? "",
    iconName: range.iconName ?? "",
    imageUrl: range.imageUrl ?? "",
    sortOrder: String(range.sortOrder),
    isPublished: range.isPublished,
    categories: record.categories.map((category) => ({
      label: category.label,
      note: category.note ?? "",
      molecules: category.molecules ?? "",
      iconName: category.iconName ?? "",
    })),
  };

  /**
   * Whether the page is actually reachable right now.
   *
   * Published is not the same as live for a range, so the "View page" link has
   * to test both — linking to a 404 is worse than not linking at all, and this
   * is exactly the case where an operator would misread the 404 as a bug.
   */
  const isLive = range.isPublished && publishedProducts >= MIN_PRODUCTS_PER_RANGE;

  return (
    <>
      <Link
        href="/admin/ranges"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All ranges
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{range.title}</h1>
          <p className="adm-page-lede">{range.description}</p>
          <p className="adm-hint mt-1.5">
            Last edited {formatPanelDateTime(range.updatedAt)}
            {range.isPublished
              ? publishedProducts >= MIN_PRODUCTS_PER_RANGE
                ? ""
                : ` · published, but hidden until it holds ${MIN_PRODUCTS_PER_RANGE} published products`
              : " · not published, so the page is not live"}
          </p>
        </div>

        {isLive && (
          <a
            href={`/${range.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View page
          </a>
        )}
      </div>

      <RangeForm rangeId={id} initial={initial} publishedProducts={publishedProducts} />
    </>
  );
}
