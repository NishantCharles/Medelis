"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconPencil, IconRestore, IconTrash } from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import { removeRange, restoreDeletedRange, type RangeDeleteRefusal } from "./actions";

interface RowActionsProps {
  id: string;
  title: string;
  isDeleted: boolean;
}

/**
 * Edit and delete for one range row — or restore, once it is deleted.
 *
 * A deleted row is not editable: its edit page 404s, because a form whose save
 * would half-resurrect the record is worse than no form. Restore first, then
 * edit.
 */
export default function RowActions({ id, title, isDeleted }: RowActionsProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<"delete" | "restore" | null>(null);
  const [refusal, setRefusal] = useState<RangeDeleteRefusal | null>(null);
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
          body={`It comes back exactly as it was, with its cards and in the same publish state. If it was published and holds ${MIN_PRODUCTS_PER_RANGE} published ${
            MIN_PRODUCTS_PER_RANGE === 1 ? "product" : "products"
          }, its page and its place in the navigation reappear.`}
          confirmLabel="Restore range"
          busy={pending}
          onConfirm={() =>
            startTransition(async () => {
              await restoreDeletedRange(id);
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
        href={`/admin/ranges/${id}/edit`}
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
        body="Its page, its place in the navigation and its sitemap entry all go, along with its cards. The record is kept — you can restore it from the Deleted filter. Products that would be left with no range at all will block the delete."
        confirmLabel="Delete range"
        busy={pending}
        onConfirm={() =>
          startTransition(async () => {
            const blocked = await removeRange(id);
            setConfirming(null);
            // The action refuses rather than stranding products; say so
            // instead of closing on a delete that did not happen.
            if (blocked) setRefusal(blocked);
          })
        }
        onCancel={() => setConfirming(null)}
      />

      <ConfirmDialog
        open={refusal !== null}
        title="This range still has products"
        body={
          refusal
            ? `${refusal.reason} Move ${
                refusal.products.length === 1 ? "it" : "them"
              } into another range first: ${refusal.products.join(", ")}.`
            : ""
        }
        confirmLabel="Open the product list"
        tone="primary"
        onConfirm={() => {
          setRefusal(null);
          router.push(`/admin/products?range=${id}`);
        }}
        onCancel={() => setRefusal(null)}
      />
    </div>
  );
}
