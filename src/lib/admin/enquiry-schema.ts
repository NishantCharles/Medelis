/**
 * The enquiry inbox's vocabulary: the two enum columns, their labels, and the
 * parsers that turn a URL parameter or an action argument into one.
 *
 * Named `*-schema.ts` like the other six modules and holding no Zod schema,
 * because this is the one module with no form: the records arrive from the
 * public site and the panel writes exactly one column. What the other modules
 * put in a schema — the contract a form and its action share — is here reduced
 * to "which of these three values is it", so that is what this file is.
 *
 * Imported by client components (the toolbar, the status control), so nothing
 * here may reach for `src/db`. The unions are written out rather than derived
 * from the Drizzle enums for that reason, and a mismatch would be caught by the
 * insert: MySQL rejects a value outside the column's enum.
 */

export const ENQUIRY_TYPES = ["product", "batch", "general", "franchise"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/**
 * What each type is called on screen.
 *
 * Not the raw column value: "batch" alone does not say that it came from
 * somebody's shortlist, and the difference between a batch and a product
 * enquiry is the difference between one call and one quotation.
 */
export const TYPE_LABELS: Record<EnquiryType, string> = {
  product: "Product",
  batch: "Cart batch",
  general: "General",
  franchise: "Franchise",
};

/** Where each type is submitted from — the sentence the detail screen prints. */
export const TYPE_SOURCE: Record<EnquiryType, string> = {
  product: "Sent from the enquiry modal on a product page.",
  batch: "Sent from the enquiry cart, covering the whole shortlist.",
  general: "Sent from the contact form.",
  franchise: "A PCD territory application from the franchise page.",
};

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

/**
 * What each status means, written for whoever is working the queue.
 *
 * Worth stating on screen: three statuses with no definitions is three people
 * using them three ways, and the count in the rail is only meaningful if "new"
 * means the same thing to everybody.
 */
export const STATUS_HELP: Record<EnquiryStatus, string> = {
  new: "Nobody has replied yet. This is the number in the sidebar.",
  contacted: "Somebody has answered and is waiting on the customer.",
  closed: "Finished — quoted, converted or not going anywhere.",
};

/**
 * The badge class per status, in one place.
 *
 * The dashboard's recent-enquiry list had its own copy of this map before the
 * module existed. Two tables showing the same status in different colours is
 * the kind of drift nobody reports and everybody notices.
 */
export const STATUS_BADGE: Record<EnquiryStatus, string> = {
  new: "adm-badge-info",
  contacted: "adm-badge-warn",
  closed: "adm-badge-ok",
};

export function parseEnquiryType(value: unknown): EnquiryType | undefined {
  return typeof value === "string" && (ENQUIRY_TYPES as readonly string[]).includes(value)
    ? (value as EnquiryType)
    : undefined;
}

export function parseEnquiryStatus(value: unknown): EnquiryStatus | undefined {
  return typeof value === "string" && (ENQUIRY_STATUSES as readonly string[]).includes(value)
    ? (value as EnquiryStatus)
    : undefined;
}
