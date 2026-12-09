"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconAlert, IconSpinner, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ImageField from "@/components/admin/ImageField";
import { removeLogo, saveLogo, type LogoFormState } from "./actions";

export interface LogoFormValues {
  name: string;
  logoUrl: string;
  linkUrl: string;
  sortOrder: string;
  isPublished: boolean;
}

interface LogoFormProps {
  /** `null` creates; a UUID edits that logo. */
  logoId: string | null;
  initial: LogoFormValues;
  /** Published logos other than this one — what the wall shows without it. */
  otherPublished: number;
}

const EMPTY: LogoFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `LogoForm`.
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

/**
 * The create and edit form for one client logo, one component for both.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 *
 * The smallest form in the panel, and the only one where the upload is
 * required rather than optional — see `src/lib/admin/logo-schema.ts`. The
 * `type="url"` on the link field is deliberately *not* relied on for anything:
 * the browser's own check accepts `javascript:` happily, so the rule that
 * matters is the server's.
 */
export default function LogoForm({ logoId, initial, otherPublished }: LogoFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveLogo.bind(null, logoId), EMPTY);

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through these, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record
   * as loaded — losing the very edit being corrected.
   */
  const text = (name: keyof LogoFormValues) => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    const loaded = initial[name];
    return typeof loaded === "string" ? loaded : "";
  };

  const bool = (name: keyof LogoFormValues) => {
    const echoed = echo?.[name];
    return typeof echoed === "boolean" ? echoed : Boolean(initial[name]);
  };

  /**
   * The name, tracked live, purely so the form can say what the `alt` text
   * will be.
   *
   * Not decoration: this is the one module whose required text field exists
   * mainly for the benefit of people who never see the image, and an operator
   * typing an internal shorthand into it has no other way to notice.
   */
  const [altPreview, setAltPreview] = useState(() => text("name").trim());

  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const onDelete = () => {
    // The delete button only renders for an existing record; this narrows the
    // id for the compiler.
    if (logoId === null) return;

    startDelete(async () => {
      await removeLogo(logoId);
      setConfirming(false);
      router.push("/admin/logos");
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

      {/* ---------------------------------------------------- the mark */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">The mark</h2>
            <p className="adm-hint mt-0.5">
              A partner&rsquo;s logo is their trademark. Add one only where there is
              permission to display it — that is a written agreement, not a setting on this
              screen, and nothing here can check it for you.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-form-grid">
            <ImageField
              name="logoUrl"
              label="Logo file"
              wide
              required
              folder="logos"
              value={text("logoUrl")}
              error={errors.logoUrl}
              hint="Required — this entry is the image. A transparent PNG or WebP is what works: the wall renders it 32–40px tall on the site's own tinted ground, so a logo baked onto a white rectangle shows as a white box. Wide, short marks are expected and accepted."
            />

            <TextField
              name="name"
              label="Firm"
              required
              error={errors.name}
              hint={
                altPreview
                  ? `The image's alt text will read “${altPreview}”.`
                  : "Becomes the image's alt text, so write the firm as a reader would say it — not an internal shorthand."
              }
              defaultValue={text("name")}
              placeholder="Sunrise Distributors"
              onChange={(event) => setAltPreview(event.target.value.trim())}
            />

            <TextField
              name="linkUrl"
              label="Website"
              type="url"
              error={errors.linkUrl}
              hint="Optional. Given one, the mark becomes a link that opens in a new tab. Paste the whole address including https:// — a bare domain is refused rather than guessed at."
              defaultValue={text("linkUrl")}
              placeholder="https://example.com"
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
              A logo has no page of its own. Published, it appears in the wall on the homepage
              and on <span className="adm-mono">/about</span> — both, or neither.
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
                otherPublished === 0
                  ? "Low numbers first. This would be the only published mark, so it stands alone in the centre of the wall."
                  : `Low numbers first. There ${otherPublished === 1 ? "is 1 other published mark" : `are ${otherPublished} other published marks`}, so this decides where along the wall this one falls.`
              }
              defaultValue={text("sortOrder")}
            />

            <label className="adm-check adm-col-2">
              <input type="checkbox" name="isPublished" defaultChecked={bool("isPublished")} />
              <span className="adm-check-text">
                Published
                <span className="adm-check-note">
                  On the homepage and the about page as soon as this is saved. Clear it to keep
                  the record and its file while taking the mark off both pages — which is what
                  to do the moment a partner asks for their logo to come down.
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
          {pending ? "Saving…" : logoId === null ? "Add logo" : "Save changes"}
        </button>
        <Link href="/admin/logos" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>

        {logoId !== null && (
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

      {logoId !== null && (
        <ConfirmDialog
          open={confirming}
          title="Delete this logo?"
          body="If it was published it comes off the homepage and the about page immediately. The record and the image file are kept; you can restore it from the Deleted filter."
          confirmLabel="Delete logo"
          busy={deleting}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </form>
  );
}
