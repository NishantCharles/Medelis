import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { listGroupOptions, nextFaqSortOrder } from "@/lib/admin/faqs";
import { HOMEPAGE_FAQ_LIMIT } from "@/lib/content/rules";
import { IconChevronLeft } from "@/components/admin/icons";
import FaqForm, { type FaqFormValues } from "../FaqForm";

export const metadata = {
  title: "New question",
  robots: { index: false, follow: false },
};

export default async function NewFaqPage() {
  await requireAdmin();

  const [groups, sortOrder] = await Promise.all([listGroupOptions(), nextFaqSortOrder()]);

  /**
   * A blank question, filed after every existing one.
   *
   * The sort order is filled in rather than left at the column's default of 0,
   * which would put a brand-new question at the top of the accordion and on
   * the homepage band — moving the set around as a side effect of adding to
   * it. `isPublished` starts on, as it does in the other three modules.
   */
  const blank: FaqFormValues = {
    question: "",
    answer: "",
    groupName: "",
    sortOrder: String(sortOrder),
    isPublished: true,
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

      <h1 className="adm-page-title">New question</h1>
      <p className="adm-page-lede mb-5">
        A question and an answer are all that is required. Published, it appears on the FAQ
        page immediately — and on the homepage band if it sorts within the first{" "}
        {HOMEPAGE_FAQ_LIMIT}.
      </p>

      <FaqForm faqId={null} groups={groups} initial={blank} />
    </>
  );
}
