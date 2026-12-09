"use client";

import { useOptimistic, useTransition } from "react";
import { toggleFaqPublished } from "./actions";

interface PublishSwitchProps {
  id: string;
  question: string;
  isPublished: boolean;
}

/**
 * The inline publish toggle for one question.
 *
 * `useOptimistic` rather than plain state: it reverts by itself if the action
 * fails, so the switch can never be left showing something the database does
 * not hold.
 *
 * "Live" means on `/faq`. Whether it also reaches the homepage band depends on
 * where it sorts, which is why the list draws that separately rather than
 * loading it onto this switch.
 */
export default function PublishSwitch({ id, question, isPublished }: PublishSwitchProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(isPublished);

  return (
    <span className="flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-label={shown ? `Unpublish ${question}` : `Publish ${question}`}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setShown(!isPublished);
            await toggleFaqPublished(id, !isPublished);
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
