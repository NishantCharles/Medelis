"use client";

import { use } from "react";
import { useQueryParams } from "@/demo/client";
import Link from "next/link";
import { listRanges, MIN_PRODUCTS_PER_RANGE } from "@/lib/admin/ranges";
import { formatPanelDate } from "@/lib/admin/format";
import {
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconLayers,
  IconPlus,
} from "@/components/admin/icons";
import RangesToolbar from "./RangesToolbar";
import PublishSwitch from "./PublishSwitch";
import RowActions from "./RowActions";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function RangesView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const statusParam = one(params.status);
  const status =
    statusParam === "published" ||
    statusParam === "draft" ||
    statusParam === "hidden" ||
    statusParam === "deleted"
      ? statusParam
      : undefined;
  /** The deleted view swaps the publish switch for a restore button. */
  const showingDeleted = status === "deleted";
  const page = Number(one(params.page)) || 1;

  const result = use(listRanges({ search, status, page }));

  const saved = one(params.saved);
  const filtered = Boolean(search || status);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (status) next.set("status", status);
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/ranges?${query}` : "/admin/ranges";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Therapeutic ranges</h1>
          <p className="adm-page-lede">
            The segments the catalogue is organised by. Each one is a page at the root of the
            site and a link in the main navigation — and a range holding fewer than{" "}
            {MIN_PRODUCTS_PER_RANGE} published{" "}
            {MIN_PRODUCTS_PER_RANGE === 1 ? "product" : "products"} hides itself until it
            has {MIN_PRODUCTS_PER_RANGE === 1 ? "one" : "them"}.
          </p>
        </div>
        <Link href="/admin/ranges/new" className="adm-btn adm-btn-primary">
          <IconPlus className="w-4 h-4" />
          New range
        </Link>
      </div>

      {saved && (
        <p className="adm-flash mt-5" role="status">
          <span className="adm-flash-icon">
            <IconCheckCircle className="w-4 h-4" />
          </span>
          <span>
            <strong className="font-semibold">{saved}</strong> saved. The public pages have
            been refreshed.
          </span>
        </p>
      )}

      <section className={saved ? "adm-card" : "adm-card mt-5"}>
        <RangesToolbar />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconLayers className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : status === "hidden"
                  ? "Nothing is hidden by product count"
                  : filtered
                    ? "Nothing matches those filters"
                    : "No ranges yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting a range here keeps the record and its cards, so it can always be restored. Nothing is waiting to be."
                : status === "hidden"
                  ? `Every published range holds at least ${MIN_PRODUCTS_PER_RANGE} published ${
                      MIN_PRODUCTS_PER_RANGE === 1 ? "product" : "products"
                    }, so all of them are on the site.`
                  : filtered
                    ? "Try a shorter search term, or reset the filters to see every range."
                    : `Add the first range, and products can be filed under it. It appears on the site once ${MIN_PRODUCTS_PER_RANGE} published ${
                        MIN_PRODUCTS_PER_RANGE === 1 ? "product points" : "products point"
                      } at it.`}
            </p>
            {!filtered && (
              <Link href="/admin/ranges/new" className="adm-btn adm-btn-secondary mt-4">
                <IconPlus className="w-4 h-4" />
                New range
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-lg">
                <thead>
                  <tr>
                    <th>Range</th>
                    <th>Description</th>
                    <th>Products</th>
                    <th>Cards</th>
                    <th>Order</th>
                    <th>Updated</th>
                    <th>Status</th>
                    {/* An action-column header would only repeat what the two
                        icon buttons in it already say. */}
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => {
                    const belowThreshold = row.productCount < MIN_PRODUCTS_PER_RANGE;

                    return (
                      <tr key={row.id}>
                        <td>
                          <span className="adm-table-strong block">{row.title}</span>
                          <span className="flex items-center gap-2 mt-0.5">
                            <span className="adm-mono">/{row.slug}</span>
                            {/* Only worth showing when it differs — repeating
                                the title as a badge name says nothing. */}
                            {row.shortTitle && row.shortTitle !== row.title && (
                              <span className="adm-badge adm-badge-neutral adm-badge-plain">
                                {row.shortTitle}
                              </span>
                            )}
                          </span>
                        </td>
                        <td>
                          <span className="adm-comp">{row.description}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          {/*
                            The count and the consequence together. A bare "2"
                            beside a switch reading "Live" is the one thing an
                            operator most needs explained: the range is
                            published and still not on the site.
                          */}
                          <span className="adm-mono">{row.productCount}</span>
                          {!row.isDeleted && row.isPublished && belowThreshold && (
                            <span className="adm-badge adm-badge-warn adm-badge-plain ml-2">
                              hidden
                            </span>
                          )}
                        </td>
                        <td className="adm-mono">{row.categoryCount}</td>
                        <td className="adm-mono">{row.sortOrder}</td>
                        <td className="whitespace-nowrap text-[12.5px]">
                          {formatPanelDate(row.updatedAt)}
                        </td>
                        <td>
                          {/* Publishing a deleted range would be meaningless —
                              it is off the site either way — so the column
                              shows when it was deleted instead. */}
                          {row.isDeleted ? (
                            <span className="adm-badge adm-badge-plain">
                              deleted {row.deletedAt ? formatPanelDate(row.deletedAt) : ""}
                            </span>
                          ) : (
                            <PublishSwitch
                              id={row.id}
                              title={row.title}
                              isPublished={row.isPublished}
                            />
                          )}
                        </td>
                        <td>
                          <RowActions id={row.id} title={row.title} isDeleted={row.isDeleted} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="adm-pager">
              <span className="adm-pager-text">
                Showing {first}–{last} of {result.total}
                {filtered ? " matching" : ""} {result.total === 1 ? "range" : "ranges"}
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
