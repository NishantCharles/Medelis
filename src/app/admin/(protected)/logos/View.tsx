"use client";

import { useAll, useQueryParams } from "@/demo/client";
import Link from "next/link";
import { listLogos, publishedLogoCount } from "@/lib/admin/logos";
import { formatPanelDate } from "@/lib/admin/format";
import { getAssetUrl } from "@/utils/assets";
import {
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconExternal,
  IconImage,
  IconPlus,
} from "@/components/admin/icons";
import LogosToolbar from "./LogosToolbar";
import PublishSwitch from "./PublishSwitch";
import RowActions from "./RowActions";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** The link, without the scheme and any trailing slash — a cell, not an address bar. */
function shortLink(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

export default function LogosView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const statusParam = one(params.status);
  const status =
    statusParam === "published" || statusParam === "draft" || statusParam === "deleted"
      ? statusParam
      : undefined;
  /** The deleted view swaps the publish switch for a restore button. */
  const showingDeleted = status === "deleted";
  const page = Number(one(params.page)) || 1;

  const [result, published] = useAll([
    listLogos({ search, status, page }),
    publishedLogoCount(),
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
    return query ? `/admin/logos?${query}` : "/admin/logos";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Client logos</h1>
          <p className="adm-page-lede">
            The wall of distributor and stockist marks on the homepage and on{" "}
            <span className="adm-mono">/about</span>. Each mark is somebody else&rsquo;s
            trademark, so add one only where there is permission to display it — and
            unpublish it the day that permission ends.
          </p>
        </div>
        <Link href="/admin/logos/new" className="adm-btn adm-btn-primary">
          <IconPlus className="w-4 h-4" />
          New logo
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

      {/*
        What the site is actually showing, stated once above the list.
        Publication is per record but the wall is a function of the whole set —
        none published and it hides itself on both pages, which is the state at
        launch and is easily mistaken for a broken section.
      */}
      <p className="adm-hint mt-4">
        {published === 0
          ? "Nothing is published, so the wall hides itself on both pages."
          : published === 1
            ? "One published mark, so the wall shows a single logo on the homepage and on /about."
            : `${published} published marks, shown as one centred row on the homepage and on /about.`}
      </p>

      <section className="adm-card mt-3">
        <LogosToolbar />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconImage className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : filtered
                  ? "Nothing matches those filters"
                  : "No client logos yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting a logo here keeps the record and its image file, so it can always be restored. Nothing is waiting to be."
                : filtered
                  ? "Try a shorter search term, or reset the filters to see every logo."
                  : "The wall hides itself while there is nothing published to show, so the homepage and the about page are correct as they stand. Add the first mark once the client has supplied a usable file and confirmed it may be displayed."}
            </p>
            {!filtered && (
              <Link href="/admin/logos/new" className="adm-btn adm-btn-secondary mt-4">
                <IconPlus className="w-4 h-4" />
                New logo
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
                    <th>Mark</th>
                    <th>Website</th>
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
                  {result.rows.map((row) => (
                    <tr key={row.id}>
                      <td className="adm-mono whitespace-nowrap">{row.sortOrder}</td>
                      <td>
                        <span className="flex items-center gap-3">
                          {/*
                            On a light tile rather than bare: most marks are
                            transparent PNGs, and a white logo on the panel's
                            own ground would read as a missing image. There is
                            no fallback branch — `logo_url` is NOT NULL, so
                            there is no such thing as a row without one.
                          */}
                          <span className="w-14 h-9 rounded-[var(--adm-r-sm)] bg-[var(--adm-sunken)] border border-[var(--adm-line)] flex items-center justify-center flex-shrink-0">
                            <img
                              src={getAssetUrl(row.logoUrl)}
                              alt=""
                              className="max-w-[46px] max-h-[26px] w-auto h-auto object-contain"
                            />
                          </span>
                          <span className="adm-table-strong min-w-0">{row.name}</span>
                        </span>
                      </td>
                      <td>
                        {row.linkUrl ? (
                          /* The real link, opened in a new tab: an operator
                             checking a wall entry wants to see where it goes,
                             and reading the href off a hover is not a check. */
                          <a
                            href={row.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--adm-brand)] hover:underline"
                          >
                            {shortLink(row.linkUrl)}
                            <IconExternal className="w-3 h-3 flex-shrink-0" />
                          </a>
                        ) : (
                          <span className="text-[12.5px] text-[var(--adm-fg-4)]">
                            not linked
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDate(row.updatedAt)}
                      </td>
                      <td>
                        {/* Publishing a deleted record would be meaningless —
                            it is off the site either way — so the column shows
                            when it was deleted instead. */}
                        {row.isDeleted ? (
                          <span className="adm-badge adm-badge-plain">
                            deleted {row.deletedAt ? formatPanelDate(row.deletedAt) : ""}
                          </span>
                        ) : (
                          <PublishSwitch
                            id={row.id}
                            name={row.name}
                            isPublished={row.isPublished}
                          />
                        )}
                      </td>
                      <td>
                        <RowActions
                          id={row.id}
                          name={row.name}
                          isPublished={row.isPublished}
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
                {filtered ? " matching" : ""} {result.total === 1 ? "logo" : "logos"}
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
