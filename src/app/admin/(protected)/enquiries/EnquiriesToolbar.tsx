"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IconClose, IconSearchGlass, IconSpinner } from "@/components/admin/icons";
import {
  ENQUIRY_STATUSES,
  ENQUIRY_TYPES,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/lib/admin/enquiry-schema";

/**
 * Search and filters for the enquiry inbox.
 *
 * State lives in the URL, as in the other six toolbars, so a filtered inbox is
 * shareable and survives working a record and coming back — which matters more
 * here than anywhere else in the panel, because "the new franchise leads" is a
 * queue somebody works through one at a time.
 *
 * Two things are its own:
 *
 * - **Status and deleted are separate controls.** In every other module
 *   "deleted" is a value in the status picker, because there the record has no
 *   status of its own. An enquiry does, and a deleted one keeps it — so folding
 *   them together would make "everything still unanswered" un-askable and would
 *   quietly answer "how many new leads are there" wrongly.
 * - **The search does not cover the message.** Free-text matching on the one
 *   long column would return most of the table for most terms. What an operator
 *   has in hand is a name, a firm, a number, an address or a town, and those
 *   five are what it searches.
 */
export default function EnquiriesToolbar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [pending, startTransition] = useTransition();
  const [term, setTerm] = useState(params.get("q") ?? "");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Keep the box in step when the URL changes from elsewhere — the Reset link,
   * or the back button. Guarded on inequality so it never fights typing.
   */
  const urlTerm = params.get("q") ?? "";
  useEffect(() => {
    setTerm((current) => (current === urlTerm ? current : urlTerm));
  }, [urlTerm]);

  const push = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    // Any change to the filters invalidates the page number.
    next.delete("page");
    const query = next.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  const onSearch = (value: string) => {
    setTerm(value);
    if (debounce.current) clearTimeout(debounce.current);
    // 300ms: long enough that a typed word is one request, short enough that
    // the list feels attached to the keyboard.
    debounce.current = setTimeout(() => {
      push((next) => {
        if (value.trim()) next.set("q", value.trim());
        else next.delete("q");
      });
    }, 300);
  };

  const setParam = (key: string, value: string) =>
    push((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });

  const showingDeleted = params.get("deleted") === "1";
  const hasFilters = Boolean(
    params.get("q") || params.get("type") || params.get("status") || params.get("deleted"),
  );

  return (
    <div className="adm-toolbar">
      <div className="adm-toolbar-grow adm-search">
        <span className="adm-search-icon">
          <IconSearchGlass className="w-4 h-4" />
        </span>
        <input
          type="search"
          value={term}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search a name, firm, number, email or city"
          aria-label="Search enquiries"
          className="adm-input"
        />
        {term && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Clear search"
            className="adm-search-clear"
          >
            <IconClose className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <select
        value={params.get("type") ?? ""}
        onChange={(event) => setParam("type", event.target.value)}
        aria-label="Filter by enquiry type"
        className="adm-select adm-select-sm"
      >
        <option value="">All types</option>
        {ENQUIRY_TYPES.map((type) => (
          <option key={type} value={type}>
            {TYPE_LABELS[type]}
          </option>
        ))}
      </select>

      <select
        value={params.get("status") ?? ""}
        onChange={(event) => setParam("status", event.target.value)}
        aria-label="Filter by status"
        className="adm-select adm-select-sm"
      >
        <option value="">All statuses</option>
        {ENQUIRY_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>

      {/* The only route to a soft-deleted enquiry, and to restoring one. */}
      <label className="adm-check">
        <input
          type="checkbox"
          checked={showingDeleted}
          onChange={(event) => setParam("deleted", event.target.checked ? "1" : "")}
        />
        <span className="adm-check-text">Deleted only</span>
      </label>

      {hasFilters && (
        <button
          type="button"
          onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))}
          className="adm-btn adm-btn-ghost adm-btn-sm"
        >
          Reset
        </button>
      )}

      {pending && (
        <span className="text-[var(--adm-fg-4)]" role="status" aria-label="Loading">
          <IconSpinner className="w-4 h-4" />
        </span>
      )}
    </div>
  );
}
