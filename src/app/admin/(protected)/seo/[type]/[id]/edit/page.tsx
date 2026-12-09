import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getSeoRecordForEdit } from "@/lib/admin/seo";
import {
  ENTITY_TYPE_LABELS,
  entityEditHref,
  parseEntityType,
} from "@/lib/admin/seo-schema";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal, IconPencil } from "@/components/admin/icons";
import SeoForm, { type SeoFormValues } from "../../../SeoForm";

interface PageProps {
  params: Promise<{ type: string; id: string }>;
}

/**
 * `/admin/seo/<type>/<uuid>/edit`.
 *
 * The type is in the path because `seo_meta` is keyed on (`entity_type`,
 * `entity_id`) and nothing else — there is no single table to look a bare id up
 * in, and guessing by trying four would make a mistyped URL mean whichever
 * table happened to answer first.
 */
/** The demo is a static export: one page per record the SEO list shows. */
export function generateStaticParams() {
  const live = (rows: demoTables.Row[]) => demoTables.live(rows).map((row) => row.id as string);
  return [
    ...live(demoTables.products).map((id) => ({ type: "product", id })),
    ...live(demoTables.therapeuticRanges).map((id) => ({ type: "range", id })),
    ...live(demoTables.insights).map((id) => ({ type: "insight", id })),
    ...demoTables.pages.map((row) => ({ type: "page", id: row.id as string })),
  ];
}

export async function generateMetadata({ params }: PageProps) {
  const { type, id } = await params;
  const entityType = parseEntityType(type);
  const record = entityType && isId(id) ? await getSeoRecordForEdit(entityType, id) : null;

  return {
    title: record ? record.label : "SEO",
    robots: { index: false, follow: false },
  };
}

export default async function EditSeoPage({ params }: PageProps) {
  await requireAdmin();

  const { type, id } = await params;
  const entityType = parseEntityType(type);

  // A segment that is not a UUID, or a type that is not one of the four, is a
  // mistyped URL rather than a missing record — but it deserves the same 404
  // rather than a database error.
  if (!entityType || !isId(id)) notFound();

  const record = await getSeoRecordForEdit(entityType, id);
  if (!record) notFound();

  const initial: SeoFormValues = record.override ?? {
    metaTitle: "",
    metaDescription: "",
    ogImageUrl: "",
    canonicalUrl: "",
    robotsDirective: "",
  };

  return (
    <>
      <Link
        href="/admin/seo"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All pages
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{record.label}</h1>
          <p className="adm-hint mt-1.5">
            {ENTITY_TYPE_LABELS[entityType]} · <span className="adm-mono">{record.path}</span>
            {record.overrideFields > 0
              ? ` · wording last written ${formatPanelDateTime(record.updatedAt)}`
              : " · using the wording it works out for itself"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/*
            The record itself is edited somewhere else, and saying so is the
            point: this screen changes what a search result reads, never the
            brand name, the composition or the copy on the page. Without the
            link an operator who wanted the other thing has to guess which
            module it was.
          */}
          <Link href={entityEditHref(entityType, record.entityId)} className="adm-btn adm-btn-secondary">
            <IconPencil className="w-4 h-4" />
            Edit the {ENTITY_TYPE_LABELS[entityType].toLowerCase()}
          </Link>

          {/* Withheld while the page does not resolve, exactly as on the list. */}
          {record.isLive && (
            <a
              href={record.path}
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn-secondary"
            >
              <IconExternal className="w-4 h-4" />
              View on the site
            </a>
          )}
        </div>
      </div>

      <SeoForm
        entityType={entityType}
        entityId={record.entityId}
        label={record.label}
        path={record.path}
        derived={record.derived}
        initial={initial}
        hasOverride={record.overrideFields > 0}
        isLive={record.isLive}
        notLiveNote={record.notLiveNote}
      />
    </>
  );
}
