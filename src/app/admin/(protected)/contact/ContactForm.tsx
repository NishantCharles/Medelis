"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { formatFullAddress, formatLocality, toDialable } from "@/lib/content/format";
import type { ContactDetails } from "@/lib/content/types";
import { IconAlert, IconExternal, IconSpinner } from "@/components/admin/icons";
import { saveContactDetails, type ContactFormState } from "./actions";
import type { ContactField } from "@/lib/admin/contact-schema";

export type ContactFormValues = Record<ContactField, string>;

interface ContactFormProps {
  initial: ContactFormValues;
}

const EMPTY: ContactFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `ContactForm`.
 *
 * Defined inside, every render would create a new component *type*, so React
 * would unmount and remount each input on any state change — and a remounted
 * uncontrolled input falls back to its default, silently wiping whatever had
 * been typed. This form updates state on every keystroke to drive the preview
 * below, so it would hit that trap on the first character. It is written up in
 * `src/app/admin/CLAUDE.md`.
 */

interface FieldShellProps {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  /** Span both columns of `.adm-form-grid`. */
  wide?: boolean;
  children: React.ReactNode;
}

function FieldShell({ name, label, error, hint, required, wide, children }: FieldShellProps) {
  return (
    <div className={wide ? "adm-field adm-col-2" : "adm-field"}>
      <label htmlFor={name} className="adm-field-label">
        {label}
        {required && <span className="text-[var(--adm-danger)] ml-0.5">*</span>}
      </label>
      {children}
      {/* The error replaces the hint rather than stacking under it: two lines
          of help below a field push the next row out of alignment. */}
      {error ? (
        <p id={`${name}-error`} className="adm-field-error">
          {error}
        </p>
      ) : (
        hint && <p className="adm-hint">{hint}</p>
      )}
    </div>
  );
}

type TextFieldProps = Omit<FieldShellProps, "children"> & {
  defaultValue: string;
  placeholder?: string;
  type?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  autoComplete?: string;
  autoCapitalize?: string;
  spellCheck?: boolean;
  maxLength?: number;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

/**
 * Note what the two email fields below do **not** use: `type="email"`.
 *
 * They are `type="text"` with `inputMode="email"`, which is deliberate and the
 * one thing about this form worth arguing over.
 *
 * `type="email"` brings the browser's own constraint validation with it, and
 * that is a second validator on a form whose whole design is that the shared
 * Zod schema is the only one. The two disagree in both directions: the browser
 * accepts `a@b`, which this schema refuses for having no top-level domain, and
 * it refuses an address with no `@` **before the submit happens at all** — so
 * that refusal arrives as a browser bubble, in the browser's own wording and
 * position, while every other refusal on the screen is an `.adm-field-error`
 * line under the field. One form, two error systems, and only one of them is
 * the contract the database actually enforces. `verify:contact` found this by
 * submitting an address with no `@` and getting no error at all.
 *
 * `inputMode="email"` keeps the part that matters on a phone — the keyboard
 * with the @ on it — and `autoCapitalize="off"` with `spellCheck={false}` keep
 * the rest of what `type="email"` was doing.
 */
function TextField({
  defaultValue,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  autoCapitalize,
  spellCheck,
  maxLength,
  onChange,
  ...shell
}: TextFieldProps) {
  return (
    <FieldShell {...shell}>
      <input
        id={shell.name}
        name={shell.name}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        spellCheck={spellCheck}
        maxLength={maxLength}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={onChange}
        aria-invalid={shell.error ? "true" : undefined}
        aria-describedby={shell.error ? `${shell.name}-error` : undefined}
        className="adm-input"
      />
    </FieldShell>
  );
}

/**
 * One line of the preview: what a visitor will see, and where.
 *
 * `data-empty` is the same signal `.adm-kv-value` uses elsewhere in the panel,
 * so an unfilled value reads as "nothing was given" rather than as a value.
 */
function PreviewLine({
  name,
  label,
  value,
  where,
}: {
  /** A stable hook for `verify:contact`, which reads these four lines. */
  name: string;
  label: string;
  value: string;
  where: string;
}) {
  const empty = value.trim() === "";
  return (
    <div>
      <span className="adm-kv-label">{label}</span>
      <span
        className="adm-kv-value"
        data-preview={name}
        data-empty={empty ? "true" : undefined}
      >
        {empty ? "— nothing to show" : value}
      </span>
      <span className="adm-hint">{where}</span>
    </div>
  );
}

/**
 * The contact block, as one form. There is no list, no create and no delete:
 * this is a settings screen, and the record always exists.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 */
export default function ContactForm({ initial }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(saveContactDetails, EMPTY);

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through this, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to what was
   * stored — losing the very correction being made. Nine fields is enough for
   * that to mean re-typing the whole block.
   */
  const text = (name: ContactField) => echo?.[name] ?? initial[name] ?? "";

  /**
   * A mirror of the field values, kept only to drive the preview below.
   *
   * The inputs stay uncontrolled — this is a second copy, updated on change,
   * exactly as `FaqForm` keeps its character count. Making the inputs
   * controlled instead would put a re-render between every keystroke and the
   * character it typed, for a panel where the typing is the work.
   */
  const [preview, setPreview] = useState<ContactFormValues>(() => {
    const seed = {} as ContactFormValues;
    for (const field of Object.keys(initial) as ContactField[]) seed[field] = text(field);
    return seed;
  });

  const track = (field: ContactField): React.ChangeEventHandler<HTMLInputElement> => (event) =>
    setPreview((current) => ({ ...current, [field]: event.target.value }));

  /*
   * The preview runs the real formatters over the typed values, not a
   * re-implementation of them.
   *
   * `formatLocality`, `formatFullAddress` and `toDialable` are the same three
   * functions the header, the footer and the enquiry card call, and they are
   * pure and client-safe for exactly this kind of use. A hand-rolled
   * approximation here would be a fourth rendering of the address that could
   * agree with the site today and disagree after any change to one of them —
   * and the point of the panel showing a preview at all is that it is
   * trustworthy.
   *
   * This is the field-level answer to the PIN typo: "Bengaluru-56002" is
   * obvious on this screen and invisible in nine separate input boxes.
   */
  const asContact: ContactDetails = {
    phone: preview.phone,
    whatsapp: preview.whatsapp,
    email: preview.email,
    emailSales: preview.emailSales || undefined,
    address: preview.address,
    city: preview.city,
    state: preview.state,
    postalCode: preview.postalCode,
    country: preview.country,
  };

  const locality = formatLocality(asContact);
  const dialable = toDialable(preview.phone);
  const whatsappDialable = toDialable(preview.whatsapp);

  return (
    /*
     * Keyed on the attempt counter so a rejected submit remounts the form.
     * React resets the form element after an action runs, which clears the DOM
     * back to each input's default without telling React; remounting rebuilds
     * it from the echoed values so the two cannot disagree.
     */
    <form key={state.attempt} action={formAction}>
      {errors.form && (
        <p className="adm-error mb-4" role="alert">
          <IconAlert className="w-4 h-4 flex-shrink-0 mt-px" />
          {errors.form}
        </p>
      )}

      {/* ---------------------------------------------------- how to reach us */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Phone and email</h2>
            <p className="adm-hint mt-0.5">
              Written the way they should read on the site. Spacing and brackets are kept as
              typed; the dialable and <span className="adm-mono">mailto:</span> forms are worked
              out from them.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="phone"
              label="Phone number"
              required
              type="tel"
              inputMode="tel"
              autoComplete="off"
              maxLength={40}
              error={errors.phone}
              hint={
                dialable
                  ? `Dials as ${dialable}. Shown in the bar at the top of every page.`
                  : "Shown in the bar at the top of every page, and dialled from there."
              }
              defaultValue={text("phone")}
              placeholder="+91 998 229 9977"
              onChange={track("phone")}
            />

            <TextField
              name="whatsapp"
              label="WhatsApp number"
              required
              type="tel"
              inputMode="tel"
              autoComplete="off"
              maxLength={40}
              error={errors.whatsapp}
              hint={
                whatsappDialable
                  ? `Dials as ${whatsappDialable}. Its own row in the footer and the enquiry card.`
                  : "Its own row in the footer and the enquiry card, with its own link."
              }
              defaultValue={text("whatsapp")}
              placeholder="+91 964 982 4365"
              onChange={track("whatsapp")}
            />

            <TextField
              name="email"
              label="Enquiry email"
              required
              inputMode="email"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={255}
              error={errors.email}
              hint="The general desk. In the header, the footer and the enquiry card."
              defaultValue={text("email")}
              placeholder="medelishealthcare@gmail.com"
              onChange={track("email")}
            />

            <TextField
              name="emailSales"
              label="Sales email"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={255}
              error={errors.emailSales}
              hint="Optional — the named commercial contact, shown in the footer in place of the enquiry email. Leave it empty and the footer shows the enquiry email instead."
              defaultValue={text("emailSales")}
              placeholder="name@medelishealthcare.com"
              onChange={track("emailSales")}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- the address */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Registered address</h2>
            <p className="adm-hint mt-0.5">
              Held in five parts rather than one block, because the structured data on every page
              needs the city, the PIN and the country separately — and the map link is built from
              the whole of it.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="address"
              label="Street address"
              wide
              required
              autoComplete="off"
              maxLength={300}
              error={errors.address}
              hint="The street line on its own. The city, PIN, state and country are the four fields below."
              defaultValue={text("address")}
              placeholder="C.O. : 131, 1st floor, 2nd A Cross, Magdi Road"
              onChange={track("address")}
            />

            <TextField
              name="city"
              label="City"
              required
              autoComplete="off"
              maxLength={120}
              error={errors.city}
              hint={locality ? `Joins the PIN as “${locality}”.` : "Joined to the PIN code as one label."}
              defaultValue={text("city")}
              placeholder="Bengaluru"
              onChange={track("city")}
            />

            <TextField
              name="postalCode"
              label="PIN code"
              required
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              error={errors.postalCode}
              hint="Six digits. A short one is accepted by the field and reads as a typo in the address on every page, so it is refused here."
              defaultValue={text("postalCode")}
              placeholder="560023"
              onChange={track("postalCode")}
            />

            <TextField
              name="state"
              label="State"
              required
              autoComplete="off"
              maxLength={120}
              error={errors.state}
              hint="Part of the postal address in the footer and the enquiry card."
              defaultValue={text("state")}
              placeholder="Karnataka"
              onChange={track("state")}
            />

            <TextField
              name="country"
              label="Country"
              required
              autoComplete="off"
              maxLength={120}
              error={errors.country}
              hint="Shown upper-cased beside the city in the bar at the top of every page."
              defaultValue={text("country")}
              placeholder="India"
              onChange={track("country")}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- the preview */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">How this reads on the site</h2>
            <p className="adm-hint mt-0.5">
              Built with the same three formatters the header, footer and enquiry card use, so
              this is what the pages will show — not an approximation of it.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-kv" data-testid="contact-preview">
            <PreviewLine
              name="topbar"
              label="Top bar"
              value={
                locality.replace(/^-|-$/g, "") === ""
                  ? ""
                  : `${locality}, ${preview.country.toUpperCase()}`
              }
              where="Beside the phone number on every page."
            />
            <PreviewLine
              name="address"
              label="Footer address"
              value={formatFullAddress(asContact)}
              where="One line, under the wordmark."
            />
            <PreviewLine
              name="phone"
              label="Phone link"
              value={dialable ? `tel:${dialable}` : ""}
              where="What the number in the top bar dials."
            />
            <PreviewLine
              name="email"
              label="Footer email"
              value={preview.emailSales.trim() || preview.email}
              where="The sales address when there is one, the enquiry address otherwise."
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending ? "Saving…" : "Save contact details"}
        </button>
        {/*
          Cancel reloads this screen rather than going anywhere: it is the only
          screen in the module, and a settings form's "cancel" means "give me
          back what is stored". A link to the dashboard would look like the same
          gesture and quietly keep the edits in the browser instead.
        */}
        <Link href="/admin/contact" className="adm-btn adm-btn-ghost">
          Discard changes
        </Link>

        <span className="adm-form-foot-spacer" />
        {/*
          No delete button, and this is the only form in the panel without one.
          Deleting a setting does not take a phone number off the site, it puts
          an empty one there — so there is nothing here for a delete to mean.
        */}
        <a
          href="/contact/"
          target="_blank"
          rel="noopener noreferrer"
          className="adm-btn adm-btn-secondary"
        >
          <IconExternal className="w-4 h-4" />
          View the contact page
        </a>
      </div>
    </form>
  );
}
