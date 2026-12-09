"use client";

import { useOptimistic, useTransition } from "react";
import { toggleProductPublished } from "./actions";

interface PublishSwitchProps {
  id: string;
  brandName: string;
  isPublished: boolean;
}

/**
 * The inline publish toggle.
 *
 * It sits in the list rather than only on the edit screen because publishing
 * is the one change an operator makes without needing to read the record
 * first — and making them open a form, scroll to a checkbox and save turns a
 * one-second job into a thirty-second one.
 */
export default function PublishSwitch({ id, brandName, isPublished }: PublishSwitchProps) {
  const [pending, startTransition] = useTransition();

  /**
   * `useOptimistic` rather than plain state: it reverts by itself if the
   * action fails, so the switch can never be left showing a state the
   * database does not hold.
   */
  const [shown, setShown] = useOptimistic(isPublished);

  return (
    <span className="flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-label={shown ? `Unpublish ${brandName}` : `Publish ${brandName}`}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setShown(!isPublished);
            await toggleProductPublished(id, !isPublished);
          })
        }
        className="adm-switch"
      />
      <span
        className={
          shown
            ? "text-[12px] text-[var(--adm-fg-3)]"
            : "text-[12px] font-medium text-[var(--adm-warn)]"
        }
      >
        {shown ? "Live" : "Draft"}
      </span>
    </span>
  );
}
