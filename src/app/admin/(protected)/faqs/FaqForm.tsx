"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HOMEPAGE_FAQ_LIMIT } from "@/lib/content/rules";
import { IconAlert, IconSpinner, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { removeFaq, saveFaq, type FaqFormState } from "./actions";

export interface FaqFormValues {
  question: string;
  answer: string;
  groupName: string;
  sortOrder: string;
  isPublished: boolean;
}

interface FaqFormProps {
  /** `null` creates; a UUID edits that question. */
  faqId: string | null;
  /** The groups already in use, offered as a `datalist`. */
  groups: string[];
  initial: FaqFormValues;
}

const EMPTY: FaqFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `FaqForm`.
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
  list?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

function TextField({
  defaultValue,
  placeholder,
  type = "text",
  min,
  max,
  list,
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
        list={list}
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
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
};

function AreaField({ defaultValue, placeholder, rows = 4, onChange, ...shell }: AreaFieldProps) {
  return (
    <FieldShell {...shell}>
      <textarea
        id={shell.name}
        name={shell.name}
        rows={rows}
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
 * The create and edit form for one site FAQ, one component for both.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 */
export default function FaqForm({ faqId, groups, initial }: FaqFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveFaq.bind(null, faqId), EMPTY);

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through these, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record
   * as loaded — losing the very edit being corrected.
   */
  const text = (name: keyof FaqFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    const loaded = initial[name];
    return typeof loaded === "string" ? loaded : "";
  };

  const bool = (name: keyof FaqFormValues) => {
    const echoed = echo?.[name];
    return typeof echoed === "boolean" ? echoed : Boolean(initial[name]);
  };

  /**
   * The answer's length, shown live.
   *
   * Not a validation message — the schema's limit is 4000 and nobody reaches
   * it by accident. It is there because the accordion renders the answer in
   * one block, and a count is the only feedback that says "this has stopped
   * being an answer" before it is on the site.
   */
  const [answerLength, setAnswerLength] = useState(() => text("answer").trim().length);

  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const onDelete = () => {
    // The delete button only renders for an existing question; this narrows
    // the id for the compiler.
    if (faqId === null) return;

    startDelete(async () => {
      await removeFaq(faqId);
      setConfirming(false);
      router.push("/admin/faqs");
    });
  };

  return (
    /*
     * Keyed on the attempt counter so a rejected submit remounts the form —
     * React resets the form element after an action runs, which clears a
     * checkbox's `checked` without telling React. Remounting rebuilds the DOM
     * from the echoed values, so the two cannot disagree.
     */
    <form key={state.attempt} action={formAction}>
      {errors.form && (
        <p className="adm-error mb-4" role="alert">
          <IconAlert className="w-4 h-4 flex-shrink-0 mt-px" />
          {errors.form}
        </p>
      )}

      {/* ---------------------------------------------------- the question */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">The question</h2>
            <p className="adm-hint mt-0.5">
              Written the way a distributor, stockist or PCD partner would ask it — not the way
              it would be filed internally. No efficacy, comparative or cure claims.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <AreaField
              name="question"
              label="Question"
              wide
              rows={2}
              required
              error={errors.question}
              hint="This is the row a visitor clicks, so it has to make sense closed. A question mark is expected."
              defaultValue={text("question")}
              placeholder="What is the minimum order quantity for a first order?"
            />

            <AreaField
              name="answer"
              label="Answer"
              wide
              rows={8}
              required
              error={errors.answer}
              hint={
                answerLength > 0
                  ? `${answerLength} characters. Line breaks are kept; the panel opens as one block, so an answer needing headings belongs in Insights.`
                  : "Line breaks are kept. The panel opens as one block, so an answer needing headings belongs in Insights instead."
              }
              defaultValue={text("answer")}
              onChange={(event) => setAnswerLength(event.target.value.trim().length)}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- placement */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Placement</h2>
            <p className="adm-hint mt-0.5">
              Where it sits on <span className="adm-mono">/faq</span>, and whether it is one of
              the {HOMEPAGE_FAQ_LIMIT} the homepage band shows.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="groupName"
              label="Group"
              list="faq-groups"
              error={errors.groupName}
              hint="A heading on the FAQ page. Leave every question ungrouped for one flat list; group some and the rest gather under “Other questions”. A group already in use keeps its spelling, so pick from the suggestions."
              defaultValue={text("groupName")}
              placeholder="Ordering"
            />
            {/*
              A `datalist`, not a `select` with an "or a new one" box beside it.
              A group is a string on this row rather than a record of its own,
              so there is nothing to create and nothing to pick — only a
              spelling to reuse, which is what the suggestions are for. The
              action still normalises what is typed, because a suggestion list
              is not a constraint.
            */}
            <datalist id="faq-groups">
              {groups.map((group) => (
                <option key={group} value={group} />
              ))}
            </datalist>

            <TextField
              name="sortOrder"
              label="Sort order"
              type="number"
              min={0}
              max={9999}
              error={errors.sortOrder}
              hint={`Low numbers first, within the group. The first ${HOMEPAGE_FAQ_LIMIT} published questions overall are the ones on the homepage.`}
              defaultValue={text("sortOrder")}
            />

            <label className="adm-check adm-col-2">
              <input type="checkbox" name="isPublished" defaultChecked={bool("isPublished")} />
              <span className="adm-check-text">
                Published
                <span className="adm-check-note">
                  Unpublished keeps the record but takes the question off the FAQ page and the
                  homepage band. With no published questions at all, the band hides itself and
                  the FAQ page shows its “ask us directly” panel.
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
          {pending ? "Saving…" : faqId === null ? "Create question" : "Save changes"}
        </button>
        <Link href="/admin/faqs" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {faqId !== null && (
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

      {faqId !== null && (
        <ConfirmDialog
          open={confirming}
          title="Delete this question?"
          body="It comes off the FAQ page and, if it was one of them, off the homepage band — which then pulls the next question up into its place. The record is kept; you can restore it from the Deleted filter."
          confirmLabel="Delete question"
          busy={deleting}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </form>
  );
}
