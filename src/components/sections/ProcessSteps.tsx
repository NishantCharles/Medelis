import Link from "next/link";
import PillBadge from "@/components/ui/PillBadge";
import { getProcessSteps } from "@/lib/content";

/**
 * How enquiry-to-supply actually works.
 *
 * The steps come from the database now, so the client can edit them — the copy
 * used to be a hardcoded const here *and* in the seed, which is two places for
 * one process to drift. `/shipping-policy` still describes the same process in
 * prose; if it changes, change it there too.
 *
 * Numbered markers are used because this genuinely is a sequence: step 3 cannot
 * happen before step 2. They are not decoration.
 */
export default async function ProcessSteps() {
  const steps = await getProcessSteps();

  if (steps.length === 0) return null;

  return (
    <section id="how-it-works" className="py-20 bg-[var(--canvas-deep)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <PillBadge>How It Works</PillBadge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mt-3">
            From Enquiry to <span className="text-[var(--b900)]">Dispatch</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink600)] mt-3">
            Four steps, each confirmed in writing. No verbal commitments and no surprises on
            rates or timelines.
          </p>
        </div>

        {/* Four items across four columns: no orphan at any breakpoint. */}
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step, idx) => (
            <li
              key={step.stepNumber}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col gap-3 card-lift"
            >
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-full bg-[var(--color-brand-primary)] text-white text-sm font-bold flex items-center justify-center font-mono">
                  {String(step.stepNumber).padStart(2, "0")}
                </span>
                {idx < steps.length - 1 && (
                  <svg
                    className="w-5 h-5 stroke-[var(--ink200)] stroke-2 fill-none hidden lg:block"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--ink900)] leading-snug">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink600)] mt-1.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="text-xs text-[var(--ink600)] mt-8">
          Full terms are on the{" "}
          <Link href="/shipping-policy" className="tlink !text-sm">shipping policy</Link>{" "}
          page.
        </p>
      </div>
    </section>
  );
}
