"use client";

import { useAll, useQueryParams } from "@/demo/client";
import Link from "next/link";
import { isId } from "@/lib/id";
import { listProducts, listRangeOptions } from "@/lib/admin/products";
import { formatPanelDate } from "@/lib/admin/format";
import { MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import {
  IconBox,
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconPlus,
} from "@/components/admin/icons";
import ProductsToolbar from "./ProductsToolbar";
import PublishSwitch from "./PublishSwitch";
import RowActions from "./RowActions";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function ProductsView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const statusParam = one(params.status);
  const status =
    statusParam === "published" || statusParam === "draft" || statusParam === "deleted"
      ? statusParam
      : undefined;
  /** The deleted view swaps the publish switch for a restore button. */
  const showingDeleted = status === "deleted";
  // A `range` that is not an id is a hand-edited URL: dropped rather than
  // passed to the query, which would return nothing and look like an empty
  // catalogue.
  const rangeParam = one(params.range);
  const rangeId = isId(rangeParam) ? rangeParam : undefined;
  const page = Number(one(params.page)) || 1;

  const [result, ranges] = useAll([
    listProducts({ search, status, rangeId, page }),
    listRangeOptions(),
  ]);

  const saved = one(params.saved);
  const filtered = Boolean(search || status || rangeId);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (status) next.set("status", status);
    if (rangeId) next.set("range", rangeId);
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/products?${query}` : "/admin/products";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Products</h1>
          <p className="adm-page-lede">
            Every SKU in the catalogue. An unpublished product keeps its record but disappears
            from the site, and a range with fewer than {MIN_PRODUCTS_PER_RANGE} published{" "}
            {MIN_PRODUCTS_PER_RANGE === 1 ? "product" : "products"} hides itself.
          </p>
        </div>
        <Link href="/admin/products/new" className="adm-btn adm-btn-primary">
          <IconPlus className="w-4 h-4" />
          New product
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
        <ProductsToolbar ranges={ranges} />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconBox className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : filtered
                  ? "Nothing matches those filters"
                  : "No products yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting a product here keeps the record, so it can always be restored. Nothing is waiting to be."
                : filtered
                  ? "Try a shorter search term, or reset the filters to see the whole catalogue."
                  : "Add the first product, and its page, its range listing and its sitemap entry all appear together."}
            </p>
            {!filtered && (
              <Link href="/admin/products/new" className="adm-btn adm-btn-secondary mt-4">
                <IconPlus className="w-4 h-4" />
                New product
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-lg">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Composition</th>
                    <th>Pack</th>
                    <th>Range</th>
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
                        <span className="adm-table-strong block">{row.brandName}</span>
                        <span className="flex items-center gap-2 mt-0.5">
                          {row.productCode && (
                            <span className="adm-mono">{row.productCode}</span>
                          )}
                          {/* Published state is not repeated here — it has its
                              own column, and the switch there is the control
                              as well as the indicator. */}
                          {row.isFeatured && (
                            <span className="adm-badge adm-badge-info adm-badge-plain">
                              featured
                            </span>
                          )}
                        </span>
                      </td>
                      <td>
                        <span className="adm-comp">{row.composition}</span>
                      </td>
                      <td>
                        <span className="block text-[12.5px] whitespace-nowrap">
                          {row.dosageForm}
                        </span>
                        {/* The pack line is the one thing here allowed to
                            wrap, so it gives up width to the composition
                            instead of taking it. */}
                        <span className="block text-[11.5px] text-[var(--adm-fg-4)]">
                          {row.packing}
                        </span>
                      </td>
                      <td className="whitespace-nowrap">{row.rangeTitle ?? "—"}</td>
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDate(row.updatedAt)}
                      </td>
                      <td>
                        {/* Publishing a deleted product would be meaningless —
                            it is off the site either way — so the column shows
                            when it was deleted instead. */}
                        {row.isDeleted ? (
                          <span className="adm-badge adm-badge-plain">
                            deleted {row.deletedAt ? formatPanelDate(row.deletedAt) : ""}
                          </span>
                        ) : (
                          <PublishSwitch
                            id={row.id}
                            brandName={row.brandName}
                            isPublished={row.isPublished}
                          />
                        )}
                      </td>
                      <td>
                        <RowActions
                          id={row.id}
                          brandName={row.brandName}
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
                {filtered ? " matching" : ""} {result.total === 1 ? "product" : "products"}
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
