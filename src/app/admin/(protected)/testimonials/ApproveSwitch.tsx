"use client";

import { useOptimistic, useTransition } from "react";
import { toggleTestimonialApproved } from "./actions";

interface ApproveSwitchProps {
  id: string;
  authorName: string;
  isApproved: boolean;
}

/**
 * The inline approval toggle for one testimonial.
 *
 * `useOptimistic` rather than plain state: it reverts by itself if the action
 * fails, so the switch can never be left showing something the database does
 * not hold.
 *
 * The other modules' switch reads "Live / Draft". This one reads
 * "Approved / Awaiting" because that is what the flag means — the question it
 * answers is whether the author has given permission, not whether an operator
 * is finished writing. Off is the resting state here, so it is not coloured as
 * a warning the way an unpublished product is: a quote waiting on permission
 * is the system working.
 */
export default function ApproveSwitch({ id, authorName, isApproved }: ApproveSwitchProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(isApproved);

  return (
    <span className="flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-label={
          shown
            ? `Withdraw approval for ${authorName}`
            : `Approve the testimonial from ${authorName}`
        }
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setShown(!isApproved);
            await toggleTestimonialApproved(id, !isApproved);
          })
        }
        className="adm-switch"
      />
      <span className="text-[12px] text-[var(--adm-fg-3)]">
        {shown ? "Approved" : "Awaiting"}
      </span>
    </span>
  );
}
