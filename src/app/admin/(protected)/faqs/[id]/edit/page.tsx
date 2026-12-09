import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getFaqForEdit, isFaqOnHomepage, listGroupOptions } from "@/lib/admin/faqs";
import { HOMEPAGE_FAQ_LIMIT } from "@/lib/content/rules";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import FaqForm, { type FaqFormValues } from "../../FaqForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** A question can run to 400 characters; a tab title and a heading cannot. */
function short(question: string, max: number) {
  return question.length > max ? `${question.slice(0, max - 1).trimEnd()}…` : question;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.faqs.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getFaqForEdit(id) : null;

  return {
    title: record ? short(record.question, 60) : "Question",
    robots: { index: false, follow: false },
  };
}

export default async function EditFaqPage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  const [record, groups] = await Promise.all([getFaqForEdit(id), listGroupOptions()]);
  if (!record) notFound();

  const onHomepage = record.isPublished ? await isFaqOnHomepage(id) : false;

  const initial: FaqFormValues = {
    question: record.question,
    answer: record.answer,
    groupName: record.groupName ?? "",
    sortOrder: String(record.sortOrder),
    isPublished: record.isPublished,
  };

  return (
    <>
      <Link
        href="/admin/faqs"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All questions
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{short(record.question, 110)}</h1>
          <p className="adm-hint mt-1.5">
            Last edited {formatPanelDateTime(record.updatedAt)}
            {record.isPublished
              ? onHomepage
                ? ` · one of the ${HOMEPAGE_FAQ_LIMIT} on the homepage band`
                : " · on the FAQ page, but not in the homepage band"
              : " · not published, so it is on neither page"}
          </p>
        </div>

        {/* Withheld unless the question really resolves — a link to a page the
            question is not on is exactly what would be misread as a bug. An
            FAQ has no page of its own, so this opens the accordion panel: the
            row carries `id="faq-<uuid>"` and `scroll-mt-28`. */}
        {record.isPublished && (
          <a
            href={`/faq#faq-${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View on the site
          </a>
        )}
      </div>

      <FaqForm faqId={id} groups={groups} initial={initial} />
    </>
  );
}
