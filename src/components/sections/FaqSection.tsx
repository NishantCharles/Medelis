import Link from "next/link";
import Accordion from "@/components/ui/Accordion";
import PillBadge from "@/components/ui/PillBadge";
import { FaqItem } from "@/lib/content/types";
import { groupFaqs } from "@/lib/content/format";

interface FaqSectionProps {
  faqs: FaqItem[];
  headingLevel?: "h1" | "h2";
  /** Cap for the homepage preview; omit to show everything. */
  limit?: number;
  /** Adds a link through to the full page. */
  showAllLink?: boolean;
}

/**
 * Hides itself entirely when there are no FAQs, which is the case at launch —
 * the question set is the client's to supply. A heading over an empty
 * accordion would read as a broken page, so there is no empty state here.
 */
export default function FaqSection({
  faqs,
  headingLevel = "h2",
  limit,
  showAllLink = false,
}: FaqSectionProps) {
  if (faqs.length === 0) return null;

  const Heading = headingLevel;
  const shown = limit ? faqs.slice(0, limit) : faqs;
  /*
   * Grouped through the shared helper rather than inline: done inline here it
   * dropped every ungrouped question whenever two or more groups existed. See
   * `groupFaqs`.
   */
  const groups = groupFaqs(shown);
  const grouped = groups.length > 1 || groups[0].label !== null;

  return (
    <section id="faq" className="py-20 bg-[var(--canvas-deep)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <PillBadge>Questions</PillBadge>
          <Heading className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mt-3">
            Frequently Asked <span className="text-[var(--b900)]">Questions</span>
          </Heading>
        </div>

        {grouped ? (
          <div className="flex flex-col gap-10">
            {groups.map((group) => (
              <div key={group.label ?? "__ungrouped"}>
                {/* An unlabelled bucket only reaches this branch when there
                    are labelled ones beside it, and then it needs a heading of
                    its own or it reads as part of the group above it. */}
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink400)] mb-3">
                  {group.label ?? "Other questions"}
                </h3>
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
            items={shown.map((f) => ({ id: `faq-${f.id}`, question: f.question, answer: f.answer }))}
            exclusive
            groupName="faq"
          />
        )}

        {showAllLink && limit && faqs.length > limit && (
          <div className="mt-8">
            <Link href="/faq" className="tlink">
              <span>All {faqs.length} questions</span>
              <svg className="w-4 h-4 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
