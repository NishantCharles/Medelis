"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ImageField from "@/components/admin/ImageField";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { IconAlert, IconSpinner } from "@/components/admin/icons";
import { getAssetUrl } from "@/utils/assets";
import {
  absoluteUrl,
  IS_PRODUCTION_SITE,
  renderedTitle,
  ROBOTS_DIRECTIVES,
  type SeoDefaults,
} from "@/lib/seo";
import {
  ENTITY_TYPE_LABELS,
  SEO_DESCRIPTION_IDEAL_MAX,
  SEO_DESCRIPTION_IDEAL_MIN,
  SEO_TITLE_IDEAL_MAX,
  type SeoEntityType,
} from "@/lib/admin/seo-schema";
import { clearSeo, saveSeo, type SeoFormState } from "./actions";

export interface SeoFormValues {
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  robotsDirective: string;
}

interface SeoFormProps {
  entityType: SeoEntityType;
  entityId: string;
  /** What the record is called in the module that owns it. */
  label: string;
  /** Its address on the site, with the trailing slash the site uses. */
  path: string;
  /** The tags this page produces on its own — never re-derived here. */
  derived: SeoDefaults;
  initial: SeoFormValues;
  /** True when at least one of the five is already set. */
  hasOverride: boolean;
  isLive: boolean;
  notLiveNote: string | null;
}

const EMPTY: SeoFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `SeoForm`.
 *
 * Defined inside, every render would create a new component *type*, so React
 * would unmount and remount each input on any state change — and a remounted
 * uncontrolled input falls back to its default, silently wiping whatever had
 * been typed. This form sets state on **every keystroke** to drive its result
 * preview and its two counters, so it would fire on the first character, as it
 * would on the contact form and the pages form. Written up in
 * `src/app/admin/CLAUDE.md`.
 */

interface FieldShellProps {
  name: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}

function FieldShell({ name, label, error, hint, children }: FieldShellProps) {
  return (
    <div className="adm-field">
      <label htmlFor={name} className="adm-field-label">
        {label}
      </label>
      {children}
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
  inputMode?: "text" | "url";
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

function TextField({ defaultValue, placeholder, inputMode, onChange, ...shell }: TextFieldProps) {
  return (
    <FieldShell {...shell}>
      <input
        id={shell.name}
        name={shell.name}
        /*
         * `type="text"` even for the canonical, deliberately. `type="url"` is a
         * second validator that disagrees with the schema — it accepts
         * `javascript:`, which `optionalUrl()` refuses, and it refuses a
         * missing scheme *before* the submit, so that one refusal would arrive
         * as a browser bubble while every other refusal on this screen is an
         * `.adm-field-error` line. The contact form's email fields are the same
         * decision for the same reason.
         */
        type="text"
        inputMode={inputMode}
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
  rows?: number;
  placeholder?: string;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
};

function AreaField({ defaultValue, rows = 3, placeholder, onChange, ...shell }: AreaFieldProps) {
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

/** Wording for the title counter — the judgement, not just the number. */
function titleNote(length: number): string {
  if (length === 0) return "Empty, so the automatic title above is what a visitor sees.";
  if (length > SEO_TITLE_IDEAL_MAX) {
    return `${length} characters. Past about ${SEO_TITLE_IDEAL_MAX} a result list cuts the end off, so put what matters first.`;
  }
  return `${length} characters, which fits in a result without being cut.`;
}

/** The same for the description. */
function descriptionNote(length: number): string {
  if (length === 0) return "Empty, so the automatic description above is what a visitor sees.";
  if (length < SEO_DESCRIPTION_IDEAL_MIN) {
    return `${length} characters. Under about ${SEO_DESCRIPTION_IDEAL_MIN} leaves most of the space in the result unused.`;
  }
  if (length > SEO_DESCRIPTION_IDEAL_MAX) {
    return `${length} characters. Past about ${SEO_DESCRIPTION_IDEAL_MAX} the end is cut off.`;
  }
  return `${length} characters, which is the length a result shows in full.`;
}

/**
 * The form for one record's search tags.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart. What the client *does* own is the preview, and it runs
 * `renderedTitle()` and `absoluteUrl()` — the same two functions the page
 * itself renders through — rather than an approximation that would agree today
 * and drift after any change to either.
 */
export default function SeoForm({
  entityType,
  entityId,
  label,
  path,
  derived,
  initial,
  hasOverride,
  isLive,
  notLiveNote,
}: SeoFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveSeo.bind(null, entityType, entityId),
    EMPTY,
  );

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through this, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record as
   * loaded — losing the very edit being corrected.
   */
  const text = (name: keyof SeoFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    return initial[name];
  };

  // The mirror the preview and the counters read. The inputs stay uncontrolled
  // — this is a screen where the typing is the work, and a re-render between
  // every keystroke and the character that caused it is the cost of
  // controlling them.
  const [metaTitle, setMetaTitle] = useState(() => text("metaTitle"));
  const [metaDescription, setMetaDescription] = useState(() => text("metaDescription"));
  const [canonicalUrl, setCanonicalUrl] = useState(() => text("canonicalUrl"));
  const [robots, setRobots] = useState(() => text("robotsDirective"));

  const [clearing, setClearing] = useState(false);
  const [clearPending, startClearing] = useTransition();

  const effectiveTitle = renderedTitle(derived.title, metaTitle);
  const effectiveDescription = metaDescription.trim() || derived.description;
  const effectiveUrl = canonicalUrl.trim() || absoluteUrl(path);
  const noindex = robots.startsWith("noindex");

  return (
    /*
     * Keyed on the attempt counter so a rejected submit remounts the form —
     * React resets the form element after an action runs, which rebuilds the
     * uncontrolled inputs from their defaults. Remounting rebuilds the DOM from
     * the echoed values instead, so the two cannot disagree.
     */
    <form key={state.attempt} action={formAction}>
      {errors.form && (
        <p className="adm-error mb-4" role="alert">
          <IconAlert className="w-4 h-4 flex-shrink-0 mt-px" />
          {errors.form}
        </p>
      )}

      {!isLive && notLiveNote && (
        <p className="adm-error mb-4" role="alert">
          <IconAlert className="w-4 h-4 flex-shrink-0 mt-px" />
          {notLiveNote} Tags written here are stored and will be correct the moment it is, but
          nothing changes on the site today.
        </p>
      )}

      {/* ------------------------------------------- what the page says now */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">What this page says today</h2>
            <p className="adm-hint mt-0.5">
              Worked out from the record itself, by the same code the page renders through. It
              is what a visitor sees until something below is filled in — and the moment a box
              here is cleared again, it is what they see once more.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="flex flex-col gap-3">
            <div>
              <p className="adm-field-label">Automatic title</p>
              <p className="text-[13px] text-[var(--adm-fg-2)] mt-1 leading-relaxed">
                {renderedTitle(derived.title)}
              </p>
            </div>
            <div>
              <p className="adm-field-label">Automatic description</p>
              <p className="text-[13px] text-[var(--adm-fg-2)] mt-1 leading-relaxed">
                {derived.description || "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- the overrides */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Write your own</h2>
            <p className="adm-hint mt-0.5">
              Every box here is optional and they work one at a time: fill the title and leave
              the description empty and only the title is yours. Empty all five and saving puts
              the page back to automatic.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <TextField
            name="metaTitle"
            label="Title"
            error={errors.metaTitle}
            hint={titleNote(metaTitle.trim().length)}
            placeholder={renderedTitle(derived.title)}
            defaultValue={text("metaTitle")}
            onChange={(event) => setMetaTitle(event.target.value)}
          />

          <div className="mt-4">
            <AreaField
              name="metaDescription"
              label="Description"
              rows={3}
              error={errors.metaDescription}
              hint={descriptionNote(metaDescription.trim().length)}
              placeholder={derived.description}
              defaultValue={text("metaDescription")}
              onChange={(event) => setMetaDescription(event.target.value)}
            />
          </div>

          <div className="adm-form-grid mt-4">
            <ImageField
              name="ogImageUrl"
              label="Share card image"
              wide
              folder="seo"
              value={text("ogImageUrl")}
              error={errors.ogImageUrl}
              hint="The picture that appears when this page's address is pasted into WhatsApp, LinkedIn or X. Leave it empty and the page uses the image it already has — a product's pack shot, an article's photograph. 1200×630 is the size every platform crops to."
            />

            <TextField
              name="canonicalUrl"
              label="Canonical address"
              inputMode="url"
              error={errors.canonicalUrl}
              hint="Leave this empty unless the same words are published somewhere else and that copy is the one that should be credited. A canonical pointing at the wrong address takes this page out of search results, and nothing on the site looks any different when it does."
              placeholder={absoluteUrl(path)}
              defaultValue={text("canonicalUrl")}
              onChange={(event) => setCanonicalUrl(event.target.value)}
            />

            <FieldShell
              name="robotsDirective"
              label="Search engines"
              error={errors.robotsDirective}
              hint={
                IS_PRODUCTION_SITE
                  ? "Leave this on the site default unless there is a reason this one page should be kept out of search results."
                  : "This is not the live site, so every page here is already marked “do not index” and this setting has no effect until the change is deployed. It is still stored."
              }
            >
              <select
                id="robotsDirective"
                name="robotsDirective"
                defaultValue={text("robotsDirective")}
                onChange={(event) => setRobots(event.target.value)}
                aria-invalid={errors.robotsDirective ? "true" : undefined}
                className="adm-select"
              >
                <option value="">Site default</option>
                {ROBOTS_DIRECTIVES.map((directive) => (
                  <option key={directive} value={directive}>
                    {directive}
                  </option>
                ))}
              </select>
            </FieldShell>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- preview */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">What a search result will read</h2>
            <p className="adm-hint mt-0.5">
              The address, the title and the description as they will be published — run
              through the same two functions the page itself uses, not an impression of them.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div data-preview="seo" className="flex flex-col gap-2">
            <p className="text-[12px] text-[var(--adm-fg-3)] break-all">{effectiveUrl}</p>
            <p
              data-preview-title
              className="text-[15px] font-bold text-[var(--adm-info)] leading-snug"
            >
              {effectiveTitle}
            </p>
            <p
              data-preview-description
              className="text-[13px] text-[var(--adm-fg-2)] leading-relaxed"
            >
              {effectiveDescription || "—"}
            </p>

            {noindex && (
              <p className="adm-hint">
                Marked <span className="adm-mono">{robots}</span>, so this page is asking not to
                appear in search results at all. The preview above is what it would read if it
                did.
              </p>
            )}

            {text("ogImageUrl") && (
              <div className="mt-2">
                <p className="adm-field-label">Share card</p>
                <img
                  src={getAssetUrl(text("ogImageUrl"))}
                  alt=""
                  className="mt-1.5 w-full max-w-[320px] rounded-[8px] border border-[var(--adm-line)]"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending ? "Saving…" : "Save changes"}
        </button>
        <Link href="/admin/seo" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {/*
          Not a Delete button, and it is not painted as one. Nothing on this
          screen can remove a record — every one of them belongs to another
          module — so what this undoes is the wording, back to the tags the page
          works out for itself.
        */}
        {hasOverride && (
          <button
            type="button"
            onClick={() => setClearing(true)}
            className="adm-btn adm-btn-secondary"
          >
            Back to automatic
          </button>
        )}
      </div>

      <ConfirmDialog
        open={clearing}
        title={`Put ${label} back to automatic tags?`}
        body={`The wording written here is set aside, and this ${ENTITY_TYPE_LABELS[
          entityType
        ].toLowerCase()} goes back to working its own title and description out from the record. Nothing about the record itself changes, and writing anything into this screen again brings the old wording's row back rather than starting a second one.`}
        confirmLabel="Back to automatic"
        tone="primary"
        busy={clearPending}
        onConfirm={() =>
          startClearing(async () => {
            await clearSeo(entityType, entityId);
            setClearing(false);
            router.push(`/admin/seo?saved=${encodeURIComponent(label)}&outcome=cleared`);
          })
        }
        onCancel={() => setClearing(false)}
      />
    </form>
  );
}
