"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/admin/product-schema";
import { IconAlert, IconSpinner, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ImageField from "@/components/admin/ImageField";
import { removeProduct, saveProduct, type ProductFormState } from "./actions";

export interface ProductFormValues {
  slug: string;
  brandName: string;
  composition: string;
  dosageForm: string;
  packing: string;
  productCode: string;
  strength: string;
  prescriptionType: string;
  shortDescription: string;
  introduction: string;
  uses: string;
  howItWorks: string;
  dosage: string;
  sideEffects: string;
  precautions: string;
  storage: string;
  indications: string;
  benefits: string;
  rangeIds: string[];
  primaryRangeId: string;
  imageUrl: string;
  imageAlt: string;
  isFeatured: boolean;
  isNew: boolean;
  isPublished: boolean;
  sortOrder: string;
}

interface ProductFormProps {
  /** `null` creates; a number edits that product. */
  productId: string | null;
  ranges: { id: string; title: string }[];
  initial: ProductFormValues;
}

const EMPTY: ProductFormState = { errors: {}, attempt: 0 };

/*
 * The field components live at module scope, not inside `ProductForm`.
 *
 * Defined inside, every render would create a new component *type*, so React
 * would unmount and remount each input on any state change — and a remounted
 * uncontrolled input falls back to its default, silently wiping whatever had
 * been typed. It cost a full round of debugging: typing a brand name updated
 * the slug, which re-rendered, which emptied the rest of the form.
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

function FieldShell({
  name,
  label,
  error,
  hint,
  required,
  wide,
  children,
}: FieldShellProps) {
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
  /** Mono, for one-item-per-line list fields. */
  mono?: boolean;
};

function AreaField({
  defaultValue,
  placeholder,
  rows = 4,
  mono,
  ...shell
}: AreaFieldProps) {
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
        className={mono ? "adm-textarea adm-textarea-lines" : "adm-textarea"}
      />
    </FieldShell>
  );
}

function ToggleField({
  name,
  label,
  note,
  defaultChecked,
}: {
  name: string;
  label: string;
  note: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="adm-check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span className="adm-check-text">
        {label}
        <span className="adm-check-note">{note}</span>
      </span>
    </label>
  );
}

/**
 * The create and edit form, one component for both.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart — and it means the browser never calls a product valid
 * that the database would reject.
 */
export default function ProductForm({ productId, ranges, initial }: ProductFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveProduct.bind(null, productId),
    EMPTY,
  );

  const errors = state.errors;

  /**
   * Uncontrolled fields read their default through these, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear a long form back to the
   * record as loaded — losing the very edit being corrected. The action echoes
   * the submitted values back for exactly this.
   */
  const echo = state.values;

  const text = (name: keyof ProductFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    const loaded = initial[name];
    return typeof loaded === "string" ? loaded : "";
  };

  const bool = (name: keyof ProductFormValues) => {
    const echoed = echo?.[name];
    return typeof echoed === "boolean" ? echoed : Boolean(initial[name]);
  };

  /**
   * The range picker is controlled, because the primary-range select can only
   * offer ranges that are actually ticked — offering all six and rejecting the
   * mismatch afterwards is a worse form.
   */
  const [rangeIds, setRangeIds] = useState<string[]>(initial.rangeIds);
  const [primaryRangeId, setPrimaryRangeId] = useState(initial.primaryRangeId);

  const [slug, setSlug] = useState(() => text("slug"));
  /** Once the slug has been edited by hand, stop suggesting one. */
  const [slugTouched, setSlugTouched] = useState(text("slug") !== "");

  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const toggleRange = (id: string, checked: boolean) => {
    const next = checked ? [...rangeIds, id] : rangeIds.filter((r) => r !== id);
    setRangeIds(next);

    // Keep the primary valid: adopt the first tick, and drop it again if the
    // range it pointed at has just been unticked.
    if (checked && next.length === 1) setPrimaryRangeId(id);
    if (!checked && primaryRangeId === id) {
      setPrimaryRangeId(next.length > 0 ? next[0] : "");
    }
  };

  const onDelete = () => {
    // The delete button only renders for an existing product; this narrows the
    // id for the compiler, where the old code reached for a `as number` cast.
    if (productId === null) return;

    startDelete(async () => {
      await removeProduct(productId);
      setConfirming(false);
      // The record is gone, so this screen now points at nothing.
      router.push("/admin/products");
    });
  };

  return (
    /*
     * Keyed on the attempt counter so a rejected submit remounts the form.
     *
     * React resets the form element after an action runs, which clears the
     * `checked` state of a controlled checkbox without telling React — the
     * range ticks would still be set in state while showing empty on screen.
     * Remounting rebuilds the DOM from state and the echoed values together,
     * so the two cannot disagree.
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
              What the product is called and what is in it. The composition is the field this
              audience searches by.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <TextField
              name="brandName"
              label="Brand name"
              required
              error={errors.brandName}
              defaultValue={text("brandName")}
              placeholder="e.g. Medzol 40"
              onChange={(event) => {
                if (!slugTouched) setSlug(slugify(event.target.value));
              }}
            />

            <FieldShell
              name="slug"
              label="URL slug"
              required
              error={errors.slug}
              hint={
                productId === null
                  ? "Suggested from the brand name until you edit it."
                  : "Changing this changes the page address. Existing links to the old one will 404."
              }
            >
              <span className="adm-input-wrap">
                <span className="adm-input-prefix">/products/</span>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value);
                  }}
                  placeholder="medzol-40"
                  aria-invalid={errors.slug ? "true" : undefined}
                  aria-describedby={errors.slug ? "slug-error" : undefined}
                  className="adm-input"
                />
              </span>
            </FieldShell>

            <TextField
              name="composition"
              label="Composition"
              required
              wide
              error={errors.composition}
              hint="Molecule names and strengths as they appear on the pack, joined with a plus sign."
              defaultValue={text("composition")}
              placeholder="Pantoprazole 40mg + Domperidone 30mg"
            />

            <TextField
              name="dosageForm"
              label="Dosage form"
              required
              error={errors.dosageForm}
              defaultValue={text("dosageForm")}
              placeholder="Tablet, Capsule, Syrup, Injection"
            />

            <TextField
              name="packing"
              label="Pack format"
              required
              error={errors.packing}
              defaultValue={text("packing")}
              placeholder="10x10 Alu-Alu"
            />

            <TextField
              name="productCode"
              label="Product code"
              error={errors.productCode}
              hint="Internal reference. Optional."
              defaultValue={text("productCode")}
              placeholder="MDL-014"
            />

            <TextField
              name="strength"
              label="Strength"
              error={errors.strength}
              hint="Only when it is not already stated in the composition."
              defaultValue={text("strength")}
              placeholder="40mg"
            />

            <FieldShell
              name="prescriptionType"
              label="Prescription type"
              wide
              error={errors.prescriptionType}
              hint="Leave unset unless the client has classified this product. Unset shows the stricter disclaimer, which is the safe default — never infer it from the molecule."
            >
              {/* The field spans both columns so its note has room, but a
                  three-option select stretched to 800px looks broken. */}
              <span className="block max-w-[340px]">
                <select
                  id="prescriptionType"
                  name="prescriptionType"
                  defaultValue={text("prescriptionType")}
                  aria-invalid={errors.prescriptionType ? "true" : undefined}
                  className="adm-select"
                >
                  <option value="">Not classified</option>
                  <option value="rx">Rx — prescription only</option>
                  <option value="otc">OTC — over the counter</option>
                </select>
              </span>
            </FieldShell>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- ranges */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Therapeutic ranges</h2>
            <p className="adm-hint mt-0.5">
              A product can sit in several ranges. The primary one supplies its breadcrumb and
              the range shown on its card.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ranges.map((range) => (
              <label key={range.id} className="adm-check adm-check-tile">
                <input
                  type="checkbox"
                  name="rangeIds"
                  value={range.id}
                  checked={rangeIds.includes(range.id)}
                  onChange={(event) => toggleRange(range.id, event.target.checked)}
                />
                <span className="adm-check-text truncate">{range.title}</span>
              </label>
            ))}
          </div>

          {errors.rangeIds && <p className="adm-field-error mt-2.5">{errors.rangeIds}</p>}

          <div className="adm-field mt-4 max-w-[340px]">
            <label htmlFor="primaryRangeId" className="adm-field-label">
              Primary range<span className="text-[var(--adm-danger)] ml-0.5">*</span>
            </label>
            <select
              id="primaryRangeId"
              name="primaryRangeId"
              value={primaryRangeId}
              onChange={(event) => setPrimaryRangeId(event.target.value)}
              aria-invalid={errors.primaryRangeId ? "true" : undefined}
              disabled={rangeIds.length === 0}
              className="adm-select"
            >
              {rangeIds.length === 0 ? (
                <option value="">Tick a range first</option>
              ) : (
                ranges
                  .filter((range) => rangeIds.includes(range.id))
                  .map((range) => (
                    <option key={range.id} value={range.id}>
                      {range.title}
                    </option>
                  ))
              )}
            </select>
            {errors.primaryRangeId && (
              <p className="adm-field-error">{errors.primaryRangeId}</p>
            )}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- listing */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Listing</h2>
            <p className="adm-hint mt-0.5">
              How the product appears in a grid, in search results and in the sitemap.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <AreaField
              name="shortDescription"
              label="Short description"
              wide
              rows={2}
              error={errors.shortDescription}
              hint="One or two lines. Used on cards and as the page meta description."
              defaultValue={text("shortDescription")}
            />

            {/* Keyed on the attempt counter along with the rest of the form,
                so a rejected submit restores the image that was uploaded
                rather than resetting the widget to the saved one. */}
            <ImageField
              name="imageUrl"
              label="Product image"
              value={text("imageUrl")}
              error={errors.imageUrl}
              hint="Shown on the product page and on every card. Replacing it removes the old file once nothing else uses it."
            />

            <TextField
              name="imageAlt"
              label="Image alt text"
              error={errors.imageAlt}
              hint="Describes the pack for a screen reader. Falls back to brand plus composition."
              defaultValue={text("imageAlt")}
            />

            <TextField
              name="sortOrder"
              label="Sort order"
              type="number"
              min={0}
              max={9999}
              error={errors.sortOrder}
              hint="Lower comes first in the catalogue on the site. Ties fall back to the order records were created. The products list in this panel ignores it and shows the newest first."
              defaultValue={text("sortOrder")}
            />

            {/* Paired with Sort order rather than spanning the row: every
                other row here fills both columns, and a lone field left the
                card looking half-finished. */}
            <div className="adm-field gap-3">
              <ToggleField
                name="isPublished"
                label="Published"
                note="Unpublished keeps the record but removes the page, the cards and the sitemap entry."
                defaultChecked={bool("isPublished")}
              />
              <ToggleField
                name="isFeatured"
                label="Featured"
                note="Eligible for the six slots on the homepage."
                defaultChecked={bool("isFeatured")}
              />
              <ToggleField
                name="isNew"
                label="Mark as new"
                note="Shows a New badge on the product card."
                defaultChecked={bool("isNew")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- lists */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Indications and benefits</h2>
            <p className="adm-hint mt-0.5">
              One per line. Each section hides itself on the public page while it is empty.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <AreaField
              name="indications"
              label="Indications"
              rows={6}
              mono
              error={errors.indications}
              hint="Up to 40 lines. Blank lines are dropped."
              defaultValue={text("indications")}
            />
            <AreaField
              name="benefits"
              label="Benefits"
              rows={6}
              mono
              error={errors.benefits}
              hint="Up to 40 lines. Blank lines are dropped."
              defaultValue={text("benefits")}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- long form */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Long-form content</h2>
            <p className="adm-hint mt-0.5">
              All optional, and every one of these sections is conditional — a product with
              only a composition still renders as a finished page. No efficacy, comparative or
              cure claims.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          {/*
            Two per row rather than full width. A textarea spanning the whole
            centred column is ~1200px of prose per line, which is past the
            point where anyone can proof-read it — and it left the card
            looking empty besides.
          */}
          <div className="adm-form-grid">
            <AreaField
              name="introduction"
              label="Introduction"
              error={errors.introduction}
              defaultValue={text("introduction")}
            />
            <AreaField
              name="uses"
              label="Uses"
              error={errors.uses}
              defaultValue={text("uses")}
            />
            <AreaField
              name="howItWorks"
              label="How it works"
              error={errors.howItWorks}
              defaultValue={text("howItWorks")}
            />
            <AreaField
              name="dosage"
              label="Dosage"
              error={errors.dosage}
              defaultValue={text("dosage")}
            />
            <AreaField
              name="sideEffects"
              label="Side effects"
              error={errors.sideEffects}
              defaultValue={text("sideEffects")}
            />
            <AreaField
              name="precautions"
              label="Precautions"
              error={errors.precautions}
              defaultValue={text("precautions")}
            />
            <AreaField
              name="storage"
              label="Storage"
              rows={3}
              error={errors.storage}
              defaultValue={text("storage")}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending ? "Saving…" : productId === null ? "Create product" : "Save changes"}
        </button>
        <Link href="/admin/products" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {productId !== null && (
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

      {productId !== null && (
        <ConfirmDialog
          open={confirming}
          title={`Delete ${initial.brandName || "this product"}?`}
          body="Its page, its cards on the range pages and its sitemap entry all go. Any enquiry that mentioned it stays readable. The record is kept — you can restore it from the Deleted filter."
          confirmLabel="Delete product"
          busy={deleting}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </form>
  );
}
