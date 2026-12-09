"use client";

import { useAll, useQueryParams } from "@/demo/client";
import Link from "next/link";
import { approvedTestimonialCount, listTestimonials } from "@/lib/admin/testimonials";
import { formatPanelDate } from "@/lib/admin/format";
import { getAssetUrl } from "@/utils/assets";
import {
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconPlus,
  IconQuote,
} from "@/components/admin/icons";
import ApproveSwitch from "./ApproveSwitch";
import RowActions from "./RowActions";
import TestimonialsToolbar from "./TestimonialsToolbar";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** The quote, cut to a length a table cell can hold. */
function preview(quote: string) {
  const flat = quote.replace(/\s+/g, " ").trim();
  return flat.length > 130 ? `${flat.slice(0, 129).trimEnd()}…` : flat;
}

export default function TestimonialsView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const statusParam = one(params.status);
  const status =
    statusParam === "approved" || statusParam === "pending" || statusParam === "deleted"
      ? statusParam
      : undefined;
  /** The deleted view swaps the approval switch for a restore button. */
  const showingDeleted = status === "deleted";
  const page = Number(one(params.page)) || 1;

  const [result, approved] = useAll([
    listTestimonials({ search, status, page }),
    approvedTestimonialCount(),
  ]);

  const saved = one(params.saved);
  const filtered = Boolean(search || status);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (status) next.set("status", status);
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/testimonials?${query}` : "/admin/testimonials";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Testimonials</h1>
          <p className="adm-page-lede">
            What partners say, in the band on the homepage and on{" "}
            <span className="adm-mono">/about</span>. A quote reaches the site only once it is
            approved — that tick stands for the author’s written permission to publish their
            words and their name, so nothing here is approved by default.
          </p>
        </div>
        <Link href="/admin/testimonials/new" className="adm-btn adm-btn-primary">
          <IconPlus className="w-4 h-4" />
          New testimonial
        </Link>
      </div>

      {saved && (
        <p className="adm-flash mt-5" role="status">
          <span className="adm-flash-icon">
            <IconCheckCircle className="w-4 h-4" />
          </span>
          {/* `min-w-0` lets this flex item shrink below a long unbroken name,
              and the wrap then breaks it rather than pushing out of the card. */}
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <strong className="font-semibold">{saved}</strong> saved. The public pages have
            been refreshed.
          </span>
        </p>
      )}

      {/*
        What the site is actually showing, stated once above the list. Approval
        is per record but the band is a function of the whole set — none at all
        and both bands hide themselves, which is the state at launch and is
        easily mistaken for a broken section.
      */}
      <p className="adm-hint mt-4">
        {approved === 0
          ? "No quote is approved, so the band hides itself on both pages."
          : approved === 1
            ? "One approved quote, so the band shows a single full-width card on the homepage and on /about."
            : `${approved} approved quotes, shown as a two-column grid on the homepage and on /about.`}
      </p>

      <section className="adm-card mt-3">
        <TestimonialsToolbar />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconQuote className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : filtered
                  ? "Nothing matches those filters"
                  : "No testimonials yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting a testimonial here keeps the record and its photograph, so it can always be restored. Nothing is waiting to be."
                : filtered
                  ? "Try a shorter search term, or reset the filters to see every testimonial."
                  : "The band hides itself while there is nothing approved to show, so the homepage and the about page are correct as they stand. Add the first quote once a partner has agreed in writing to be quoted."}
            </p>
            {!filtered && (
              <Link href="/admin/testimonials/new" className="adm-btn adm-btn-secondary mt-4">
                <IconPlus className="w-4 h-4" />
                New testimonial
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-lg">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Who</th>
                    <th>Quote</th>
                    <th>Updated</th>
                    <th>Approval</th>
                    {/* An action-column header would only repeat what the two
                        icon buttons in it already say. */}
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.id}>
                      <td className="adm-mono whitespace-nowrap">{row.sortOrder}</td>
                      <td>
                        <span className="flex items-center gap-2.5">
                          {/* The card's own fallback, repeated here: a record
                              with no photograph is finished, not incomplete,
                              so the list must not show it as a gap. */}
                          {row.photoUrl ? (
                            <img
                              src={getAssetUrl(row.photoUrl)}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                            />
                          ) : (
                            <span className="w-8 h-8 rounded-full bg-[var(--adm-brand-soft)] text-[var(--adm-brand)] text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                              {row.authorName.trim().charAt(0).toUpperCase()}
                            </span>
                          )}
                          {/* Capped and wrapped for the same reason as the
                              quote beside it: a long name widened this column,
                              and one with no spaces ran into the Quote cell. */}
                          <span className="min-w-0 max-w-[26ch] [overflow-wrap:anywhere]">
                            <span className="adm-table-strong block">{row.authorName}</span>
                            {(row.designation || row.company) && (
                              <span className="block text-[12px] text-[var(--adm-fg-3)]">
                                {[row.designation, row.company].filter(Boolean).join(", ")}
                              </span>
                            )}
                          </span>
                        </span>
                      </td>
                      <td>
                        {/* A run with no spaces cannot wrap at a word, so it
                            broke out of the 44ch box into the Updated column. */}
                        <span className="adm-comp [overflow-wrap:anywhere]">
                          {preview(row.quote)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDate(row.updatedAt)}
                      </td>
                      <td>
                        {/* Approving a deleted record would be meaningless —
                            it is off the site either way — so the column shows
                            when it was deleted instead. */}
                        {row.isDeleted ? (
                          <span className="adm-badge adm-badge-plain">
                            deleted {row.deletedAt ? formatPanelDate(row.deletedAt) : ""}
                          </span>
                        ) : (
                          <ApproveSwitch
                            id={row.id}
                            authorName={row.authorName}
                            isApproved={row.isApproved}
                          />
                        )}
                      </td>
                      <td>
                        <RowActions
                          id={row.id}
                          authorName={row.authorName}
                          isApproved={row.isApproved}
                          isDeleted={row.isDeleted}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-pager">
              <span className="adm-pager-text">
                Showing {first}–{last} of {result.total}
                {filtered ? " matching" : ""}{" "}
                {result.total === 1 ? "testimonial" : "testimonials"}
              </span>

              {result.pageCount > 1 && (
                <span className="adm-pager-nav">
                  <span className="adm-pager-text mr-1">
                    Page {result.page} of {result.pageCount}
                  </span>
                  {/* A disabled end is a `span`, not a dead link: an anchor
                      without an href is not focusable, and an anchor pointing
                      at the current page is a lie. */}
                  {result.page > 1 ? (
                    <Link
                      href={pageHref(result.page - 1)}
                      rel="prev"
                      className="adm-btn adm-btn-secondary adm-btn-sm"
                    >
                      <IconChevronLeft className="w-4 h-4" />
                      Previous
                    </Link>
                  ) : (
                    <span className="adm-btn adm-btn-secondary adm-btn-sm opacity-50">
                      <IconChevronLeft className="w-4 h-4" />
                      Previous
                    </span>
                  )}
                  {result.page < result.pageCount ? (
                    <Link
                      href={pageHref(result.page + 1)}
                      rel="next"
                      className="adm-btn adm-btn-secondary adm-btn-sm"
                    >
                      Next
                      <IconChevron className="w-4 h-4" />
                    </Link>
                  ) : (
                    <span className="adm-btn adm-btn-secondary adm-btn-sm opacity-50">
                      Next
                      <IconChevron className="w-4 h-4" />
                    </span>
                  )}
                </span>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
