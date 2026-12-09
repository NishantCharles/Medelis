"use client";

import { useOptimistic, useTransition } from "react";
import { toggleLogoPublished } from "./actions";

interface PublishSwitchProps {
  id: string;
  name: string;
  isPublished: boolean;
}

/**
 * The inline publish toggle for one client logo.
 *
 * `useOptimistic` rather than plain state: it reverts by itself if the action
 * fails, so the switch can never be left showing something the database does
 * not hold.
 *
 * This is the fastest route in the panel to taking a third party's trademark
 * off the site, which is the reason it is on the list at all rather than only
 * on the form: when a partner asks for their mark to come down, the answer
 * should be one click from the screen an operator is already looking at.
 */
export default function PublishSwitch({ id, name, isPublished }: PublishSwitchProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(isPublished);

  return (
    <span className="flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-label={shown ? `Unpublish ${name}` : `Publish ${name}`}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setShown(!isPublished);
            await toggleLogoPublished(id, !isPublished);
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
