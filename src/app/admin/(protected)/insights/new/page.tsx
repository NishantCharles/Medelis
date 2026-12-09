import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { listCategoryOptions } from "@/lib/admin/insights";
import { toDateInput } from "@/lib/admin/insight-schema";
import { IconChevronLeft } from "@/components/admin/icons";
import InsightForm, { type InsightFormValues } from "../InsightForm";

export const metadata = {
  title: "New article",
  robots: { index: false, follow: false },
};

export default async function NewInsightPage() {
  await requireAdmin();

  const categories = await listCategoryOptions();

  /**
   * A blank article, dated today.
   *
   * The date is required — it orders the index and prints on every card — so
   * filling it in here means the common case costs nothing while a backdated
   * article is still one click away. `isPublished` starts on, as it does in
   * the other two modules: an operator writing an article means to run it.
   */
  const blank: InsightFormValues = {
    slug: "",
    title: "",
    categoryId: "",
    newCategory: "",
    excerpt: "",
    body: "",
    imageUrl: "",
    imageAlt: "",
    readTimeMinutes: "",
    publishedAt: toDateInput(new Date()),
    isPublished: true,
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

      <h1 className="adm-page-title">New article</h1>
      <p className="adm-page-lede mb-5">
        A title, an address and a publication date are required — everything else can follow
        later. Published, it appears on the index immediately and on the homepage band if it
        is one of the three most recent.
      </p>

      <InsightForm insightId={null} categories={categories} initial={blank} />
    </>
  );
}
