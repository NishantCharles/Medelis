"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { parseProse, type ProseSpan } from "@/lib/admin/page-schema";
import { IconAlert, IconSpinner } from "@/components/admin/icons";
import SectionRows, { type SectionRow } from "./SectionRows";
import { savePage, type PageFormState } from "./actions";

/** The two contact values the `{email}` and `{phone}` tokens resolve to. */
export interface PreviewContact {
  email: string;
  phone: string;
}

export interface PageFormValues {
  title: string;
  intro: string;
  sections: SectionRow[];
}

interface PageFormProps {
  pageId: string;
  /** The route this page is served at. Fixed — it is a folder in the repo. */
  slug: string;
  initial: PageFormValues;
  contact: PreviewContact;
  /** The row is flagged or unpublished, so saving will put it back on the site. */
  hidden: boolean;
}

const EMPTY: PageFormState = { errors: {}, attempt: 0 };

/*
 * Field components at module scope, not inside `PageForm`.
 *
 * Defined inside, every render would create a new component *type*, so React
 * would unmount and remount each input on any state change — and a remounted
 * uncontrolled input falls back to its default, silently wiping whatever had
 * been typed. This form sets state on **every keystroke** to drive its preview,
 * so it would fire on the first character, exactly as it would on the contact
 * form. Written up in `src/app/admin/CLAUDE.md`.
 */

interface FieldShellProps {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

function FieldShell({ name, label, error, hint, required, children }: FieldShellProps) {
  return (
    <div className="adm-field">
      <label htmlFor={name} className="adm-field-label">
        {label}
        {required && <span className="text-[var(--adm-danger)] ml-0.5">*</span>}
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
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

function TextField({ defaultValue, placeholder, onChange, ...shell }: TextFieldProps) {
  return (
    <FieldShell {...shell}>
      <input
        id={shell.name}
        name={shell.name}
        type="text"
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
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
};

function AreaField({ defaultValue, rows = 4, onChange, ...shell }: AreaFieldProps) {
  return (
    <FieldShell {...shell}>
      <textarea
        id={shell.name}
        name={shell.name}
        rows={rows}
        defaultValue={defaultValue}
        onChange={onChange}
        aria-invalid={shell.error ? "true" : undefined}
        aria-describedby={shell.error ? `${shell.name}-error` : undefined}
        className="adm-textarea"
      />
    </FieldShell>
  );
}

/*
 * The preview, and the reason it exists.
 *
 * These bodies are written in a small format — a line is a paragraph, `- `
 * makes a bullet, `**bold**` emphasises, and `{email}`, `{phone}` and
 * `{contact}` become the three links — and a textarea cannot show any of that.
 * Nine input boxes could not show that the PIN read `56002` either, which is
 * the same lesson from the contact module: where what is typed is not what is
 * rendered, the form owes a preview.
 *
 * It runs **`parseProse`, the same function the public page renders through**,
 * rather than an approximation of it. A second parser that agrees today and
 * drifts after any change to the first is worse than no preview at all — the
 * contact form's four lines call the site's own three formatters for exactly
 * this reason.
 *
 * The type is the panel's, not the site's: this is a proof of structure, not a
 * mock-up of the page.
 */
function PreviewSpans({ spans, contact }: { spans: ProseSpan[]; contact: PreviewContact }) {
  return (
    <>
      {spans.map((span, index) => {
        if (span.kind === "bold") {
          return (
            <strong key={index} className="font-semibold text-[var(--adm-fg)]">
              {span.text}
            </strong>
          );
        }
        if (span.kind === "token") {
          const text =
            span.token === "email"
              ? contact.email
              : span.token === "phone"
                ? contact.phone
                : "distribution desk";
          return (
            <span key={index} className="text-[var(--adm-info)] font-semibold underline">
              {text}
            </span>
          );
        }
        return <span key={index}>{span.text}</span>;
      })}
    </>
  );
}

function PreviewBody({ body, contact }: { body: string; contact: PreviewContact }) {
  const blocks = parseProse(body);

  if (blocks.length === 0) {
    return <p className="adm-hint">Nothing here yet.</p>;
  }

  return (
    <div className="flex flex-col gap-1.5">
      {blocks.map((block, index) =>
        block.kind === "list" ? (
          <ul key={index} className="flex flex-col gap-1 list-disc pl-5">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="text-[13px] text-[var(--adm-fg-2)] leading-relaxed">
                <PreviewSpans spans={item} contact={contact} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index} className="text-[13px] text-[var(--adm-fg-2)] leading-relaxed">
            <PreviewSpans spans={block.spans} contact={contact} />
          </p>
        ),
      )}
    </div>
  );
}

/**
 * The edit form for one static page. There is no create counterpart.
 *
 * Validation is not duplicated here. The action runs the shared Zod schema and
 * returns field-keyed messages, which is the only way client and server rules
 * cannot drift apart.
 */
export default function PageForm({ pageId, slug, initial, contact, hidden }: PageFormProps) {
  const [state, formAction, pending] = useActionState(savePage.bind(null, pageId), EMPTY);

  const errors = state.errors;
  const echo = state.values;

  /**
   * Uncontrolled fields read their default through this, not from `initial`.
   *
   * React resets an uncontrolled form once its action completes, so a submit
   * rejected by validation would otherwise clear the form back to the record as
   * loaded — losing the very edit being corrected.
   */
  const text = (name: "title" | "intro") => {
    const echoed = echo?.[name];
    if (typeof echoed === "string") return echoed;
    return initial[name];
  };

  /** The rows to rebuild from, after a rejection as well as on first load. */
  const initialRows: SectionRow[] = (() => {
    const headings = echo?.sectionHeading;
    const bodies = echo?.sectionBody;
    if (Array.isArray(headings) && Array.isArray(bodies)) {
      return headings.map((heading, index) => ({ heading, body: bodies[index] ?? "" }));
    }
    return initial.sections;
  })();

  // The mirror the preview reads. The inputs stay uncontrolled — this is a
  // screen where the typing is the work, and a re-render between every
  // keystroke and the character that caused it is the cost of controlling them.
  const [title, setTitle] = useState(() => text("title"));
  const [intro, setIntro] = useState(() => text("intro"));
  const [sections, setSections] = useState<SectionRow[]>(initialRows);

  /**
   * Zod reports `sections.2.heading`, which is not a field anybody can see.
   * Turned into "Section 3, heading: …" and rendered against the row number
   * `.adm-repeat-index` draws — the `CategoryRows` answer to the same problem.
   */
  const sectionErrors = Object.entries(errors)
    .filter(([key]) => key.startsWith("sections."))
    .map(([key, message]) => {
      const [, index, field] = key.split(".");
      if (index === undefined || field === undefined) return message ?? "";
      return `Section ${Number(index) + 1}, ${field === "heading" ? "heading" : "text"}: ${message}`;
    })
    .filter(Boolean);

  // `sections` with no index is the array's own rule — "at least one section".
  const sectionsFormError = errors["sections"];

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

      {hidden && (
        <p className="adm-error mb-4" role="alert">
          <IconAlert className="w-4 h-4 flex-shrink-0 mt-px" />
          This page is not being served right now — <span className="adm-mono">/{slug}</span>{" "}
          returns a 404 while every page on the site links to it from the footer. Nothing in
          this panel can put a page into that state, so it was set directly on the database.
          Saving here puts it back.
        </p>
      )}

      {/* ---------------------------------------------------- the page */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">The page</h2>
            <p className="adm-hint mt-0.5">
              The heading at the top of <span className="adm-mono">/{slug}</span>, the last
              crumb in its breadcrumb and the browser tab. The address itself is fixed — it is
              a route in the codebase and a fixed entry in the sitemap.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <TextField
            name="title"
            label="Title"
            required
            error={errors.title}
            hint="The footer links to this page under its own fixed label, so renaming the title here does not rename that link."
            defaultValue={text("title")}
            onChange={(event) => setTitle(event.target.value)}
          />

          <div className="mt-4">
            <AreaField
              name="intro"
              label="Lead paragraph"
              rows={4}
              error={errors.intro}
              hint="Sits between the “Last updated” line and the first section. Two of the five pages have none, and that is a finished state — leave it empty and the first section follows straight on."
              defaultValue={text("intro")}
              onChange={(event) => setIntro(event.target.value)}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- sections */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Sections</h2>
            <p className="adm-hint mt-0.5">
              Each one is a heading and the text under it, in this order.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          {/*
            The format, stated where it is used. It is four rules and no HTML:
            anything else typed here prints exactly as typed, which is the point
            of a closed format on a page an operator edits.
          */}
          <div className="adm-hint mb-4">
            <p>How the text is read:</p>
            <ul className="list-disc pl-5 mt-1 flex flex-col gap-0.5">
              <li>Each line is its own paragraph. Blank lines are ignored.</li>
              <li>
                {/* The marker is a hyphen *and* a space, and a trailing space
                    inside a span collapses in HTML — so it is described rather
                    than shown, or the hint is ambiguous about the one
                    character that matters. */}
                A line beginning with a hyphen and a space —{" "}
                <span className="adm-mono">-&nbsp;like&nbsp;this</span> — is a bullet.
                Consecutive ones become one list.
              </li>
              <li>
                <span className="adm-mono">**like this**</span> is bold.
              </li>
              <li>
                <span className="adm-mono">{"{email}"}</span>,{" "}
                <span className="adm-mono">{"{phone}"}</span> and{" "}
                <span className="adm-mono">{"{contact}"}</span> become links, filled in from
                Contact details — so an address changed there changes here too. Never type an
                email address or a phone number out.
              </li>
            </ul>
          </div>

          {sectionsFormError && (
            <p className="adm-field-error mb-3">{sectionsFormError}</p>
          )}

          <SectionRows
            initial={initialRows}
            errors={sectionErrors}
            onRowsChange={setSections}
          />
        </div>
      </section>

      {/* ---------------------------------------------------- preview */}
      <section className="adm-card adm-form-section">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">What the page will read</h2>
            <p className="adm-hint mt-0.5">
              Rendered through the same parser the public page uses, so this is the structure
              that will be published — not an impression of it.
            </p>
          </div>
        </div>
        <div className="adm-card-body">
          <div data-preview="page" className="flex flex-col gap-5">
            <div>
              <p className="adm-field-label">Heading</p>
              <p className="text-[15px] font-bold text-[var(--adm-fg)] mt-1">
                {title.trim() || "—"}
              </p>
            </div>

            {intro.trim() && (
              <div>
                <p className="adm-field-label">Lead paragraph</p>
                <div className="mt-1">
                  <PreviewBody body={intro} contact={contact} />
                </div>
              </div>
            )}

            {sections.map((section, index) => (
              <div key={index}>
                <p className="text-[14px] font-bold text-[var(--adm-fg)]">
                  {section.heading.trim() || `Section ${index + 1} — no heading yet`}
                </p>
                <div className="mt-1">
                  <PreviewBody body={section.body} contact={contact} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- save bar */}
      <div className="adm-form-foot">
        <button type="submit" disabled={pending} className="adm-btn adm-btn-primary">
          {pending && <IconSpinner className="w-4 h-4" />}
          {pending ? "Saving…" : "Save changes"}
        </button>
        <Link href="/admin/pages" className="adm-btn adm-btn-ghost">
          Cancel
        </Link>
        {/*
          No Delete button, and there must never be one. Every one of these five
          pages is linked from the footer of every page on the site; deleting one
          is five dead links, not a record coming off a list.
        */}
      </div>
    </form>
  );
}
