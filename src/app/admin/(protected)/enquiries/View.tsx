"use client";

import { useAll, useQueryParams } from "@/demo/client";
import Link from "next/link";
import { enquiryStatusCounts, listEnquiries } from "@/lib/admin/enquiries";
import {
  parseEnquiryStatus,
  parseEnquiryType,
  STATUS_HELP,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/lib/admin/enquiry-schema";
import { formatPanelDateTime } from "@/lib/admin/format";
import {
  IconChevron,
  IconChevronLeft,
  IconInbox,
} from "@/components/admin/icons";
import EnquiriesToolbar from "./EnquiriesToolbar";
import RowActions from "./RowActions";
import StatusSelect from "./StatusSelect";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function EnquiriesView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const type = parseEnquiryType(one(params.type));
  const status = parseEnquiryStatus(one(params.status));
  const showingDeleted = one(params.deleted) === "1";
  const page = Number(one(params.page)) || 1;

  const [result, counts] = useAll([
    listEnquiries({ search, type, status, deleted: showingDeleted, page }),
    enquiryStatusCounts(),
  ]);

  const filtered = Boolean(search || type || status || showingDeleted);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (type) next.set("type", type);
    if (status) next.set("status", status);
    if (showingDeleted) next.set("deleted", "1");
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/enquiries?${query}` : "/admin/enquiries";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);
  const live = counts.new + counts.contacted + counts.closed;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Enquiries</h1>
          {/*
            No "New enquiry" button, and there must never be one: these records
            are what visitors submitted, so the panel reads them, works them and
            files them. The lede says where they come from because an inbox with
            no create button and no explanation reads as a screen that is not
            finished.
          */}
          <p className="adm-page-lede">
            Everything the site&rsquo;s four forms have sent — product enquiries, cart
            shortlists, contact-form messages and PCD territory applications. Nothing here
            can be edited: an enquiry is somebody&rsquo;s own words, and what you own is its
            status.
          </p>
        </div>
      </div>

      {/*
        The queue, stated once above the list. Status is per record but "how
        much is waiting" is a fact about the whole table, and it is the number
        the sidebar badge shows — so it is worth saying in words what that
        badge counts.
      */}
      <p className="adm-hint mt-4">
        {live === 0
          ? "Nothing has come in yet. The forms on the site post here, so the first submission will appear without anything else being switched on."
          : `${counts.new} new, ${counts.contacted} contacted, ${counts.closed} closed. ${STATUS_HELP.new}`}
      </p>

      <section className="adm-card mt-3">
        <EnquiriesToolbar />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconInbox className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : filtered
                  ? "Nothing matches those filters"
                  : "No enquiries yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting an enquiry here keeps the record, so it can always be restored. Nothing is waiting to be."
                : filtered
                  ? "Try a shorter search term, or reset the filters to see the whole inbox."
                  : "The product modal, the enquiry cart, the contact form and the franchise application all submit to this screen. Send one from the site to see it arrive."}
            </p>
          </div>
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-lg">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Contact</th>
                    <th>Type</th>
                    <th>Where</th>
                    <th>Received</th>
                    <th>Status</th>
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
                      <td>
                        {/* The name is the link, because opening the record is
                            what an operator does with a row — the icon button
                            in the last column is the same destination for
                            anyone who works down the right-hand side. */}
                        <Link
                          href={`/admin/enquiries/${row.id}`}
                          className="adm-table-strong block hover:underline"
                        >
                          {row.fullName}
                        </Link>
                        {row.firmName && (
                          <span className="text-[12px] text-[var(--adm-fg-3)]">
                            {row.firmName}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        {/* Both dialable and clickable: this column exists to
                            be acted on, not read. */}
                        <a
                          href={`tel:${row.mobile.replace(/[^\d+]/g, "")}`}
                          className="adm-mono text-[12.5px] text-[var(--adm-brand)] hover:underline"
                        >
                          {row.mobile}
                        </a>
                        {row.email && (
                          <a
                            href={`mailto:${row.email}`}
                            className="block text-[12px] text-[var(--adm-fg-3)] hover:underline max-w-[190px] truncate"
                          >
                            {row.email}
                          </a>
                        )}
                      </td>
                      <td>
                        <span className="adm-badge adm-badge-neutral adm-badge-plain">
                          {TYPE_LABELS[row.enquiryType]}
                        </span>
                        {/* The SKU count is the whole difference between a
                            batch and a product enquiry, so it is on the row
                            rather than only on the record. */}
                        {row.itemCount > 0 && (
                          <span className="block mt-1 text-[11.5px] text-[var(--adm-fg-4)]">
                            {row.itemCount} {row.itemCount === 1 ? "product" : "products"}
                          </span>
                        )}
                      </td>
                      <td className="text-[12.5px]">
                        {row.city || row.state ? (
                          <>
                            {row.city}
                            {row.city && row.state ? ", " : ""}
                            {row.state}
                          </>
                        ) : (
                          <span className="text-[var(--adm-fg-4)]">not given</span>
                        )}
                      </td>
                      {/* With the time, not just the date: "did anyone call
                          them back today" is a question about hours. */}
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDateTime(row.createdAt)}
                      </td>
                      <td>
                        {/*
                          A deleted enquiry keeps its status but leaves the
                          queue, so the control is withheld rather than shown
                          disabled — moving a record nobody is looking at
                          between states is not an action worth offering.
                        */}
                        {row.isDeleted ? (
                          <span className="adm-badge adm-badge-plain">
                            {STATUS_LABELS[row.status].toLowerCase()}, deleted
                          </span>
                        ) : (
                          <StatusSelect
                            id={row.id}
                            name={row.fullName}
                            status={row.status}
                          />
                        )}
                      </td>
                      <td>
                        <RowActions
                          id={row.id}
                          name={row.fullName}
                          status={row.status}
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
                {filtered ? " matching" : ""} {result.total === 1 ? "enquiry" : "enquiries"}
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
