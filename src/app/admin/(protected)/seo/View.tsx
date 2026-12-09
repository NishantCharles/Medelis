"use client";

import { use } from "react";
import { useQueryParams } from "@/demo/client";
import Link from "next/link";
import { listSeoRecords } from "@/lib/admin/seo";
import {
  ENTITY_TYPE_LABELS,
  parseEntityType,
  SEO_TITLE_IDEAL_MAX,
} from "@/lib/admin/seo-schema";
import { formatPanelDate } from "@/lib/admin/format";
import {
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconExternal,
  IconSearchGlass,
} from "@/components/admin/icons";
import SeoToolbar from "./SeoToolbar";
import RowActions from "./RowActions";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** A description, cut to a length a table cell can hold. */
function preview(text: string) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > 110 ? `${flat.slice(0, 109).trimEnd()}…` : flat;
}

export default function SeoView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const entityType = parseEntityType(one(params.type));
  const stateParam = one(params.state);
  const state =
    stateParam === "custom" || stateParam === "derived" || stateParam === "attention"
      ? stateParam
      : undefined;
  const page = Number(one(params.page)) || 1;

  const result = use(listSeoRecords({ search, entityType, state, page }));

  const saved = one(params.saved);
  const outcome = one(params.outcome);
  const filtered = Boolean(search || entityType || state);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (entityType) next.set("type", entityType);
    if (state) next.set("state", state);
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/seo?${query}` : "/admin/seo";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">SEO</h1>
          {/*
            A list with no “New” button needs to say why in its own lede, or it
            reads as a screen somebody forgot to finish — the same reason the
            Enquiries inbox and the Pages list explain their missing create
            buttons.
          */}
          <p className="adm-page-lede">
            The title and description each page shows in a search result. Every page here
            already works those out from its own record, so there is nothing to fill in and
            nothing to create — this screen is for the pages where the automatic wording is
            not the wording you want. The site&apos;s fixed pages — the homepage, About, the
            catalogue index, FAQ, Franchise — have no record behind them, so their wording
            stays in the code.
          </p>
        </div>
      </div>

      {saved && (
        <p className="adm-flash mt-5" role="status">
          <span className="adm-flash-icon">
            <IconCheckCircle className="w-4 h-4" />
          </span>
          <span>
            {/* A save that changed nothing must not report as one that did —
                the rule the contact block's save established. */}
            {outcome === "none" ? (
              <>
                Nothing had changed on <strong className="font-semibold">{saved}</strong>, so
                nothing was written.
              </>
            ) : outcome === "cleared" ? (
              <>
                <strong className="font-semibold">{saved}</strong> is back to its automatic
                title and description. The page has been refreshed.
              </>
            ) : (
              <>
                <strong className="font-semibold">{saved}</strong> saved. The page has been
                refreshed.
              </>
            )}
          </span>
        </p>
      )}

      <section className={saved ? "adm-card" : "adm-card mt-5"}>
        <SeoToolbar />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconSearchGlass className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {filtered ? "Nothing matches those filters" : "There are no records yet"}
            </p>
            <p className="adm-empty-body">
              {filtered
                ? "Try a shorter search term, or reset the filters to see every page."
                : "This list is built from the products, ranges, articles and policy pages that exist. Add one of those and it appears here with its automatic wording already worked out."}
            </p>
          </div>
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-lg">
                <thead>
                  <tr>
                    <th>Record</th>
                    <th>Address</th>
                    <th>Title in a result</th>
                    <th>Description</th>
                    <th>Wording</th>
                    {/* An action-column header would only repeat what the two
                        icon buttons in it already say. */}
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={`${row.entityType}:${row.entityId ?? row.slug}`}>
                      <td>
                        <span className="adm-table-strong block">{row.label}</span>
                        <span className="text-[12px]">
                          {ENTITY_TYPE_LABELS[row.entityType]}
                        </span>
                        {!row.isLive && (
                          <span className="adm-badge adm-badge-warn adm-badge-plain">
                            not on the site
                          </span>
                        )}
                      </td>
                      <td className="adm-mono whitespace-nowrap">{row.path}</td>
                      <td>
                        <span className="adm-comp">{row.effectiveTitle}</span>
                        {row.flags.titleLong && (
                          <span className="adm-badge adm-badge-warn adm-badge-plain">
                            over {SEO_TITLE_IDEAL_MAX} characters
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="adm-comp">{preview(row.effectiveDescription)}</span>
                        {(row.flags.descriptionShort || row.flags.descriptionLong) && (
                          <span className="adm-badge adm-badge-warn adm-badge-plain">
                            {row.flags.descriptionShort ? "short" : "long"}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        {/* The cell names the value the Wording filter was
                            set to. Only this filter selects every row it
                            returns for the same reason, so under it that
                            reason replaces the source badge. It wraps rather
                            than widen the column into a scroll. */}
                        {state === "attention" ? (
                          <span className="adm-badge adm-badge-warn adm-badge-plain adm-badge-wrap">
                            Outside the usual lengths
                          </span>
                        ) : row.overrideFields > 0 ? (
                          <>
                            <span className="adm-badge adm-badge-info">Written here</span>
                            <span className="block text-[12px] mt-1">
                              {row.overrideFields} of 5 · {formatPanelDate(row.updatedAt)}
                            </span>
                          </>
                        ) : (
                          // Not a warning and not an empty cell: automatic is
                          // the finished state for almost every row on this
                          // screen, and a badge that said otherwise would read
                          // as 40 unfinished records.
                          <span className="adm-badge adm-badge-neutral adm-badge-plain">
                            Automatic
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="adm-row-acts">
                          {row.entityId ? (
                            <RowActions
                              entityType={row.entityType}
                              entityId={row.entityId}
                              label={row.label}
                              overrideFields={row.overrideFields}
                            />
                          ) : (
                            // A policy page with no row in this database has no
                            // id to hang an override on, so no control is
                            // offered rather than one that would fail. The
                            // Pages screen is where that is explained.
                            <span className="text-[12px] text-[var(--adm-fg-4)]">
                              no record
                            </span>
                          )}

                          {/* Withheld unless the page really resolves — a link
                              to a 404 is exactly what would be misread as a
                              bug. */}
                          {row.isLive && (
                            <a
                              href={row.path}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${row.label} on the site`}
                              className="adm-icon-btn"
                            >
                              <IconExternal className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-pager">
              <span className="adm-pager-text">
                Showing {first}–{last} of {result.total}
                {filtered ? " matching" : ""} {result.total === 1 ? "page" : "pages"}
                {!filtered && (
                  <>
                    {" "}
                    · {result.customised} with wording written here ·{" "}
                    {result.attention} outside the usual lengths
                  </>
                )}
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
