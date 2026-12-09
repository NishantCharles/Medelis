"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconPencil, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { removeTestimonial, restoreDeletedTestimonial } from "./actions";

interface RowActionsProps {
  id: string;
  authorName: string;
  isApproved: boolean;
  isDeleted: boolean;
}

/**
 * Edit and delete for one testimonial row — or restore, once it is deleted.
 *
 * A deleted row is not editable: its edit page 404s, because a form whose save
 * would half-resurrect the record is worse than no form. Restore first, then
 * edit.
 */
export default function RowActions({
  id,
  authorName,
  isApproved,
  isDeleted,
}: RowActionsProps) {
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [pending, startTransition] = useTransition();

  if (isDeleted) {
    return (
      <div className="adm-row-acts">
        <button
          type="button"
          onClick={() => setConfirming("restore")}
          aria-label={`Restore the testimonial from ${authorName}`}
          className="adm-icon-btn"
        >
          <IconRestore className="w-4 h-4" />
        </button>

        <ConfirmDialog
          open={confirming === "restore"}
          title={`Restore ${authorName}’s testimonial?`}
          body={
            isApproved
              ? "It comes back exactly as it was — including its approval, so it returns to the homepage and the about page straight away."
              : "It comes back exactly as it was, at the same position and still awaiting approval, so it stays off the site until it is approved."
          }
          confirmLabel="Restore testimonial"
          busy={pending}
          onConfirm={() =>
            startTransition(async () => {
              await restoreDeletedTestimonial(id);
              setConfirming(null);
            })
          }
          onCancel={() => setConfirming(null)}
        />
      </div>
    );
  }

  return (
    <div className="adm-row-acts">
      <Link
        href={`/admin/testimonials/${id}/edit`}
        aria-label={`Edit the testimonial from ${authorName}`}
        className="adm-icon-btn"
      >
        <IconPencil className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={() => setConfirming("delete")}
        aria-label={`Delete the testimonial from ${authorName}`}
        className="adm-icon-btn adm-icon-btn-danger"
      >
        <IconTrash className="w-4 h-4" />
      </button>

      <ConfirmDialog
        open={confirming === "delete"}
        title={`Delete ${authorName}’s testimonial?`}
        body={
          isApproved
            ? "It comes off the homepage and the about page immediately. The record and the photograph are kept; you can restore it from the Deleted filter."
            : "It was not approved, so nothing changes on the site. The record and the photograph are kept; you can restore it from the Deleted filter."
        }
        confirmLabel="Delete testimonial"
        busy={pending}
        onConfirm={() =>
          startTransition(async () => {
            await removeTestimonial(id);
            setConfirming(null);
          })
        }
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
