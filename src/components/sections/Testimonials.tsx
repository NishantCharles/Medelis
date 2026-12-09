import PillBadge from "@/components/ui/PillBadge";
import { Testimonial } from "@/lib/content/types";

interface TestimonialsProps {
  testimonials: Testimonial[];
  headingLevel?: "h1" | "h2";
}

/**
 * Hides itself when empty, which is the case at launch: a testimonial needs
 * the author's written permission to publish, so this ships declared and
 * unpopulated rather than filled with invented quotes.
 *
 * Two quotes is the designed case (docs §8.1). The grid is built so 1, 2 or 3
 * all look deliberate — a lone quote gets the full width rather than sitting
 * in a three-column row with two gaps beside it.
 */
export default function Testimonials({ testimonials, headingLevel = "h2" }: TestimonialsProps) {
  if (testimonials.length === 0) return null;

  const Heading = headingLevel;
  const columns =
    testimonials.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2";

  return (
    <section id="testimonials" className="py-20 bg-[var(--canvas)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <PillBadge>What Partners Say</PillBadge>
          <Heading className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mt-3">
            In Their <span className="text-[var(--b900)]">Words</span>
          </Heading>
        </div>

        <div className={`grid ${columns} gap-6`}>
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-100 flex flex-col gap-5"
            >
              <svg
                className="w-8 h-8 fill-[var(--b100)] flex-shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M7.5 5A4.5 4.5 0 003 9.5C3 12 4.9 14 7.3 14c-.2 2.4-1.9 4-4 4.6V21c4.6-.9 7.7-4.7 7.7-9.8C11 7.6 9.5 5 7.5 5zm10 0A4.5 4.5 0 0013 9.5c0 2.5 1.9 4.5 4.3 4.5-.2 2.4-1.9 4-4 4.6V21c4.6-.9 7.7-4.7 7.7-9.8C21 7.6 19.5 5 17.5 5z" />
              </svg>

              {/* `anywhere`, not `break-word`: a run with no spaces must break
                  rather than push out of the card. */}
              <blockquote className="text-sm sm:text-base text-[var(--ink600)] leading-relaxed flex-1 [overflow-wrap:anywhere]">
                {item.quote}
              </blockquote>

              <figcaption className="flex items-center gap-3 pt-4 border-t border-slate-100">
                {item.photoUrl ? (
                  <img
                    src={item.photoUrl}
                    alt={item.authorName}
                    className="w-11 h-11 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <span className="w-11 h-11 rounded-full bg-[var(--b50)] text-[var(--b900)] font-bold flex items-center justify-center flex-shrink-0">
                    {item.authorName.trim().charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[var(--ink900)] truncate">
                    {item.authorName}
                  </span>
                  {(item.designation || item.company) && (
                    <span className="block text-xs text-[var(--ink600)] truncate">
                      {[item.designation, item.company].filter(Boolean).join(", ")}
                    </span>
                  )}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
