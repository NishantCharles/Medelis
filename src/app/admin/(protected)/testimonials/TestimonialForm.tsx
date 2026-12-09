"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconAlert, IconSpinner, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ImageField from "@/components/admin/ImageField";
import { TESTIMONIAL_LIMITS } from "@/lib/admin/testimonial-schema";
import {
  removeTestimonial,
  saveTestimonial,
  type TestimonialFormState,
} from "./actions";

export interface TestimonialFormValues {
  authorName: string;
  designation: string;
  company: string;
  photoUrl: string;
  quote: string;
  sortOrder: string;
  isApproved: boolean;
}

interface TestimonialFormProps {
  /** `null` creates; a UUID edits that testimonial. */
  testimonialId: string | null;
  initial: TestimonialFormValues;
  /** Approved quotes other than this one — what the band shows without it. */
  otherApproved: number;
}

const EMPTY: TestimonialFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `TestimonialForm`.
 *
 * Defined inside, every render would create a new component *type*, so React
 * would unmount and remount each input on any state change — and a remounted
 * uncontrolled input falls back to its default, silently wiping whatever had
 * been typed. This is written up in `src/app/admin/CLAUDE.md`.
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
  min?: number | string;
  max?: number | string;
  /** The schema's limit, so the browser stops typing where the server refuses. */
  maxLength?: number;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

function TextField({
  defaultValue,
  placeholder,
  type = "text",
  min,
  max,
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
        min={min}
        max={max}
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

type AreaFieldProps = Omit<FieldShellProps, "children"> & {
  defaultValue: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
};

function AreaField({
  defaultValue,
  placeholder,
  rows = 4,
  maxLength,
  onChange,
  ...shell
}: AreaFieldProps) {
  return (
    <FieldShell {...shell}>
      <textarea
        id={shell.name}
        name={shell.name}
        rows={rows}
        maxLength={maxLength}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={onChange}
        aria-invalid={shell.error ? "true" : undefined}
        aria-describedby={shell.error ? `${shell.name}-error` : undefined}
        className="adm-textarea"
      />
    </FieldShell>
  );
}

/**
 * The create and edit form for one testimonial, one component for both.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 *
 * The approval checkbox is the one control in the panel that is deliberately
 * *not* convenient: it is unticked on a new record, it sits in a section of
 * its own, and the note beside it names what the tick asserts. See
 * `src/lib/admin/testimonial-schema.ts`.
 */
export default function TestimonialForm({
  testimonialId,
  initial,
  otherApproved,
}: TestimonialFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveTestimonial.bind(null, testimonialId),
    EMPTY,
  );

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through these, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record
   * as loaded — losing the very edit being corrected.
   */
  const text = (name: keyof TestimonialFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    const loaded = initial[name];
    return typeof loaded === "string" ? loaded : "";
  };

  const bool = (name: keyof TestimonialFormValues) => {
    const echoed = echo?.[name];
    return typeof echoed === "boolean" ? echoed : Boolean(initial[name]);
  };

  /**
   * The quote's length, shown live.
   *
   * Counted against the schema's limit, which `maxLength` also enforces in
   * the browser. It is there mostly because the cards sit side by side in a
   * two-column grid, so a quote at twice the length of its neighbour is a
   * layout problem an operator cannot see from this screen.
   */
  const [quoteLength, setQuoteLength] = useState(() => text("quote").trim().length);

  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const onDelete = () => {
    // The delete button only renders for an existing record; this narrows the
    // id for the compiler.
    if (testimonialId === null) return;

    startDelete(async () => {
      await removeTestimonial(testimonialId);
      setConfirming(false);
      router.push("/admin/testimonials");
    });
  };

  return (
    /*
     * Keyed on the attempt counter so a rejected submit remounts the form —
     * React resets the form element after an action runs, which clears a
     * checkbox's `checked` without telling React. Remounting rebuilds the DOM
     * from the echoed values, so the two cannot disagree. It matters more here
     * than anywhere else in the panel: the checkbox in question is the
     * approval.
     */
    <form key={state.attempt} action={formAction}>
      {errors.form && (
        <p className="adm-error mb-4" role="alert">
          <IconAlert className="w-4 h-4 flex-shrink-0 mt-px" />
          {errors.form}
        </p>
      )}

      {/* ---------------------------------------------------- the quote */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">The quote</h2>
            <p className="adm-hint mt-0.5">
              In the partner’s own words, as they wrote them. No efficacy, comparative or cure
              claims — a quote is not exempt from that because someone else said it.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <AreaField
              name="quote"
              label="Quote"
              wide
              rows={6}
              required
              error={errors.quote}
              hint={
                quoteLength > 0
                  ? `${quoteLength} characters of ${TESTIMONIAL_LIMITS.quote}. The cards sit side by side, so quotes of roughly one length look best together.`
                  : "The card renders this as one block. Two or three sentences is the shape the band is built for."
              }
              maxLength={TESTIMONIAL_LIMITS.quote}
              defaultValue={text("quote")}
              onChange={(event) => setQuoteLength(event.target.value.trim().length)}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- who said it */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Who said it</h2>
            <p className="adm-hint mt-0.5">
              The caption under the quote. Only the name is required — designation and firm are
              rendered together after it when they are there.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="authorName"
              label="Name"
              required
              error={errors.authorName}
              hint="Shown in full, and its first letter becomes the avatar when there is no photograph."
              maxLength={TESTIMONIAL_LIMITS.authorName}
              defaultValue={text("authorName")}
              placeholder="Rakesh Menon"
            />

            <TextField
              name="company"
              label="Firm"
              error={errors.company}
              hint="The distributor, stockist or hospital they speak for."
              maxLength={TESTIMONIAL_LIMITS.company}
              defaultValue={text("company")}
              placeholder="Sunrise Distributors"
            />

            <TextField
              name="designation"
              label="Designation"
              wide
              error={errors.designation}
              hint="Their role at that firm. Left empty, the caption is just the firm."
              maxLength={TESTIMONIAL_LIMITS.designation}
              defaultValue={text("designation")}
              placeholder="Managing Partner"
            />

            <ImageField
              name="photoUrl"
              label="Photograph"
              wide
              folder="testimonials"
              value={text("photoUrl")}
              error={errors.photoUrl}
              hint="Optional, and square. Rendered as a 44px circle, so a head-and-shoulders crop is what works — without one the card shows the initial instead, which is a finished state, not a placeholder."
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- approval */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Approval and placement</h2>
            <p className="adm-hint mt-0.5">
              A testimonial has no page of its own. Approved, it appears in the band on the
              homepage and on <span className="adm-mono">/about</span> — both, or neither.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="sortOrder"
              label="Sort order"
              type="number"
              min={0}
              max={9999}
              error={errors.sortOrder}
              hint={
                otherApproved === 0
                  ? "Low numbers first. This would be the only approved quote, so it takes the full width of the band on its own."
                  : `Low numbers first. There ${otherApproved === 1 ? "is 1 other approved quote" : `are ${otherApproved} other approved quotes`}, so the band is a two-column grid and this decides where in it this card falls.`
              }
              defaultValue={text("sortOrder")}
            />

            {/*
              Unticked by default, and the only gate in the panel that is. A
              quote on the site without the author's written permission is the
              client's liability, not a content mistake — so the tick is an
              assertion someone makes, never a state a record drifts into.
            */}
            <label className="adm-check adm-col-2">
              <input type="checkbox" name="isApproved" defaultChecked={bool("isApproved")} />
              <span className="adm-check-text">
                Approved for publication
                <span className="adm-check-note">
                  Tick this only once the author has given permission in writing for this quote
                  and this attribution to appear on the site. Until then the record is kept and
                  the card stays off both pages. Withdrawing the tick removes it again
                  immediately.
                </span>
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending
            ? "Saving…"
            : testimonialId === null
              ? "Create testimonial"
              : "Save changes"}
        </button>
        <Link href="/admin/testimonials" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {testimonialId !== null && (
          <>
            <span className="adm-form-foot-spacer" />
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={pending || deleting}
              className="adm-btn adm-btn-danger"
            >
              <IconTrash className="w-4 h-4" />
              Delete
            </button>
          </>
        )}
      </div>

      {testimonialId !== null && (
        <ConfirmDialog
          open={confirming}
          title="Delete this testimonial?"
          body="If it was approved it comes off the homepage and the about page immediately. The record and the photograph are kept; you can restore it from the Deleted filter."
          confirmLabel="Delete testimonial"
          busy={deleting}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </form>
  );
}
