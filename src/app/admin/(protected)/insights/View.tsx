"use client";

import { useAll, useQueryParams } from "@/demo/client";
import Link from "next/link";
import { listCategoryOptions, listInsights, UNCATEGORISED } from "@/lib/admin/insights";
import { formatPanelDate } from "@/lib/admin/format";
import {
  IconArticle,
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconPlus,
} from "@/components/admin/icons";
import InsightsToolbar from "./InsightsToolbar";
import PublishSwitch from "./PublishSwitch";
import RowActions from "./RowActions";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function InsightsView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const statusParam = one(params.status);
  const status =
    statusParam === "published" || statusParam === "draft" || statusParam === "deleted"
      ? statusParam
      : undefined;
  /** The deleted view swaps the publish switch for a restore button. */
  const showingDeleted = status === "deleted";
  const category = one(params.category) || undefined;
  const page = Number(one(params.page)) || 1;

  const [result, categories] = useAll([
    listInsights({ search, status, category, page }),
    listCategoryOptions(),
  ]);

  const saved = one(params.saved);
  const filtered = Boolean(search || status || category);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (status) next.set("status", status);
    if (category) next.set("category", category);
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/insights?${query}` : "/admin/insights";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Insights</h1>
          <p className="adm-page-lede">
            The knowledge-base articles at <span className="adm-mono">/insights</span>. The
            newest three also fill the band on the homepage, and the topic on each one becomes
            a filter chip on the index.
          </p>
        </div>
        <Link href="/admin/insights/new" className="adm-btn adm-btn-primary">
          <IconPlus className="w-4 h-4" />
          New article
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
        <InsightsToolbar categories={categories} />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconArticle className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : filtered
                  ? "Nothing matches those filters"
                  : "No articles yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting an article here keeps the record, so it can always be restored. Nothing is waiting to be."
                : filtered
                  ? "Try a shorter search term, or reset the filters to see every article."
                  : "Write the first article and it appears on the index, on the homepage band and in the sitemap. Nothing else on the site depends on it."}
            </p>
            {!filtered && (
              <Link href="/admin/insights/new" className="adm-btn adm-btn-secondary mt-4">
                <IconPlus className="w-4 h-4" />
                New article
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-lg">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Summary</th>
                    <th>Topic</th>
                    <th>Read</th>
                    <th>Published</th>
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
                      <td>
                        <span className="adm-table-strong block">{row.title}</span>
                        <span className="adm-mono">/insights/{row.slug}</span>
                      </td>
                      <td>
                        <span className="adm-comp">{row.excerpt ?? "—"}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        {row.categoryName ? (
                          <span className="adm-badge adm-badge-neutral adm-badge-plain">
                            {row.categoryName}
                          </span>
                        ) : (
                          // Not an error: the public badge falls back to the
                          // word "Insight". Worth showing plainly all the same.
                          <span className="text-[var(--adm-fg-4)]">No topic</span>
                        )}
                      </td>
                      <td className="adm-mono whitespace-nowrap">
                        {row.readTimeMinutes ? `${row.readTimeMinutes} min` : "—"}
                      </td>
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDate(row.publishedAt)}
                      </td>
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDate(row.updatedAt)}
                      </td>
                      <td>
                        {/* Publishing a deleted article would be meaningless —
                            it is off the site either way — so the column shows
                            when it was deleted instead. */}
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
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-pager">
              <span className="adm-pager-text">
                Showing {first}–{last} of {result.total}
                {filtered ? " matching" : ""} {result.total === 1 ? "article" : "articles"}
                {category === UNCATEGORISED ? " with no topic" : ""}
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
