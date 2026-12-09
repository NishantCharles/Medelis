import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getLogoForEdit, publishedLogoCount } from "@/lib/admin/logos";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import LogoForm, { type LogoFormValues } from "../../LogoForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.clientLogos.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getLogoForEdit(id) : null;

  return {
    title: record ? record.name : "Logo",
    robots: { index: false, follow: false },
  };
}

export default async function EditLogoPage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  const [record, published] = await Promise.all([getLogoForEdit(id), publishedLogoCount()]);
  if (!record) notFound();

  /*
   * What the wall would show *without* this record — so the form can describe
   * the row this mark is joining rather than counting itself.
   */
  const otherPublished = record.isPublished ? published - 1 : published;

  const initial: LogoFormValues = {
    name: record.name,
    logoUrl: record.logoUrl,
    linkUrl: record.linkUrl ?? "",
    sortOrder: String(record.sortOrder),
    isPublished: record.isPublished,
  };

  return (
    <>
      <Link
        href="/admin/logos"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All client logos
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{record.name}</h1>
          <p className="adm-hint mt-1.5">
            Last edited {formatPanelDateTime(record.updatedAt)}
            {record.isPublished
              ? " · live, so the mark is on the homepage and the about page"
              : " · draft, so it is on neither page"}
          </p>
        </div>

        {/* Withheld unless the mark really is on the page — a link to a wall
            this logo is not in is exactly what would be misread as a bug. A
            logo has no page of its own, so this opens the wall. */}
        {record.isPublished && (
          <a
            href="/#customers"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View on the site
          </a>
        )}
      </div>

      <LogoForm logoId={id} initial={initial} otherPublished={otherPublished} />
    </>
  );
}
