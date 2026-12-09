"use client";

import { useEffect, useId, useRef } from "react";
import { IconAlert, IconSpinner } from "./icons";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: React.ReactNode;
  confirmLabel: string;
  /**
   * The confirm button's weight. `danger` by default, because that is what a
   * confirmation is usually for — but the dialog is also the right place to
   * answer a question the operator asked *in* a dialog, and painting "Open the
   * product list" red would say the opposite of what it does.
   */
  tone?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * A confirmation dialog, destructive by default.
 *
 * `showModal()` rather than a `hidden` attribute: the modal behaviour — focus
 * trapped inside, Escape closing it, the rest of the page inert — comes from
 * the platform only when the dialog is opened that way.
 */
export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  /*
   * The heading's id has to be unique per instance. It was a constant, and the
   * product list renders one of these per row — so every dialog on the page
   * pointed `aria-labelledby` at the first row's heading, and a screen reader
   * announced the wrong product's name in every confirmation but one.
   */
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="adm-dialog"
      aria-labelledby={titleId}
      // Escape fires `cancel`, not a click on the cancel button, so the
      // parent's state has to be told separately or the dialog reopens.
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <div className="adm-dialog-card">
        <span className="adm-dialog-icon">
          <IconAlert className="w-5 h-5" />
        </span>

        <h2 id={titleId} className="adm-dialog-title">
          {title}
        </h2>
        <p className="adm-dialog-body">{body}</p>

        <div className="adm-dialog-foot">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="adm-btn adm-btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={tone === "primary" ? "adm-btn adm-btn-primary" : "adm-btn adm-btn-danger"}
          >
            {busy && <IconSpinner className="w-4 h-4" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
