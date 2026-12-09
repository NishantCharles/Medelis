/**
 * Business-rule numbers the public site and the panel both have to agree on.
 *
 * Separate from `index.ts` because the panel needs these too, and importing the
 * loaders just to read a number would pull `server-only` and the whole Drizzle
 * graph into `src/lib/admin`. Nothing here may import anything — that is what
 * lets both layers, and a client component, use it.
 *
 * The threshold lived in two files for a while — the public loader and the
 * panel's data layer — with a comment on each saying they had to match. That is
 * not a guarantee: changing one alone leaves the panel labelling ranges
 * "hidden" that are on the site, or the reverse.
 */

/**
 * A published range needs at least this many published products before it
 * appears anywhere on the site — its own page, the header and footer nav, the
 * homepage grid, and the sitemap.
 *
 * **Set to 1 on 8 Sep 2026, at the client's instruction.** It was 3 from the
 * original build; nothing in the specs or the client requirements ever asked
 * for that number, and no reason for it was recorded.
 *
 * At 1 the rule still does the job it exists for, which is to keep a range page
 * from rendering as a hero, an introduction and an **empty** product grid — a
 * range with nothing in it is not a page, it is a gap. What it no longer does
 * is hold back a range that has real stock in it but not much yet.
 *
 * Applied by `getRanges()`. The panel reads the same constant so its "hidden"
 * badge, its filter and its edit-screen warning cannot disagree with the site.
 */
export const MIN_PRODUCTS_PER_RANGE = 1;

/**
 * How many questions the homepage FAQ band shows before linking through.
 *
 * The band is a preview, not the page: `/faq` carries the whole set. Five is
 * what fits above the enquiry band without the accordion becoming the page.
 *
 * Declared here for the same reason as the threshold above. The panel's list
 * marks which rows are the ones on the homepage, and it works that out by
 * taking the first `HOMEPAGE_FAQ_LIMIT` published rows in site order — so the
 * number has to be the same one `page.tsx` passes to `FaqSection`, not a
 * second copy of it that happens to agree today.
 */
export const HOMEPAGE_FAQ_LIMIT = 5;

/**
 * The `site_settings` keys the contact block is assembled from, mapped from
 * the `ContactDetails` field each one fills.
 *
 * Declared here rather than in either layer because **both** layers write
 * these strings: `getContact()` selects them, and the Contact details module
 * upserts them. A key that diverges is the worst shape of bug this table can
 * produce — the panel saves `contact.pin`, the site keeps reading
 * `contact.postal_code`, both succeed, and the save appears to have been
 * silently discarded. There is no foreign key and no enum behind a key/value
 * table, so this object is the only thing that can hold the two sides
 * together.
 *
 * The order is the order the form and the public chrome present them in, and
 * `Object.keys()` preserves it — a settings screen that lists its fields in a
 * different order every time it is read would be its own small bug.
 *
 * Adding a setting is a key here plus a field on `ContactDetails`; it is not a
 * migration, which is the whole reason the table is key/value.
 */
export const CONTACT_SETTING_KEYS = {
  phone: "contact.phone",
  whatsapp: "contact.whatsapp",
  email: "contact.email",
  emailSales: "contact.email_sales",
  address: "contact.address",
  city: "contact.city",
  state: "contact.state",
  postalCode: "contact.postal_code",
  country: "contact.country",
} as const;

/** The nine contact fields, as the form and the loader both name them. */
export type ContactField = keyof typeof CONTACT_SETTING_KEYS;

/**
 * The static pages whose copy lives in the `pages` table.
 *
 * Declared here for the same reason as `CONTACT_SETTING_KEYS`: **both** layers
 * spell these slugs. The public routes load them, the panel lists them and
 * revalidates them, and the seed writes them. A slug that diverges is a page
 * the panel offers to edit and the site never reads — a save that looks
 * silently discarded, which is the one failure a key-addressed table reliably
 * produces.
 *
 * It is a **fixed set, and that is the module's defining constraint.** A slug
 * here is a real folder under `src/app/(public)/`, so a page created in the
 * panel would be a record with no route behind it: published, listed, counted,
 * and a 404. That is the reserved-slug problem from the ranges module in
 * reverse, and the answer is the same — the software refuses to let it happen
 * rather than warning about it. Adding a page is a route plus an entry here,
 * which is a deploy, because the page it renders is code.
 *
 * `about`, `why-us` and `contact` are deliberately **not** here. They are not
 * prose; they are compositions of section bands driven by their own tables
 * (`stats`, `team_members`, `why_us_items`, testimonials, logos), and pouring
 * them into one body field would take away the editing the panel already has.
 */
/*
 * `metaDescription` is the page's derived meta description — the one it uses
 * when nobody has written an override for it in `/admin/seo`.
 *
 * It lived as a `DESCRIPTION` constant in each of the five route files, with a
 * comment saying that was the only place it could live until the SEO module
 * existed. It now has two readers: the route still renders it, and the panel's
 * SEO screen quotes it as "what this page says today". A second copy on the
 * panel's side would agree the day it was written and drift afterwards, which
 * is the same reason the four record types derive theirs through
 * `src/lib/seo.ts` rather than twice.
 *
 * It is not in the `pages` table and must not move there: a 155-character
 * pitch is not the first sentence of a legal document, and the override that
 * *is* the client's to write is a `seo_meta` row.
 */
export const EDITABLE_PAGES = [
  {
    slug: "disclaimer",
    label: "Disclaimer",
    metaDescription:
      "This website is a product catalogue and enquiry platform for distributors, stockists and healthcare professionals. It is not medical advice and not an advertisement for any prescription medicine.",
  },
  {
    slug: "privacy-policy",
    label: "Privacy Policy",
    metaDescription:
      "How Medelis Healthcare collects, uses and stores the information you submit through our enquiry forms. This website does not process payments or collect financial information.",
  },
  {
    slug: "terms-and-conditions",
    label: "Terms and Conditions",
    metaDescription:
      "The terms governing use of the Medelis Healthcare product catalogue and enquiry platform, for distributors, stockists, PCD partners and healthcare professionals.",
  },
  {
    slug: "shipping-policy",
    label: "Shipping Policy",
    metaDescription:
      "Delivery areas, freight terms, order placement and dispatch timelines for bulk stock supplied to registered distributors, stockists and PCD partners across India.",
  },
  {
    slug: "return-policy",
    label: "Return Policy",
    metaDescription:
      "Reporting windows, eligibility and process for returns on bulk stock supplied to registered distributors, stockists and PCD partners.",
  },
] as const;

/** One of the five, looked up by slug. `undefined` for anything else. */
export function editablePage(slug: string) {
  return EDITABLE_PAGES.find((page) => page.slug === slug);
}

/** The slug of an editable static page, narrowed from `EDITABLE_PAGES`. */
export type EditablePageSlug = (typeof EDITABLE_PAGES)[number]["slug"];

export function isEditablePageSlug(value: string): value is EditablePageSlug {
  return EDITABLE_PAGES.some((page) => page.slug === value);
}
