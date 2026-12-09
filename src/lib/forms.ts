import { z } from "zod";

/**
 * Form primitives shared by every form in the app — the panel's and the
 * public site's.
 *
 * These lived in `src/lib/admin/form-schema.ts` until the public enquiry forms
 * needed the same three rules. They are not panel-specific and never were: the
 * transforms decide what reaches the database as `NULL` rather than `""`, and a
 * public form disagreeing with the panel about that is a bug nobody would think
 * to look for. `src/lib/admin/form-schema.ts` re-exports them, so no panel
 * module's imports changed.
 *
 * They live here rather than there for a layering reason as well:
 * `src/lib/admin/` is the panel's data layer and nothing on the public side may
 * import it. A pure Zod helper is not data access, but the rule is worth
 * keeping categorical.
 *
 * **Nothing here may import from `src/db`.** Every one of these modules is
 * pulled into a client component — a form and its action share one schema,
 * which is the whole point — and `src/db/id.ts` reaches for `node:crypto`,
 * which is a build error in that bundle.
 */

/** Trims, then turns "" into undefined so empty inputs become NULL, not "". */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    // Zod's default overflow message names the internal check rather than the
    // remedy. Every message here can reach an operator or a visitor, so none of
    // them are left as defaults.
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => (v === "" ? undefined : v))
    .optional();

/**
 * A record id, as it arrives from a form: the hyphenated UUID every table's
 * `id` column holds.
 *
 * Written out rather than imported from `src/db/id.ts`, which pulls in
 * `node:crypto` — see the note at the top of this file.
 */
export const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Field-keyed errors, the shape every form in the app renders. */
export type FieldErrors = Partial<Record<string, string>>;

export function flattenIssues(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    // First message per field wins; a field with two problems only has room
    // for one line of help under it.
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}
