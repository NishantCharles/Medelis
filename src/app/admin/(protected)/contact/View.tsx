"use client";

import { use } from "react";
import { useQueryParams } from "@/demo/client";
import { getContactForEdit } from "@/lib/admin/contact";
import { CONTACT_FIELDS, CONTACT_SETTING_KEYS } from "@/lib/admin/contact-schema";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconAlert, IconCheckCircle } from "@/components/admin/icons";
import ContactForm, { type ContactFormValues } from "./ContactForm";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * The contact details screen: one form, no list.
 *
 * The eighth panel module and the first one in Settings. Everything the CRUD
 * modules put on a list screen — the toolbar, the pager, the publish switch,
 * the row actions, the Deleted filter — has nothing to act on here, because
 * there is exactly one contact block and it always exists. What is left is the
 * form, and the two things the operator cannot see from it: when the block was
 * last touched, and whether the site can currently read all of it.
 */
export default function ContactView() {

  const params = useQueryParams();
  const saved = one(params.saved);

  const record = use(getContactForEdit());

  const initial = record.values satisfies ContactFormValues;

  /*
   * Which keys the site cannot read, worked out the way `getContact()` sees it:
   * a key with no row and a key stored empty both come back as "" there, so
   * both count. `deletedKeys` is separate because it has a different cause and
   * a different remedy — see `readContactSettings`.
   */
  const blankFields = CONTACT_FIELDS.filter(
    (field) => field !== "emailSales" && record.values[field].trim() === "",
  );

  /** "1 change" / "4 changes", or the no-op case the action reports separately. */
  const savedCount = saved === "none" ? 0 : Number(saved);
  const showSaved = saved !== undefined && (saved === "none" || Number.isFinite(savedCount));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Contact details</h1>
          <p className="adm-page-lede">
            The one place the site reads a phone number, an email address or an address from.
            These values are in the bar at the top of every page, in the footer of every page,
            on the contact page and in the structured data search engines read — so a change
            here changes the whole site at once, and there is nothing to publish.
          </p>
        </div>
      </div>

      {showSaved && (
        <p className="adm-flash mt-5" role="status">
          <span className="adm-flash-icon">
            <IconCheckCircle className="w-4 h-4" />
          </span>
          <span>
            {savedCount === 0 ? (
              <>
                Nothing to save — what was submitted is what was already stored. No pages were
                rebuilt.
              </>
            ) : (
              <>
                <strong className="font-semibold">
                  {savedCount} {savedCount === 1 ? "detail" : "details"}
                </strong>{" "}
                saved. Every page has been refreshed, because the header and footer are on all of
                them.
              </>
            )}
          </span>
        </p>
      )}

      {/*
        A key with no row at all, which is a different situation from a key
        stored empty: it means the seed has not run against this database, and
        nothing else in the panel would ever say so. Worth its own notice —
        saving the form creates the missing rows.
      */}
      {record.missingKeys.length > 0 && (
        <p className="adm-notice mt-5">
          <span className="adm-notice-icon">
            <IconAlert className="w-4 h-4" />
          </span>
          <span>
            {record.missingKeys.length} of these {CONTACT_FIELDS.length} settings have no row in
            the database yet ({record.missingKeys.map((f) => CONTACT_SETTING_KEYS[f]).join(", ")}
            ). The site is reading them as empty. Saving this form creates them.
          </span>
        </p>
      )}

      {/*
        Only reachable by hand-run SQL — there is no delete path in this module
        — but the site is already reading an empty value for those keys and
        nothing else anywhere would report it.
      */}
      {record.deletedKeys.length > 0 && (
        <p className="adm-notice mt-5">
          <span className="adm-notice-icon">
            <IconAlert className="w-4 h-4" />
          </span>
          <span>
            {record.deletedKeys.length} of these settings are marked deleted in the database, so
            the site is reading them as empty. Saving this form brings them back.
          </span>
        </p>
      )}

      {/*
        Stored but empty. Distinct from the notice above, and it matters: these
        are required fields, so an empty one is a gap the operator can close
        right here — and until they do, the chrome on every page is rendering a
        dead link or a stray separator.
      */}
      {blankFields.length > 0 && record.missingKeys.length === 0 && (
        <p className="adm-notice mt-5">
          <span className="adm-notice-icon">
            <IconAlert className="w-4 h-4" />
          </span>
          <span>
            {blankFields.length} of these details are stored empty, so the header and footer are
            rendering a gap on every page. Every field below except the sales email has to be
            filled in.
          </span>
        </p>
      )}

      <p className="adm-hint mt-5 mb-5">
        {record.updatedAt
          ? `Last changed ${formatPanelDateTime(record.updatedAt)}.`
          : "Never changed from the panel."}{" "}
        These details are client-supplied and have never had written sign-off — do not invent a
        value to fill a gap.
      </p>

      <ContactForm initial={initial} />
    </>
  );
}
