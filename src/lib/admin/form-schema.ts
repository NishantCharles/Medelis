import { z } from "zod";

/**
 * The pieces every panel form's schema needs.
 *
 * Lifted out of `product-schema.ts` when the second module arrived rather than
 * copied into it: the transform rules decide what reaches the database as
 * `NULL` versus `""`, and two modules disagreeing about that is a bug nobody
 * would think to look for.
 *
 * **Nothing here may import from `src/db`.** These modules are pulled into
 * client components — a form and its action share one schema, which is the
 * whole point — and `src/db/id.ts` reaches for `node:crypto`, which is a build
 * error in that bundle.
 *
 * Three of the original pieces now live in `src/lib/forms.ts` and are
 * re-exported below: the public enquiry forms need the same transforms, and
 * nothing on the public side may import this layer. Import them from either
 * place — there is one definition.
 */

export { flattenIssues, ID_PATTERN, optionalText, type FieldErrors } from "@/lib/forms";

/**
 * Repeater fields are entered one-per-line rather than as dynamic row editors.
 * At this content size that is faster to use and far less to maintain, and it
 * round-trips cleanly — the loader stores one row per line.
 *
 * A repeater whose rows carry several fields cannot use this and needs a real
 * row editor; `RangeForm`'s categories are the first of those.
 */
export const linesToArray = (max: number) =>
  z
    .string()
    // Defaulted before the transform, not after. In Zod 4 a `.default()` on a
    // piped transform must match the transform's *output* type, so defaulting
    // the input is both simpler and correct.
    .default("")
    .transform((v) =>
      v
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, max),
    );

/**
 * An optional outbound web address, refused unless it is an absolute
 * `http(s)` URL.
 *
 * Two rules, both load-bearing:
 *
 * - **The scheme is whitelisted, not merely required.** The value ends up in
 *   an `href` on the public site, and `javascript:` in an `href` executes.
 *   Zod's own `.url()` accepts any scheme, so it is not enough on its own.
 * - **A missing scheme is refused, never guessed.** Prefixing `https://` onto
 *   a bare host saves one keystroke and produces a dead link every time the
 *   target only serves `http` — and a dead link on the homepage is the exact
 *   failure this field exists to avoid. The message names the remedy instead.
 */
export const optionalUrl = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => (v === "" ? undefined : v))
    .optional()
    .refine(
      (value) => {
        if (value === undefined) return true;
        try {
          const { protocol } = new URL(value);
          return protocol === "http:" || protocol === "https:";
        } catch {
          // Not a URL at all lands here, and reads the same to an operator as
          // a URL this will not accept.
          return false;
        }
      },
      {
        message:
          "Paste the full web address, including the https:// at the front. Nothing else is accepted here.",
      },
    );

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A sort-order field, with every message written for an operator. */
export const sortOrderField = () =>
  z.coerce
    .number({ error: "Sort order must be a whole number." })
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative.")
    .max(9999, "Sort order must be 9999 or less.")
    .default(0);

/** Turns a title into a slug suggestion. Never overwrites a typed one. */
export function slugify(value: string, max = 160): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max);
}
