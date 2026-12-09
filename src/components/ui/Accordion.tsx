interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Only one panel open at a time. Native behaviour via a shared name. */
  exclusive?: boolean;
  groupName?: string;
}

/**
 * Built on native `<details>` / `<summary>`.
 *
 * Deliberately no JS: it is keyboard accessible, screen-reader accessible and
 * open-by-anchor for free, it works before hydration, and it costs nothing in
 * the bundle. A hand-rolled button-and-aria-expanded version would be more
 * code and less reliable.
 */
export default function Accordion({ items, exclusive = false, groupName }: AccordionProps) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <details
          key={item.id}
          id={item.id}
          // A shared `name` makes the group exclusive natively.
          name={exclusive ? groupName || "accordion" : undefined}
          className="group bg-white rounded-2xl border border-slate-100 shadow-sm open:shadow-md transition-shadow scroll-mt-28"
        >
          <summary className="flex items-start justify-between gap-4 p-5 cursor-pointer list-none">
            <span className="text-sm sm:text-base font-bold text-[var(--ink900)] leading-snug">
              {item.question}
            </span>
            <span className="w-7 h-7 rounded-full bg-[var(--b50)] text-[var(--b900)] flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg
                className="w-3.5 h-3.5 stroke-current stroke-2 fill-none transition-transform group-open:rotate-45"
                viewBox="0 0 14 14"
              >
                <path d="M7 2v10M2 7h10" />
              </svg>
            </span>
          </summary>
          {/* `whitespace-pre-line` so a line break an operator typed in the
              panel survives: HTML collapses it, and an answer pasted as two
              paragraphs otherwise renders as one unbroken wall of text. */}
          <p className="px-5 pb-5 -mt-1 text-sm text-[var(--ink600)] leading-relaxed whitespace-pre-line">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
