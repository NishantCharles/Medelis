"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { estimateReadMinutes, slugify } from "@/lib/admin/insight-schema";
import { IconAlert, IconSpinner, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ImageField from "@/components/admin/ImageField";
import { removeInsight, saveInsight, type InsightFormState } from "./actions";

export interface InsightFormValues {
  slug: string;
  title: string;
  categoryId: string;
  newCategory: string;
  excerpt: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  readTimeMinutes: string;
  publishedAt: string;
  isPublished: boolean;
}

interface InsightFormProps {
  /** `null` creates; a UUID edits that article. */
  insightId: string | null;
  categories: { id: string; name: string }[];
  initial: InsightFormValues;
}

const EMPTY: InsightFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `InsightForm`.
 *
 * Defined inside, every render would create a new component *type*, so React
 * would unmount and remount each input on any state change — and a remounted
 * uncontrolled input falls back to its default, silently wiping whatever had
 * been typed. This is written up in `src/app/admin/CLAUDE.md`; it cost a full
 * round of debugging the first time.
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
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

function TextField({
  defaultValue,
  placeholder,
  type = "text",
  min,
  max,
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
 * The create and edit form for an insight article, one component for both.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 */
export default function InsightForm({ insightId, categories, initial }: InsightFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveInsight.bind(null, insightId), EMPTY);

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through these, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record
   * as loaded — losing the very edit being corrected.
   */
  const text = (name: keyof InsightFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    const loaded = initial[name];
    return typeof loaded === "string" ? loaded : "";
  };

  const bool = (name: keyof InsightFormValues) => {
    const echoed = echo?.[name];
    return typeof echoed === "boolean" ? echoed : Boolean(initial[name]);
  };

  const [slug, setSlug] = useState(() => text("slug"));
  /** Once the slug has been edited by hand, stop suggesting one. */
  const [slugTouched, setSlugTouched] = useState(text("slug") !== "");

  /**
   * The derived reading time, shown live under the field.
   *
   * The same function the action uses when the field is left empty, so the
   * number on screen is the number that will be stored — not an approximation
   * of it.
   */
  const [estimate, setEstimate] = useState(() => estimateReadMinutes(text("body")));

  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const onDelete = () => {
    // The delete button only renders for an existing article; this narrows the
    // id for the compiler.
    if (insightId === null) return;

    startDelete(async () => {
      await removeInsight(insightId);
      setConfirming(false);
      router.push("/admin/insights");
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

      {/* ---------------------------------------------------- identity */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Identity</h2>
            <p className="adm-hint mt-0.5">
              The headline, the address it lives at, and the topic it is filed under. Written
              for stockists and PCD partners — not for patients.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="title"
              label="Title"
              required
              error={errors.title}
              hint="The headline on the article and on every card that links to it."
              defaultValue={text("title")}
              placeholder="Choosing between metformin combinations for a diabetic range"
              onChange={(event) => {
                if (!slugTouched) setSlug(slugify(event.target.value, 200));
              }}
            />

            <FieldShell
              name="slug"
              label="URL address"
              required
              error={errors.slug}
              hint={
                insightId === null
                  ? "Suggested from the title until you edit it."
                  : "Changing this changes a published address. Existing links to the old one will 404."
              }
            >
              <span className="adm-input-wrap">
                <span className="adm-input-prefix">/insights/</span>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value);
                  }}
                  placeholder="metformin-combinations-guide"
                  aria-invalid={errors.slug ? "true" : undefined}
                  aria-describedby={errors.slug ? "slug-error" : undefined}
                  className="adm-input"
                />
              </span>
            </FieldShell>

            <FieldShell
              name="categoryId"
              label="Topic"
              error={errors.categoryId}
              hint="Drawn as the badge on the card, and as a filter chip on the index. Leave it unset and the badge reads “Insight”."
            >
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={text("categoryId")}
                aria-invalid={errors.categoryId ? "true" : undefined}
                className="adm-select"
              >
                <option value="">No topic</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FieldShell>

            <TextField
              name="newCategory"
              label="Or a new topic"
              error={errors.newCategory}
              hint="Typing here creates the topic and files this article under it, whatever the picker says. A name that already exists is reused rather than duplicated."
              defaultValue={text("newCategory")}
              placeholder="Distribution Guidance"
            />

            <AreaField
              name="excerpt"
              label="Summary"
              wide
              rows={2}
              error={errors.excerpt}
              hint="One or two lines. Used as the page's meta description and in search results; the opening paragraph stands in when it is empty."
              defaultValue={text("excerpt")}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- article */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Article</h2>
            <p className="adm-hint mt-0.5">
              Plain text. Leave a blank line between paragraphs — that is the only structure
              stored, and it is what the page splits on. No efficacy, comparative or cure
              claims.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <AreaField
              name="body"
              label="Body"
              wide
              rows={16}
              error={errors.body}
              hint="An article with no body still publishes: the page renders its title, date and image alone."
              defaultValue={text("body")}
              onChange={(event) => setEstimate(estimateReadMinutes(event.target.value))}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- listing */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Listing</h2>
            <p className="adm-hint mt-0.5">
              The cover image, the date the index is ordered by, and whether it is on the site.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <ImageField
              name="imageUrl"
              label="Cover image"
              folder="insights"
              value={text("imageUrl")}
              error={errors.imageUrl}
              hint="Shown at the top of the article and on every card linking to it. Leave it empty to fall back to the stock photograph."
            />

            <div className="adm-field gap-3">
              <TextField
                name="imageAlt"
                label="Image alt text"
                error={errors.imageAlt}
                hint="Describes the photograph for a screen reader. Falls back to the title."
                defaultValue={text("imageAlt")}
              />

              <TextField
                name="publishedAt"
                label="Publication date"
                type="date"
                required
                error={errors.publishedAt}
                hint="Orders the index — newest first — and prints on every card."
                defaultValue={text("publishedAt")}
              />

              <TextField
                name="readTimeMinutes"
                label="Reading time"
                type="number"
                min={1}
                max={240}
                error={errors.readTimeMinutes}
                hint={
                  estimate
                    ? `Minutes. Left empty, the body works out to ${estimate}.`
                    : "Minutes. Left empty, it is worked out from the body."
                }
                defaultValue={text("readTimeMinutes")}
              />

              <label className="adm-check">
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={bool("isPublished")}
                />
                <span className="adm-check-text">
                  Published
                  <span className="adm-check-note">
                    Unpublished keeps the record but removes the page, its cards on the
                    homepage and the index, and its sitemap entry.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending ? "Saving…" : insightId === null ? "Create article" : "Save changes"}
        </button>
        <Link href="/admin/insights" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {insightId !== null && (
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

      {insightId !== null && (
        <ConfirmDialog
          open={confirming}
          title={`Delete ${initial.title || "this article"}?`}
          body="Its page, its cards on the homepage and the index, and its sitemap entry all go. The record is kept — you can restore it from the Deleted filter, and its address stays reserved until you do."
          confirmLabel="Delete article"
          busy={deleting}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </form>
  );
}
