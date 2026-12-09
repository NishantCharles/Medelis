"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { IconPencil, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { removeFaq, restoreDeletedFaq } from "./actions";

interface RowActionsProps {
  id: string;
  question: string;
  isDeleted: boolean;
}

/**
 * A question can run to 400 characters, and it is this record's only name — so
 * it is what the dialog has to be titled with. Trimmed for the heading only:
 * the `aria-label` on each button keeps the whole thing, because a screen
 * reader user choosing between rows needs to hear which question it is.
 */
function forHeading(question: string) {
  return question.length > 70 ? `${question.slice(0, 69).trimEnd()}…` : question;
}

/**
 * Edit and delete for one FAQ row — or restore, once it is deleted.
 *
 * A deleted row is not editable: its edit page 404s, because a form whose save
 * would half-resurrect the record is worse than no form. Restore first, then
 * edit.
 */
export default function RowActions({ id, question, isDeleted }: RowActionsProps) {
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [pending, startTransition] = useTransition();

  if (isDeleted) {
    return (
      <div className="adm-row-acts">
        <button
          type="button"
          onClick={() => setConfirming("restore")}
          aria-label={`Restore ${question}`}
          className="adm-icon-btn"
        >
          <IconRestore className="w-4 h-4" />
        </button>

        <ConfirmDialog
          open={confirming === "restore"}
          title={`Restore “${forHeading(question)}”?`}
          body="It comes back exactly as it was, in the same group, at the same position and in the same publish state. If it was published, it returns to the FAQ page."
          confirmLabel="Restore question"
          busy={pending}
          onConfirm={() =>
            startTransition(async () => {
              await restoreDeletedFaq(id);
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
        href={`/admin/faqs/${id}/edit`}
        aria-label={`Edit ${question}`}
        className="adm-icon-btn"
      >
        <IconPencil className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={() => setConfirming("delete")}
        aria-label={`Delete ${question}`}
        className="adm-icon-btn adm-icon-btn-danger"
      >
        <IconTrash className="w-4 h-4" />
      </button>

      <ConfirmDialog
        open={confirming === "delete"}
        title={`Delete “${forHeading(question)}”?`}
        body="It comes off the FAQ page and, if it was one of them, off the homepage band — which then pulls the next question up into its place. The record is kept; you can restore it from the Deleted filter."
        confirmLabel="Delete question"
        busy={pending}
        onConfirm={() =>
          startTransition(async () => {
            await removeFaq(id);
            setConfirming(null);
          })
        }
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
