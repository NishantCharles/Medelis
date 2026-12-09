"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RANGE_ICONS, slugify } from "@/lib/admin/range-schema";
import { MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import { IconAlert, IconSpinner, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ImageField from "@/components/admin/ImageField";
import CategoryRows, { type CategoryRow } from "./CategoryRows";
import {
  removeRange,
  saveRange,
  type RangeDeleteRefusal,
  type RangeFormState,
} from "./actions";

export interface RangeFormValues {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  longDescription: string;
  iconName: string;
  imageUrl: string;
  sortOrder: string;
  isPublished: boolean;
  categories: CategoryRow[];
}

interface RangeFormProps {
  /** `null` creates; a UUID edits that range. */
  rangeId: string | null;
  initial: RangeFormValues;
  /** Published products in this range. Drives the delete warning. */
  publishedProducts?: number;
}

const EMPTY: RangeFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `RangeForm`.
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
  min?: number;
  max?: number;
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
};

function AreaField({ defaultValue, placeholder, rows = 4, ...shell }: AreaFieldProps) {
  return (
    <FieldShell {...shell}>
      <textarea
        id={shell.name}
        name={shell.name}
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={shell.error ? "true" : undefined}
        aria-describedby={shell.error ? `${shell.name}-error` : undefined}
        className="adm-textarea"
      />
    </FieldShell>
  );
}

/**
 * The create and edit form for a therapeutic range, one component for both.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 */
export default function RangeForm({ rangeId, initial, publishedProducts = 0 }: RangeFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveRange.bind(null, rangeId), EMPTY);

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through these, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record
   * as loaded — losing the very edit being corrected.
   */
  const text = (name: keyof RangeFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    const loaded = initial[name];
    return typeof loaded === "string" ? loaded : "";
  };

  const bool = (name: keyof RangeFormValues) => {
    const echoed = echo?.[name];
    return typeof echoed === "boolean" ? echoed : Boolean(initial[name]);
  };

  /** The category rows, rebuilt from the echo's four parallel arrays. */
  const echoedRows = (): CategoryRow[] | null => {
    const labels = echo?.categoryLabel;
    if (!Array.isArray(labels)) return null;

    const column = (name: string) => {
      const value = echo?.[name];
      return Array.isArray(value) ? value : [];
    };
    const notes = column("categoryNote");
    const molecules = column("categoryMolecules");
    const icons = column("categoryIcon");

    return labels.map((label, index) => ({
      label,
      note: notes[index] ?? "",
      molecules: molecules[index] ?? "",
      iconName: icons[index] ?? "",
    }));
  };

  /**
   * Zod reports a bad card as `categories.2.note`. The row number is the one
   * the operator can count down the screen to, so the message names it —
   * a bare "Keep this under 300 characters" under a section of twelve
   * identical rows is not an error message, it is a puzzle.
   */
  const categoryErrors = Object.entries(errors)
    .filter(([key]) => key === "categories" || key.startsWith("categories."))
    .map(([key, message]) => {
      const [, index, field] = key.split(".");
      if (index === undefined || field === undefined) return message ?? "";
      return `Card ${Number(index) + 1}, ${field === "iconName" ? "icon" : field}: ${message}`;
    })
    .filter(Boolean);

  const [slug, setSlug] = useState(() => text("slug"));
  /** Once the slug has been edited by hand, stop suggesting one. */
  const [slugTouched, setSlugTouched] = useState(text("slug") !== "");

  const [confirming, setConfirming] = useState(false);
  const [refusal, setRefusal] = useState<RangeDeleteRefusal | null>(null);
  const [deleting, startDelete] = useTransition();

  const onDelete = () => {
    // The delete button only renders for an existing range; this narrows the
    // id for the compiler.
    if (rangeId === null) return;

    startDelete(async () => {
      const blocked = await removeRange(rangeId);
      setConfirming(false);

      // The action refuses rather than stranding products with no range. Show
      // what it said instead of pretending the delete happened.
      if (blocked) {
        setRefusal(blocked);
        return;
      }

      router.push("/admin/ranges");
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
              What the range is called, and the address it lives at. A range sits at the root
              of the site — <span className="adm-mono">/cardiology</span>, not
              <span className="adm-mono"> /ranges/cardiology</span>.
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
              hint="The heading on the range page and the name in the site navigation."
              defaultValue={text("title")}
              placeholder="Cardiology Range"
              onChange={(event) => {
                if (!slugTouched) setSlug(slugify(event.target.value, 120));
              }}
            />

            <FieldShell
              name="slug"
              label="URL address"
              required
              error={errors.slug}
              hint={
                rangeId === null
                  ? "Suggested from the title until you edit it."
                  : "Changing this changes a root-level address that is linked from every page. Existing links to the old one will 404."
              }
            >
              <span className="adm-input-wrap">
                <span className="adm-input-prefix">/</span>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value);
                  }}
                  placeholder="cardiology"
                  aria-invalid={errors.slug ? "true" : undefined}
                  aria-describedby={errors.slug ? "slug-error" : undefined}
                  className="adm-input"
                />
              </span>
            </FieldShell>

            <TextField
              name="shortTitle"
              label="Badge name"
              error={errors.shortTitle}
              hint='The short form shown on a product card — "Cardiology" where the title is "Cardiology Range". Falls back to the title.'
              defaultValue={text("shortTitle")}
              placeholder="Cardiology"
            />

            <FieldShell
              name="iconName"
              label="Icon"
              error={errors.iconName}
              hint="Drawn in the badge on the homepage grid and at the top of the range page."
            >
              <select
                id="iconName"
                name="iconName"
                defaultValue={text("iconName")}
                aria-invalid={errors.iconName ? "true" : undefined}
                className="adm-select"
              >
                <option value="">No icon</option>
                {RANGE_ICONS.map((icon) => (
                  <option key={icon.value} value={icon.value}>
                    {icon.label}
                  </option>
                ))}
              </select>
            </FieldShell>

            <AreaField
              name="description"
              label="Short description"
              required
              wide
              rows={2}
              error={errors.description}
              hint="One or two lines. Used on the homepage card and as the page's meta description."
              defaultValue={text("description")}
              placeholder="Antihypertensives, lipid-lowering agents and angina management formulations."
            />

            <AreaField
              name="longDescription"
              label="Long description"
              wide
              rows={5}
              error={errors.longDescription}
              hint="The opening paragraph of the range page. Falls back to the short description when empty. No efficacy, comparative or cure claims."
              defaultValue={text("longDescription")}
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
              Where the range sits in the navigation, and the photograph at the top of its
              page.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <ImageField
              name="imageUrl"
              label="Range image"
              folder="ranges"
              value={text("imageUrl")}
              error={errors.imageUrl}
              hint="Shown beside the introduction on the range page. Leave it empty to keep the stock photograph shipped for this range."
            />

            <div className="adm-field gap-3">
              <TextField
                name="sortOrder"
                label="Sort order"
                type="number"
                min={0}
                max={9999}
                error={errors.sortOrder}
                hint="Lower comes first, in the navigation and in the homepage grid."
                defaultValue={text("sortOrder")}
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
                    Unpublished keeps the record but removes the page, the navigation link and
                    the sitemap entry. Its products keep their own pages.
                  </span>
                </span>
              </label>

              {/* The threshold is not a setting, so it is stated rather than
                  offered — an operator who publishes a range with two products
                  and sees nothing appear has no way to guess why. */}
              {rangeId !== null && publishedProducts < MIN_PRODUCTS_PER_RANGE && (
                <p className="adm-hint">
                  This range holds {publishedProducts}{" "}
                  {publishedProducts === 1 ? "published product" : "published products"}. A
                  range stays hidden from the site until it has {MIN_PRODUCTS_PER_RANGE},
                  however it is set here.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- categories */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">What&rsquo;s in this range</h2>
            <p className="adm-hint mt-0.5">
              The cards below the introduction. Descriptive only — they do not decide which
              products appear, and a card&rsquo;s SKU count is worked out by matching its
              molecules against the range&rsquo;s products.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <CategoryRows initial={echoedRows() ?? initial.categories} errors={categoryErrors} />
        </div>
      </section>

      {/* ---------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending ? "Saving…" : rangeId === null ? "Create range" : "Save changes"}
        </button>
        <Link href="/admin/ranges" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {rangeId !== null && (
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

      {rangeId !== null && (
        <>
          <ConfirmDialog
            open={confirming}
            title={`Delete ${initial.title || "this range"}?`}
            body="Its page, its place in the navigation and its sitemap entry all go, along with its cards. The record is kept — you can restore it from the Deleted filter. Products that would be left with no range at all will block the delete."
            confirmLabel="Delete range"
            busy={deleting}
            onConfirm={onDelete}
            onCancel={() => setConfirming(false)}
          />

          {/*
            A second dialog rather than a flash message: the operator asked a
            question in a dialog and this is the answer to it, so it belongs in
            the same place they are already looking.
          */}
          <ConfirmDialog
            open={refusal !== null}
            title="This range still has products"
            body={
              refusal
                ? `${refusal.reason} Move ${
                    refusal.products.length === 1 ? "it" : "them"
                  } into another range first: ${refusal.products.join(", ")}.`
                : ""
            }
            confirmLabel="Open the product list"
            tone="primary"
            busy={false}
            onConfirm={() => {
              setRefusal(null);
              router.push(`/admin/products?range=${rangeId}`);
            }}
            onCancel={() => setRefusal(null)}
          />
        </>
      )}
    </form>
  );
}
