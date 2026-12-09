"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconExternal, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { STATUS_LABELS, type EnquiryStatus } from "@/lib/admin/enquiry-schema";
import { removeEnquiry, restoreDeletedEnquiry } from "./actions";

interface RowActionsProps {
  id: string;
  name: string;
  status: EnquiryStatus;
  isDeleted: boolean;
  /** Hidden on the detail screen, which is the page the link would open. */
  showOpen?: boolean;
}

/**
 * Open and delete for one enquiry — or restore, once it is deleted.
 *
 * The first action is **Open**, not Edit, and there is no pencil anywhere in
 * this module: an enquiry is somebody's own words and the panel does not have a
 * form that could change them. What the screen behind this link offers is the
 * message, the SKUs, the franchise answers and the status control.
 *
 * A deleted enquiry stays readable, unlike a deleted product, whose edit page
 * 404s. There is no save here to half-resurrect the record with, and deciding
 * whether to restore a lead without being able to read it is not a decision.
 */
export default function RowActions({
  id,
  name,
  status,
  isDeleted,
  showOpen = true,
}: RowActionsProps) {
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="adm-row-acts">
      {showOpen && (
        <Link
          href={`/admin/enquiries/${id}`}
          aria-label={`Open the enquiry from ${name}`}
          className="adm-icon-btn"
        >
          <IconExternal className="w-4 h-4" />
        </Link>
      )}

      {isDeleted ? (
        <>
          <button
            type="button"
            onClick={() => setConfirming("restore")}
            aria-label={`Restore the enquiry from ${name}`}
            className="adm-icon-btn"
          >
            <IconRestore className="w-4 h-4" />
          </button>

          <ConfirmDialog
            open={confirming === "restore"}
            title={`Restore the enquiry from ${name}?`}
            body={`It comes back into the inbox marked ${STATUS_LABELS[status].toLowerCase()}, which is the status it had when it was deleted — a lead that had already been contacted does not become a new one.`}
            confirmLabel="Restore enquiry"
            busy={pending}
            onConfirm={() =>
              startTransition(async () => {
                await restoreDeletedEnquiry(id);
                setConfirming(null);
              })
            }
            onCancel={() => setConfirming(null)}
          />
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setConfirming("delete")}
            aria-label={`Delete the enquiry from ${name}`}
            className="adm-icon-btn adm-icon-btn-danger"
          >
            <IconTrash className="w-4 h-4" />
          </button>

          <ConfirmDialog
            open={confirming === "delete"}
            title={`Delete the enquiry from ${name}?`}
            body="This is for spam and duplicates. A lead you have finished with belongs in Closed instead, where it stays searchable and in the counts. The record is kept either way and can be restored from the Deleted filter."
            confirmLabel="Delete enquiry"
            busy={pending}
            onConfirm={() =>
              startTransition(async () => {
                await removeEnquiry(id);
                setConfirming(null);
              })
            }
            onCancel={() => setConfirming(null)}
          />
        </>
      )}
    </div>
  );
}
