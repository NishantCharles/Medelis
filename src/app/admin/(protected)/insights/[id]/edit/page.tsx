import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getInsightForEdit, listCategoryOptions } from "@/lib/admin/insights";
import { toDateInput } from "@/lib/admin/insight-schema";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import InsightForm, { type InsightFormValues } from "../../InsightForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.insights.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getInsightForEdit(id) : null;

  return {
    title: record ? record.title : "Article",
    robots: { index: false, follow: false },
  };
}

export default async function EditInsightPage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  const [record, categories] = await Promise.all([
    getInsightForEdit(id),
    listCategoryOptions(),
  ]);
  if (!record) notFound();

  const initial: InsightFormValues = {
    slug: record.slug,
    title: record.title,
    categoryId: record.categoryId ?? "",
    // Always blank on load: the picker above it already shows where the
    // article is filed, and a pre-filled "new topic" box would create a
    // duplicate the moment somebody saved without touching it.
    newCategory: "",
    excerpt: record.excerpt ?? "",
    body: record.body ?? "",
    imageUrl: record.imageUrl ?? "",
    imageAlt: record.imageAlt ?? "",
    readTimeMinutes: record.readTimeMinutes ? String(record.readTimeMinutes) : "",
    publishedAt: toDateInput(record.publishedAt),
    isPublished: record.isPublished,
  };

  return (
    <>
      <Link
        href="/admin/insights"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All articles
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{record.title}</h1>
          {record.excerpt && <p className="adm-page-lede">{record.excerpt}</p>}
          <p className="adm-hint mt-1.5">
            Last edited {formatPanelDateTime(record.updatedAt)}
            {record.isPublished ? "" : " · not published, so the page is not live"}
          </p>
        </div>

        {/* Withheld unless the page really resolves — a link to a 404 is
            exactly what would be misread as a bug. Unlike a range, publish is
            the only condition an article has to meet. */}
        {record.isPublished && (
          <a
            href={`/insights/${record.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View page
          </a>
        )}
      </div>

      <InsightForm insightId={id} categories={categories} initial={initial} />
    </>
  );
}
