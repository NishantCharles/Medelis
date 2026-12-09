import { z } from "zod";
import { CONTACT_SETTING_KEYS, type ContactField } from "@/lib/content/rules";
import { optionalText } from "./form-schema";

/**
 * The one definition of a valid contact block, shared by `ContactForm` and the
 * server action.
 *
 * This is the eighth panel module and the first **settings** module, so most of
 * the CRUD pattern does not apply: there is one record, it always exists, it is
 * never created and never deleted. What is genuinely new is the validation
 * posture, and it is the opposite of every other module's.
 *
 * **Almost every field here is required.** Elsewhere in the panel a field is
 * optional and its section conditional — a product carrying only a composition
 * still renders as a finished page, which is `src/lib/content/CLAUDE.md`'s
 * rule. Nothing in the chrome does that with a contact value. `Header` renders
 * the locality, the country and a `tel:` link unconditionally; `Footer` renders
 * the address line, both numbers and an email; `EnquirySection` renders all
 * three plus the postal block; `organizationSchema()` puts the lot into
 * structured data on every page. So an emptied field is not a section that
 * hides itself — it is a dead `tel:` link, a stray comma or a bare hyphen on
 * **every page of the site at once**, with a 200 on all of them.
 *
 * That is the whole argument for refusing blanks here, and each message names
 * where the value ends up rather than saying the field is required.
 *
 * `emailSales` is the one exception, and only because the footer already has a
 * written fallback to the general address.
 *
 * Nothing in this module imports `src/db` — `ContactForm` is a client component
 * and shares this schema with the action, which is the point.
 */

export { flattenIssues, type FieldErrors } from "./form-schema";
export { CONTACT_SETTING_KEYS, type ContactField } from "@/lib/content/rules";

/** An email address, checked the same way wherever one appears here. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * A phone number as an operator types it for display — "+91 998 229 9977".
 *
 * Two rules, and the second is the one that matters.
 *
 * The stored value is a **display** string: it goes on the page as typed, and
 * separately through `toDialable()`, which strips everything but digits and a
 * leading `+` to build the `tel:` and `wa.me` hrefs. So the punctuation is free
 * — spaces, dashes and brackets are all fine — but **what survives the strip
 * has to be dialable**, and that is what is checked. A number typed as
 * "998-229" is a plausible-looking string that produces a `tel:998229` in the
 * bar at the top of every page.
 *
 * Ten digits is the Indian minimum without a country code and fifteen is
 * E.164's ceiling, so the range covers a local number and a fully qualified one
 * without accepting something that cannot be dialled at either length.
 */
const phoneField = (label: string, where: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is needed — it is ${where}, so an empty one is a dead link there.`)
    .max(40, `Keep ${label.toLowerCase()} under 40 characters.`)
    .refine((value) => /^[+0-9 ()-]+$/.test(value), {
      message:
        "Digits, spaces, brackets, dashes and a leading + only. Write it the way it should read on the site.",
    })
    .refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      {
        message:
          "That is not a dialable number. Include the country code and the full number — between 10 and 15 digits once the spacing is taken out.",
      },
    );

/**
 * A line an operator may not leave blank, with the message naming the place it
 * shows rather than saying "required".
 */
const requiredLine = (label: string, max: number, where: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is needed — it is ${where}, and an empty one leaves a gap there.`)
    .max(max, `Keep ${label.toLowerCase()} under ${max} characters.`);

/** An email address that has to be there, with the message naming where it goes. */
const requiredEmail = (where: string) =>
  z
    .string()
    .trim()
    .min(1, `An email address is needed — it is ${where}.`)
    .max(255, "Keep the email address under 255 characters.")
    .refine((value) => EMAIL_PATTERN.test(value), {
      message: "That is not an email address. Check for a missing @ or a mistyped domain.",
    });

/**
 * An Indian PIN code: exactly six digits, and the first is never 0.
 *
 * This is the module's reason to exist in one field. The live database held
 * `56002` — a five-digit PIN, one keystroke short of Bengaluru's `560023` —
 * and it rendered as "Bengaluru-56002" in the utility bar of every page, in
 * the footer, on the contact page and in the `PostalAddress` of the structured
 * data. Nothing objected, because a `varchar` takes it and every consumer
 * interpolates it. The column cannot hold this rule and no other layer was ever
 * going to, so it lives here.
 */
const postalCodeField = () =>
  z
    .string()
    .trim()
    .min(1, "A PIN code is needed — it is in the address on every page.")
    .refine((value) => /^[1-9][0-9]{5}$/.test(value), {
      message:
        "An Indian PIN code is exactly six digits and does not start with 0. A short one reads as a typo in the address on every page — 560023, not 56002.",
    });

export const contactSchema = z.object({
  /** The utility bar, the footer and the enquiry card all dial this one. */
  phone: phoneField("A phone number", "the number in the bar at the top of every page"),

  /**
   * Required, not optional. The footer and the enquiry card both render it on
   * its own line with its own `tel:` link and no fallback, so an empty one is a
   * row labelled "WhatsApp" linking nowhere.
   */
  whatsapp: phoneField("A WhatsApp number", "a labelled row in the footer and the enquiry card"),

  /** The general enquiry desk. A `mailto:` in the header, footer and enquiry card. */
  email: requiredEmail("the mailto: link in the header on every page"),

  /**
   * The only optional field in the module, and optional for a reason that is
   * in the code rather than assumed: `Footer` falls back to the general
   * address when this is unset, so leaving it empty leaves no blank.
   *
   * `optionalText` turns "" into `undefined`, which is what clears the row —
   * and `getContact()` treats an empty string and a missing key identically
   * for the same reason.
   */
  emailSales: optionalText(255).refine(
    (value) => value === undefined || EMAIL_PATTERN.test(value),
    {
      message:
        "That is not an email address. Leave it empty to show the general enquiry address in the footer instead.",
    },
  ),

  /** Street line only. City, PIN and country are separate so schema.org can use them. */
  address: requiredLine("A street address", 300, "the address line in the footer"),

  /**
   * City and PIN are joined by `formatLocality()` into "Bengaluru-560023",
   * which is the utility bar's whole location label — an empty city renders it
   * as a bare "-560023".
   */
  city: requiredLine("A city", 120, "half of the location shown in the top bar"),

  state: requiredLine("A state", 120, "part of the postal address in the footer"),

  postalCode: postalCodeField(),

  /**
   * Shown upper-cased beside the locality in the utility bar, and part of the
   * full address line. Not a picker: the company is Indian, and a country list
   * would be ninety-nine options of theatre around one real answer.
   */
  country: requiredLine("A country", 120, "shown beside the city in the top bar"),
});

export type ContactInput = z.output<typeof contactSchema>;

/**
 * The nine fields, in the order the form and the loader present them.
 *
 * Derived from `CONTACT_SETTING_KEYS` rather than retyped, so a tenth setting
 * is one line in `rules.ts` plus a field on the schema above — never a list to
 * keep in step by hand.
 */
export const CONTACT_FIELDS = Object.keys(CONTACT_SETTING_KEYS) as ContactField[];
