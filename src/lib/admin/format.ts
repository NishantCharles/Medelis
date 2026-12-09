/**
 * Display helpers for the panel.
 *
 * Separate from `src/lib/content/format.ts`, which formats for the public site
 * — that one shouts dates in caps to match the marketing type. An operator
 * reading an audit column wants a quiet, precise date instead.
 */

/**
 * "8 Sep 2026, 14:32".
 *
 * The time zone is pinned to Asia/Kolkata rather than left to the server's
 * locale: the operators are in Bengaluru, and a host running in UTC would
 * otherwise show every timestamp five and a half hours early. The locale is
 * en-IN for the same reason — and because en-GB renders September as "Sept",
 * which is the one month that breaks a column of three-letter dates.
 */
export function formatPanelDateTime(date: Date | null): string {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/** "8 Sep 2026" — the same date without the clock. */
export function formatPanelDate(date: Date | null): string {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}
