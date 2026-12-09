import Link from "next/link";
import { getFaqs } from "@/lib/content";
import { groupFaqs } from "@/lib/content/format";
import Accordion from "@/components/ui/Accordion";
import PillBadge from "@/components/ui/PillBadge";
import CircularArrow from "@/components/ui/CircularArrow";
import JsonLd from "@/components/seo/JsonLd";
import { faqPageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "FAQ — Ordering, Supply & PCD Partnership",
  description:
    "Answers for distributors, stockists and PCD partners on ordering, minimum quantities, dispatch timelines, territory rights and product availability.",
  path: "/faq",
});

export default async function FaqPage() {
  const faqs = await getFaqs();
  /*
   * Grouped through the shared helper, which keeps the ungrouped questions in
   * a bucket of their own. Built inline here they were filtered out of every
   * block and disappeared from the page — see `groupFaqs`.
   */
  const groups = groupFaqs(faqs);
  const grouped = faqs.length > 0 && (groups.length > 1 || groups[0].label !== null);

  return (
    <div className="py-12 bg-[var(--canvas)] min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {faqs.length > 0 && <JsonLd data={faqPageSchema(faqs)} />}

        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink600)] mb-3">
          <Link href="/" className="hover:text-[var(--b900)]">Home</Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <span className="text-[var(--b900)] font-bold">FAQ</span>
        </div>

        <PillBadge>Questions</PillBadge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--ink900)] mt-2">
          Frequently Asked <span className="text-[var(--b900)]">Questions</span>
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink600)] max-w-2xl mt-3 mb-10">
          Practical answers for distributors, stockists and PCD partners. If your question is
          not here, the distribution desk will answer it directly.
        </p>

        {/* The page is linked from the nav, so it cannot vanish the way the
            homepage band does — it gets a real empty state instead. */}
        {faqs.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[var(--b50)] text-[var(--b900)] flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <path d="M9.5 9a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 3.5M12 17h.01" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-[var(--ink900)] mb-2">
              Ask us directly for now
            </h2>
            <p className="text-sm text-[var(--ink600)] max-w-md mx-auto mb-6">
              We are compiling the questions distributors ask most often. Until that is
              published, send your question to the distribution desk and you will have an
              answer within one working day.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold pl-6 pr-2.5 py-3 rounded-full shadow-md transition-all group"
            >
              <span>Ask the distribution desk</span>
              <CircularArrow variant="primary" size="md" />
            </Link>
          </div>
        ) : grouped ? (
          <div className="flex flex-col gap-10">
            {groups.map((group) => (
              <div key={group.label ?? "__ungrouped"}>
                {/* An unlabelled bucket only reaches this branch when there
                    are labelled ones beside it, and then it needs a heading of
                    its own or it reads as part of the group above it. */}
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink400)] mb-3">
                  {group.label ?? "Other questions"}
                </h2>
                <Accordion
                  items={group.items.map((f) => ({
                    id: `faq-${f.id}`,
                    question: f.question,
                    answer: f.answer,
                  }))}
                  exclusive
                  groupName={`faq-${group.label ?? "other"}`}
                />
              </div>
            ))}
          </div>
        ) : (
          <Accordion
            items={faqs.map((f) => ({ id: `faq-${f.id}`, question: f.question, answer: f.answer }))}
            exclusive
            groupName="faq"
          />
        )}
      </div>
    </div>
  );
}
