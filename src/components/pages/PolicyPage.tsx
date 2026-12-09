import Link from "next/link";
import type { ContactDetails, PageContent } from "@/lib/content/types";
import Prose from "./Prose";

/**
 * The five editable static pages, all drawn by this one component.
 *
 * They were five near-identical route files with their copy hardcoded in a
 * `SECTIONS` array, which meant a comma in a legal document was a deploy. The
 * markup below is that shared shape, unchanged; what moved is where the words
 * come from.
 *
 * It takes a whole `PageContent` rather than the fields it needs because the
 * five routes are otherwise identical — the narrower the props here, the more
 * each route file would have to restate.
 */

interface PolicyPageProps {
  page: PageContent;
  /** Resolves the `{email}`, `{phone}` and `{contact}` tokens in the prose. */
  contact: ContactDetails;
}

export default function PolicyPage({ page, contact }: PolicyPageProps) {
  return (
    <div className="py-16 bg-[var(--canvas)] min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink600)] mb-8">
          <Link href="/" className="hover:text-[var(--b900)]">Home</Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <span className="text-[var(--b900)] font-bold">{page.title}</span>
        </div>

        {/* The one `<h1>` on the page, per CLAUDE.md §6. */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mb-2">
          {page.title}
        </h1>

        {/*
          The row's own `updated_at`, not a build date and not a string somebody
          has to remember to change. The pages carried "Last updated: September
          2026" as literal text, which was true when it was typed and would
          have gone on claiming it for ever.
        */}
        <p
          className={`text-xs font-semibold text-[var(--ink400)] ${page.intro ? "mb-4" : "mb-10"}`}
        >
          Last updated: {page.updatedLabel}
        </p>

        {/* Two of the five have no lead paragraph, and that is a finished
            state — the first section follows straight on. */}
        {page.intro && (
          <div className="mb-10">
            <Prose body={page.intro} contact={contact} />
          </div>
        )}

        <div className="flex flex-col gap-8">
          {page.sections.map((section) => (
            <div key={section.key}>
              <h2 className="text-lg font-bold text-[var(--ink900)] mb-2">{section.heading}</h2>
              <Prose body={section.body} contact={contact} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
