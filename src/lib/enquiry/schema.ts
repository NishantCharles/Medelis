import { z } from "zod";
import { optionalText } from "@/lib/forms";

/**
 * What a valid enquiry is, shared by each public form and the server action
 * behind it.
 *
 * The same contract the panel's six modules follow — one schema, two consumers,
 * so the browser can never call a submission valid that the database would
 * reject — with one difference that changes several decisions: **the person
 * filling this in is a lead, not an operator.** A refusal here does not send
 * somebody back to a screen they know; it loses the enquiry. So every rule
 * below is either something the database genuinely requires or something the
 * form has always asked for, and nothing is stricter than the form it mirrors.
 *
 * Four forms, four schemas, one base. The variations are real rather than
 * cosmetic — the cart drawer's footer asks for four fields and the franchise
 * application asks for eleven — and a single schema covering all of them would
 * have to make every difference optional, which is the same as not validating
 * it. Each schema states exactly what its own form asks for.
 *
 * Client-importable, so nothing here may reach for `src/db` or `server-only`.
 */

export { flattenIssues, type FieldErrors } from "@/lib/forms";

/** A required free-text field, with the message written for a visitor. */
const requiredText = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .min(min, message)
    .max(max, `Keep this under ${max} characters.`);

/**
 * A phone number as somebody actually types one.
 *
 * Digits are counted after the punctuation is stripped, because "+91 98290
 * 00000", "098290-00000" and "(080) 2345 6789" are all the same number written
 * three ways, and refusing any of them would be refusing a lead over
 * formatting. Ten digits is an Indian mobile, and the ceiling leaves room for a
 * country code and a landline extension.
 *
 * What is *not* done here is normalising it into a canonical form. The panel
 * shows an operator what the person typed, and a number rewritten on the way in
 * is a number that no longer matches what they will read out on the phone.
 */
const mobileField = () =>
  z
    .string()
    .trim()
    .min(1, "A mobile number is required — it is how we reply.")
    .max(40, "Keep the number under 40 characters.")
    .refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      {
        message:
          "Enter a mobile number with at least 10 digits, including the STD or country code.",
      },
    );

/**
 * The address to reply to.
 *
 * Required on every form that asks for it, and every form asks for it: an
 * enquiry we can only answer by telephone is an enquiry that waits for somebody
 * to be free. Zod's own message names the format; this one names the remedy.
 */
const emailField = () =>
  z
    .string()
    .trim()
    .min(1, "An email address is required — rates and territory notes are sent in writing.")
    .max(255, "Keep the address under 255 characters.")
    .pipe(z.email("That does not look like an email address. Check for a missing @ or a typo."));

/**
 * Where the enquiry came from, for attribution.
 *
 * A hidden field the form fills from `usePathname()`, not something anybody
 * types — so it is validated as a path rather than trusted: it is displayed in
 * the panel and linked from there, and an absolute URL in it would turn an
 * internal link into a way out of the inbox to somewhere else. Anything that is
 * not a site-relative path is dropped rather than refused, because a broken
 * hidden field must never cost a lead.
 */
const sourcePathField = () =>
  z
    .string()
    .trim()
    .max(500)
    .transform((value) =>
      value.startsWith("/") && !value.startsWith("//") ? value : undefined,
    )
    .optional();

/**
 * The fields every enquiry form collects.
 *
 * `firmName` is required here because all four forms have marked it required
 * since they were built, and the schema mirrors the form rather than the
 * column: the column is nullable, which is what lets an enquiry taken over the
 * phone and typed in later carry no firm at all.
 */
const enquiryBase = z.object({
  fullName: requiredText(2, 200, "Please give us a name to address the reply to."),
  firmName: requiredText(2, 200, "Please give the name of your firm or agency."),
  mobile: mobileField(),
  email: emailField(),
  sourceUrl: sourcePathField(),
});

/** A city and a state, on the two forms that ask for them. */
const placeFields = {
  city: requiredText(2, 120, "Which city are you in? It decides the territory desk that replies."),
  state: requiredText(2, 120, "Which state are you in?"),
};

/**
 * "Enquire about this product" — the modal on a product page.
 *
 * The message is optional: the product is the enquiry, and asking somebody to
 * describe a requirement they have already stated by opening this modal is how
 * a short form becomes a form nobody finishes.
 */
export const productEnquirySchema = enquiryBase.extend({
  ...placeFields,
  message: optionalText(4000),
});

/**
 * The enquiry cart's footer form.
 *
 * Four fields and no place, because the products are the content of this one
 * and the drawer is deliberately the shortest path in the site from a shortlist
 * to a reply. The territory question can be asked in the reply.
 */
export const batchEnquirySchema = enquiryBase.extend({
  message: optionalText(4000),
});

/**
 * The contact band on the homepage and `/contact`.
 *
 * The only schema where the message is required: with no product attached and
 * no territory application behind it, a general enquiry carrying nothing but a
 * name is not something anybody can act on. The form has always marked that
 * field required, and this is the server saying the same thing.
 */
export const generalEnquirySchema = enquiryBase.extend({
  ...placeFields,
  message: requiredText(
    4,
    4000,
    "Tell us which molecules, strengths or ranges you are looking for.",
  ),
});

/** How long somebody has been in the trade — the franchise form's picker. */
export const EXPERIENCE_OPTIONS = ["new", "1-3", "3-10", "10+"] as const;

/**
 * The PCD franchise application.
 *
 * The widest of the four, and the only one with a child table behind it: a
 * distributor lead and a stock lead have to be distinguishable in the panel,
 * and these are the fields only this form collects.
 */
export const franchiseEnquirySchema = enquiryBase.extend({
  district: requiredText(2, 160, "Which district are you applying for?"),
  state: requiredText(2, 120, "Which state is that district in?"),
  currentBusiness: optionalText(300),
  /**
   * Free text in the column, a picker on the form. Anything that is not one of
   * the offered values is dropped rather than refused — it can only be a
   * hand-edited request, and the answer is not worth losing the application
   * over.
   */
  experience: z
    .string()
    .trim()
    .transform((value) =>
      (EXPERIENCE_OPTIONS as readonly string[]).includes(value) ? value : undefined,
    )
    .optional(),
  /**
   * The range slugs ticked, as a comma-separated string — the shape of the
   * column. Validated as slugs and capped, because these are checkbox values
   * and a checkbox value is caller-controlled like any other input.
   */
  rangesOfInterest: z
    .array(z.string().trim().regex(/^[a-z0-9-]{1,60}$/))
    .max(20)
    .default([])
    .transform((values) => (values.length > 0 ? values.join(",") : undefined)),
  message: optionalText(4000),
});

export type ProductEnquiryInput = z.output<typeof productEnquirySchema>;
export type BatchEnquiryInput = z.output<typeof batchEnquirySchema>;
export type GeneralEnquiryInput = z.output<typeof generalEnquirySchema>;
export type FranchiseEnquiryInput = z.output<typeof franchiseEnquirySchema>;

/**
 * What every enquiry form's action hands back.
 *
 * `ok` rather than a redirect: an enquiry is answered with a thank-you in place
 * — the modal and the drawer have nowhere to redirect *to*, and the two page
 * forms would lose the reader's position on the page.
 *
 * `values` and `attempt` are two of the panel's React traps, which apply
 * equally here: React resets an uncontrolled form once its action completes, so
 * a rejected submit would otherwise clear the very text being corrected, and
 * the form keys itself on `attempt` to rebuild from the echo.
 */
export interface EnquiryFormState {
  ok: boolean;
  errors: Partial<Record<string, string>>;
  values?: Record<string, string>;
  attempt: number;
}

export const EMPTY_ENQUIRY_STATE: EnquiryFormState = { ok: false, errors: {}, attempt: 0 };
