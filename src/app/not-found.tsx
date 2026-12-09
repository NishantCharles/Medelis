import Link from "next/link";
import PillBadge from "@/components/ui/PillBadge";
import CircularArrow from "@/components/ui/CircularArrow";
import { getRanges } from "@/lib/content";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const ranges = await getRanges();

  return (
    <div className="py-20 bg-[var(--canvas)] min-h-[70vh] flex items-center">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <PillBadge>Error 404</PillBadge>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--ink900)] mt-3">
          We could not find that <span className="text-[var(--b900)]">page</span>.
        </h1>

        <p className="text-sm sm:text-base text-[var(--ink600)] mt-4 max-w-xl leading-relaxed">
          The link may be out of date, or the product may no longer be listed. You can browse the
          full catalogue by composition, or jump straight into a therapeutic range below.
        </p>

        <div className="flex flex-wrap gap-3 mt-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-3 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold pl-6 pr-2.5 py-3 rounded-full shadow-md transition-all group"
          >
            <span>Browse all products</span>
            <CircularArrow variant="primary" size="md" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center px-6 py-3 rounded-full text-sm font-bold bg-white text-[var(--b900)] border border-[var(--b900)] hover:bg-[var(--b50)] transition-colors"
          >
            Contact the distribution desk
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink400)] mb-3">
            Therapeutic ranges
          </p>
          <div className="flex flex-wrap gap-2">
            {ranges.map((range) => (
              <Link
                key={range.slug}
                href={`/${range.slug}`}
                className="text-xs font-semibold text-[var(--color-brand-accent)] bg-[var(--color-brand-accent-light)] hover:bg-[var(--b100)] px-3 py-1.5 rounded-full transition-colors"
              >
                {range.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
