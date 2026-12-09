"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconPencil, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { removeInsight, restoreDeletedInsight } from "./actions";

interface RowActionsProps {
  id: string;
  title: string;
  isDeleted: boolean;
}

/**
 * Edit and delete for one article row — or restore, once it is deleted.
 *
 * A deleted row is not editable: its edit page 404s, because a form whose save
 * would half-resurrect the record is worse than no form. Restore first, then
 * edit.
 */
export default function RowActions({ id, title, isDeleted }: RowActionsProps) {
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [pending, startTransition] = useTransition();

  if (isDeleted) {
    return (
      <div className="adm-row-acts">
        <button
          type="button"
          onClick={() => setConfirming("restore")}
          aria-label={`Restore ${title}`}
          className="adm-icon-btn"
        >
          <IconRestore className="w-4 h-4" />
        </button>

        <ConfirmDialog
          open={confirming === "restore"}
          title={`Restore ${title}?`}
          body="It comes back exactly as it was, with its cover image and in the same publish state. If it was published, its page and its card return to the site."
          confirmLabel="Restore article"
          busy={pending}
          onConfirm={() =>
            startTransition(async () => {
              await restoreDeletedInsight(id);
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
        href={`/admin/insights/${id}/edit`}
        aria-label={`Edit ${title}`}
        className="adm-icon-btn"
      >
        <IconPencil className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={() => setConfirming("delete")}
        aria-label={`Delete ${title}`}
        className="adm-icon-btn adm-icon-btn-danger"
      >
        <IconTrash className="w-4 h-4" />
      </button>

      <ConfirmDialog
        open={confirming === "delete"}
        title={`Delete ${title}?`}
        body="Its page, its card on the homepage and the index, and its sitemap entry all go. The record is kept — you can restore it from the Deleted filter, and its address stays reserved until you do."
        confirmLabel="Delete article"
        busy={pending}
        onConfirm={() =>
          startTransition(async () => {
            await removeInsight(id);
            setConfirming(null);
          })
        }
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
