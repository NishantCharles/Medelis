"use client";

import { useOptimistic, useTransition } from "react";
import {
  ENQUIRY_STATUSES,
  STATUS_LABELS,
  type EnquiryStatus,
} from "@/lib/admin/enquiry-schema";
import { changeEnquiryStatus } from "./actions";

interface StatusSelectProps {
  id: string;
  name: string;
  status: EnquiryStatus;
  /** `sm` on the list, the default size on the detail screen. */
  size?: "sm" | "md";
}

/**
 * The inline status control for one enquiry.
 *
 * A `<select>` where the other modules have a switch, because this is the one
 * gate in the panel with three states rather than two. A switch cannot express
 * "contacted", and two switches would let an operator set an enquiry to both
 * closed and not contacted.
 *
 * `useOptimistic` rather than plain state, for the same reason as every switch
 * in the panel: it reverts by itself if the action fails, so the control cannot
 * be left showing a status the database does not hold.
 *
 * It is on the list as well as the detail screen deliberately. Working a queue
 * is a sequence of "rang them, next" — an operator who has to open a record to
 * mark it contacted will stop marking them.
 */
export default function StatusSelect({ id, name, status, size = "sm" }: StatusSelectProps) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(status);

  return (
    <select
      value={shown}
      disabled={pending}
      aria-label={`Status of the enquiry from ${name}`}
      className={size === "sm" ? "adm-select adm-select-sm" : "adm-select"}
      onChange={(event) => {
        const next = event.target.value as EnquiryStatus;
        startTransition(async () => {
          setShown(next);
          await changeEnquiryStatus(id, next);
        });
      }}
    >
      {ENQUIRY_STATUSES.map((value) => (
        <option key={value} value={value}>
          {STATUS_LABELS[value]}
        </option>
      ))}
    </select>
  );
}
