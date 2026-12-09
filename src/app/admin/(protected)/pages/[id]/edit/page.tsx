import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getPageForEdit } from "@/lib/admin/pages";
import { getContact } from "@/lib/content";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import PageForm, { type PageFormValues } from "../../PageForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.pages.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getPageForEdit(id) : null;

  return {
    title: record ? record.title : "Page",
    robots: { index: false, follow: false },
  };
}

export default async function EditStaticPage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  /*
   * `getContact()` is read here, not in the form: the `{email}`, `{phone}` and
   * `{contact}` tokens resolve from the contact block on the public page, so
   * the preview has to resolve them from the same place or it would be showing
   * something the page will not say.
   */
  const [record, contact] = await Promise.all([getPageForEdit(id), getContact()]);
  if (!record) notFound();

  const initial: PageFormValues = {
    title: record.title,
    intro: record.intro,
    sections: record.sections,
  };

  return (
    <>
      <Link
        href="/admin/pages"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All pages
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{record.title}</h1>
          <p className="adm-hint mt-1.5">
            <span className="adm-mono">/{record.slug}</span> · last edited{" "}
            {formatPanelDateTime(record.updatedAt)}
            {record.hidden
              ? " · not currently being served"
              : " · the “Last updated” line on the page reads from this"}
          </p>
        </div>

        {/* Withheld while the page does not resolve, exactly as on the list. */}
        {!record.hidden && (
          <a
            href={`/${record.slug}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View on the site
          </a>
        )}
      </div>

      <PageForm
        pageId={id}
        slug={record.slug}
        initial={initial}
        contact={{ email: contact.email, phone: contact.phone }}
        hidden={record.hidden}
      />
    </>
  );
}
