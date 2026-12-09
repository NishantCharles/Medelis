import { ProductItem } from "@/lib/content/types";

interface ProductNarrativeProps {
  product: ProductItem;
}

/**
 * The long-form half of a product page: introduction, uses, how it works,
 * dosage, side effects, precautions, and product FAQs.
 *
 * Every field is optional and the client will fill a handful of products
 * completely and the rest minimally, so this component renders **nothing at
 * all** when there is nothing to show — no empty headings, no stray dividers,
 * no "Information coming soon". A product carrying only a composition must
 * look finished, not unfinished. That is the constraint most likely to make
 * the site look half-built, so it is handled here rather than by hoping the
 * client fills every field.
 */
export default function ProductNarrative({ product }: ProductNarrativeProps) {
  const sections = [
    { id: "introduction", title: "Introduction", body: product.introduction },
    { id: "uses", title: "Uses", body: product.uses },
    { id: "how-it-works", title: "How It Works", body: product.howItWorks },
    { id: "dosage", title: "Dosage", body: product.dosage },
    { id: "side-effects", title: "Side Effects", body: product.sideEffects },
    { id: "precautions", title: "Precautions", body: product.precautions },
  ].filter((section): section is { id: string; title: string; body: string } =>
    Boolean(section.body),
  );

  const faqs = product.faqs ?? [];

  if (sections.length === 0 && faqs.length === 0) return null;

  return (
    <div className="mt-10 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8 lg:gap-12">
      {/* In-page nav listing only the sections that exist. */}
      {sections.length > 1 && (
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink400)] mb-3">
            On this page
          </p>
          <ul className="flex flex-row lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="inline-block whitespace-nowrap text-xs font-semibold text-[var(--color-brand-accent)] bg-[var(--color-brand-accent-light)] hover:bg-[var(--b100)] px-3 py-1.5 rounded-full transition-colors"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className={sections.length > 1 ? "" : "lg:col-span-2"}>
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-md border border-slate-100 flex flex-col gap-8">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="text-lg sm:text-xl font-bold text-[var(--ink900)] mb-2">
                {section.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink600)] leading-relaxed whitespace-pre-line">
                {section.body}
              </p>
            </section>
          ))}

          {faqs.length > 0 && (
            <section id="faqs" className="scroll-mt-28">
              <h2 className="text-lg sm:text-xl font-bold text-[var(--ink900)] mb-3">
                Frequently Asked Questions
              </h2>
              <div className="flex flex-col gap-3">
                {faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="bg-[var(--card-tint)] rounded-xl border border-slate-100 p-4"
                  >
                    <summary className="text-sm font-semibold text-[var(--ink900)] cursor-pointer">
                      {faq.question}
                    </summary>
                    <p className="text-sm text-[var(--ink600)] leading-relaxed mt-2">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
