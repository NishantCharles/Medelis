"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconPencil, IconRestore } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import type { SeoEntityType } from "@/lib/admin/seo-schema";
import { clearSeo } from "./actions";

interface RowActionsProps {
  entityType: SeoEntityType;
  entityId: string;
  label: string;
  /** How many of the five fields this record's override sets. */
  overrideFields: number;
}

/**
 * Edit, and clear the override — for one record on the SEO list.
 *
 * **There is no bin icon here, and there must never be one.** Every row is a
 * product, a range, an article or a policy page that another module owns, and
 * a delete control on this screen would be a delete of somebody else's record
 * dressed up as a metadata action. What can be undone here is the override,
 * which is why the second button is a restore arrow and reads "Back to
 * automatic": it puts the page back to the tags it works out for itself.
 *
 * It is withheld entirely when there is no override, rather than shown
 * disabled — there is no state to return to, so the control has nothing to
 * say.
 */
export default function RowActions({
  entityType,
  entityId,
  label,
  overrideFields,
}: RowActionsProps) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="adm-row-acts">
      <Link
        href={`/admin/seo/${entityType}/${entityId}/edit`}
        aria-label={`Edit the search tags for ${label}`}
        className="adm-icon-btn"
      >
        <IconPencil className="w-4 h-4" />
      </Link>

      {overrideFields > 0 && (
        <>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Put ${label} back to its automatic tags`}
            className="adm-icon-btn"
          >
            <IconRestore className="w-4 h-4" />
          </button>

          <ConfirmDialog
            open={confirming}
            title={`Put ${label} back to automatic tags?`}
            body="The wording written here is set aside and the page goes back to working its own title and description out from the record. Nothing about the record itself changes, and writing anything into this screen again brings the old wording's row back rather than starting a second one."
            confirmLabel="Back to automatic"
            tone="primary"
            busy={pending}
            onConfirm={() =>
              startTransition(async () => {
                await clearSeo(entityType, entityId);
                setConfirming(false);
              })
            }
            onCancel={() => setConfirming(false)}
          />
        </>
      )}
    </div>
  );
}
