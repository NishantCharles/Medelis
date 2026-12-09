import { ContactDetails, FaqItem } from "./types";

/**
 * Pure formatters, deliberately in their own module.
 *
 * `index.ts` imports the database client, which is marked `server-only` — so a
 * client component importing a formatter from there would fail the build with
 * "server-only cannot be imported from a Client Component". `EnquirySection`
 * and `StickyProductBar` are client components and need these, so they live
 * here where anything can import them.
 */

/** "Bengaluru-560023" — the short form used in the utility bar and map query. */
export function formatLocality(contact: ContactDetails): string {
  return `${contact.city}-${contact.postalCode}`;
}

/** The full postal address on one line, for the footer and the map query. */
export function formatFullAddress(contact: ContactDetails): string {
  return `${contact.address}, ${formatLocality(contact)}, ${contact.state}, ${contact.country}`;
}

/** Strips a display phone number down to a `tel:` / `wa.me` safe form. */
export function toDialable(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

/** 5 -> "5 MIN READ". The display form the news cards expect. */
export function formatReadTime(minutes: number | null): string {
  return minutes ? `${minutes} MIN READ` : "";
}

/** Date -> "10 AUG 2026", matching the display form used across the site. */
export function formatDisplayDate(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(date)
    .toUpperCase()
    .replace(/,/g, "");
}

/**
 * Buckets FAQs by their group, in the order they arrive, ungrouped ones last.
 *
 * Extracted because the homepage band and `/faq` both had the same three lines
 * inline — and both had the same bug in them. They built the group list with
 * `[...new Set(faqs.map(f => f.groupName).filter(Boolean))]` and then rendered
 * one accordion per group, so as soon as *one* FAQ carried no group while two
 * others carried different ones, the ungrouped question was filtered out of
 * every block and **silently vanished from the page**. It was stored, it was
 * published, and it appeared nowhere.
 *
 * The panel makes that state easy to reach — the group is an optional field —
 * so the ungrouped rows get a bucket of their own instead of being dropped.
 * A `null` label means "render these without a heading": with nothing else on
 * the page there is nothing to distinguish them from, and inventing a heading
 * for the only group there is would be noise.
 */
export function groupFaqs(faqs: FaqItem[]): { label: string | null; items: FaqItem[] }[] {
  const buckets = new Map<string | null, FaqItem[]>();

  for (const faq of faqs) {
    // "" and undefined are the same thing to a reader, and the column is
    // nullable — so normalise both to the one ungrouped bucket.
    const label = faq.groupName?.trim() ? faq.groupName.trim() : null;
    const bucket = buckets.get(label);
    if (bucket) bucket.push(faq);
    else buckets.set(label, [faq]);
  }

  const ungrouped = buckets.get(null);
  buckets.delete(null);

  const groups = [...buckets].map(([label, items]) => ({ label, items }));
  // Last, not first: a labelled section followed by loose questions reads as
  // "and these are the rest", which is what they are.
  if (ungrouped) groups.push({ label: null, items: ungrouped });

  return groups;
}

/**
 * Date -> "September 2026", the "Last updated" line on the editable pages.
 *
 * Month and year only, and that is the honest precision: these pages carry a
 * legal statement, so what a reader needs is roughly when it last changed, not
 * that somebody fixed a comma on a Tuesday. UTC for the same reason
 * `formatDisplayDate` is — read back in local time, a page saved late on the
 * 31st prints the following month for half the world.
 */
export function formatMonthYear(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

const COUNT_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six",
  "seven", "eight", "nine", "ten", "eleven", "twelve",
];

/**
 * A count as copy reads it — "six" up to twelve, "13" from there. For prose
 * that states how many ranges or products there are, which must be derived
 * rather than typed: see "Never write a range or product count into copy" in
 * src/lib/content/CLAUDE.md. Pass `capitalise` at the start of a sentence.
 */
export function countWord(n: number, capitalise = false): string {
  const word = COUNT_WORDS[n] ?? String(n);
  return capitalise ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}
