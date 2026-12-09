"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconPencil, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { removeLogo, restoreDeletedLogo } from "./actions";

interface RowActionsProps {
  id: string;
  name: string;
  isPublished: boolean;
  isDeleted: boolean;
}

/**
 * Edit and delete for one logo row — or restore, once it is deleted.
 *
 * A deleted row is not editable: its edit page 404s, because a form whose save
 * would half-resurrect the record is worse than no form. Restore first, then
 * edit.
 */
export default function RowActions({ id, name, isPublished, isDeleted }: RowActionsProps) {
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [pending, startTransition] = useTransition();

  if (isDeleted) {
    return (
      <div className="adm-row-acts">
        <button
          type="button"
          onClick={() => setConfirming("restore")}
          aria-label={`Restore ${name}`}
          className="adm-icon-btn"
        >
          <IconRestore className="w-4 h-4" />
        </button>

        <ConfirmDialog
          open={confirming === "restore"}
          title={`Restore ${name}?`}
          body={
            isPublished
              ? "It comes back exactly as it was — including its publication, so the mark returns to the homepage and the about page straight away. Check the permission to display it still stands."
              : "It comes back exactly as it was, at the same position and still unpublished, so it stays off the site until it is published."
          }
          confirmLabel="Restore logo"
          busy={pending}
          onConfirm={() =>
            startTransition(async () => {
              await restoreDeletedLogo(id);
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
        href={`/admin/logos/${id}/edit`}
        aria-label={`Edit ${name}`}
        className="adm-icon-btn"
      >
        <IconPencil className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={() => setConfirming("delete")}
        aria-label={`Delete ${name}`}
        className="adm-icon-btn adm-icon-btn-danger"
      >
        <IconTrash className="w-4 h-4" />
      </button>

      <ConfirmDialog
        open={confirming === "delete"}
        title={`Delete ${name}?`}
        body={
          isPublished
            ? "The mark comes off the homepage and the about page immediately. The record and the image file are kept; you can restore it from the Deleted filter."
            : "It was not published, so nothing changes on the site. The record and the image file are kept; you can restore it from the Deleted filter."
        }
        confirmLabel="Delete logo"
        busy={pending}
        onConfirm={() =>
          startTransition(async () => {
            await removeLogo(id);
            setConfirming(null);
          })
        }
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
