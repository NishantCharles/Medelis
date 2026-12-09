"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconPencil, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { removeProduct, restoreDeletedProduct } from "./actions";

interface RowActionsProps {
  id: string;
  brandName: string;
  isDeleted: boolean;
}

/**
 * Edit and delete for one product row — or restore, once it is deleted.
 *
 * A deleted row is not editable: its edit page 404s, because a form whose save
 * would half-resurrect the record is worse than no form. Restore first, then
 * edit.
 */
export default function RowActions({ id, brandName, isDeleted }: RowActionsProps) {
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [pending, startTransition] = useTransition();

  if (isDeleted) {
    return (
      <div className="adm-row-acts">
        <button
          type="button"
          onClick={() => setConfirming("restore")}
          aria-label={`Restore ${brandName}`}
          className="adm-icon-btn"
        >
          <IconRestore className="w-4 h-4" />
        </button>

        <ConfirmDialog
          open={confirming === "restore"}
          title={`Restore ${brandName}?`}
          body="It comes back exactly as it was, in the same publish state. If it was published, its page and its cards on the range pages reappear."
          confirmLabel="Restore product"
          busy={pending}
          onConfirm={() =>
            startTransition(async () => {
              await restoreDeletedProduct(id);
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
        href={`/admin/products/${id}/edit`}
        aria-label={`Edit ${brandName}`}
        className="adm-icon-btn"
      >
        <IconPencil className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={() => setConfirming("delete")}
        aria-label={`Delete ${brandName}`}
        className="adm-icon-btn adm-icon-btn-danger"
      >
        <IconTrash className="w-4 h-4" />
      </button>

      <ConfirmDialog
        open={confirming === "delete"}
        title={`Delete ${brandName}?`}
        body="Its page, its cards on the range pages and its sitemap entry all go. Any enquiry that mentioned it stays readable. The record is kept — you can restore it from the Deleted filter."
        confirmLabel="Delete product"
        busy={pending}
        onConfirm={() =>
          startTransition(async () => {
            await removeProduct(id);
            setConfirming(null);
          })
        }
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
