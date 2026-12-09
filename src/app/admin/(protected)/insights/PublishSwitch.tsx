"use client";

import { useOptimistic, useTransition } from "react";
import { toggleInsightPublished } from "./actions";

interface PublishSwitchProps {
  id: string;
  title: string;
  isPublished: boolean;
}

/**
 * The inline publish toggle for an article.
 *
 * `useOptimistic` rather than plain state: it reverts by itself if the action
 * fails, so the switch can never be left showing something the database does
 * not hold.
 *
 * Unlike a range, "Live" here means exactly what it says — an article has no
 * threshold to clear, so publishing one puts it on the site.
 */
export default function PublishSwitch({ id, title, isPublished }: PublishSwitchProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(isPublished);

  return (
    <span className="flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-label={shown ? `Unpublish ${title}` : `Publish ${title}`}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setShown(!isPublished);
            await toggleInsightPublished(id, !isPublished);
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
