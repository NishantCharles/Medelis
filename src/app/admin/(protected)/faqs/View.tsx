"use client";

import { useAll, useQueryParams } from "@/demo/client";
import Link from "next/link";
import { listFaqs, listGroupOptions, UNGROUPED } from "@/lib/admin/faqs";
import { HOMEPAGE_FAQ_LIMIT } from "@/lib/content/rules";
import { formatPanelDate } from "@/lib/admin/format";
import {
  IconCheckCircle,
  IconChevron,
  IconChevronLeft,
  IconHelp,
  IconPlus,
} from "@/components/admin/icons";
import FaqsToolbar from "./FaqsToolbar";
import PublishSwitch from "./PublishSwitch";
import RowActions from "./RowActions";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** The answer, cut to a length a table cell can hold. */
function preview(answer: string) {
  const flat = answer.replace(/\s+/g, " ").trim();
  return flat.length > 120 ? `${flat.slice(0, 119).trimEnd()}…` : flat;
}

export default function FaqsView() {

  const params = useQueryParams();

  const search = one(params.q)?.trim() || undefined;
  const statusParam = one(params.status);
  const status =
    statusParam === "published" || statusParam === "draft" || statusParam === "deleted"
      ? statusParam
      : undefined;
  /** The deleted view swaps the publish switch for a restore button. */
  const showingDeleted = status === "deleted";
  const group = one(params.group) || undefined;
  const page = Number(one(params.page)) || 1;

  const [result, groups] = useAll([
    listFaqs({ search, status, group, page }),
    listGroupOptions(),
  ]);

  const saved = one(params.saved);
  const filtered = Boolean(search || status || group);

  /** A page link that keeps the current filters. */
  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (status) next.set("status", status);
    if (group) next.set("group", group);
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/admin/faqs?${query}` : "/admin/faqs";
  };

  const first = (result.page - 1) * result.perPage + 1;
  const last = Math.min(result.page * result.perPage, result.total);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">FAQs</h1>
          <p className="adm-page-lede">
            The question set behind <span className="adm-mono">/faq</span>. The first{" "}
            {HOMEPAGE_FAQ_LIMIT} published questions also fill the band on the homepage, and a
            group becomes a heading on the page. These are site-wide — the questions on a
            single product page are edited on that product.
          </p>
        </div>
        <Link href="/admin/faqs/new" className="adm-btn adm-btn-primary">
          <IconPlus className="w-4 h-4" />
          New question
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
        <FaqsToolbar groups={groups} />

        {result.rows.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <IconHelp className="w-[18px] h-[18px]" />
            </span>
            <p className="adm-empty-title">
              {showingDeleted
                ? "Nothing has been deleted"
                : filtered
                  ? "Nothing matches those filters"
                  : "No questions yet"}
            </p>
            <p className="adm-empty-body">
              {showingDeleted
                ? "Deleting a question here keeps the record, so it can always be restored. Nothing is waiting to be."
                : filtered
                  ? "Try a shorter search term, or reset the filters to see every question."
                  : "The FAQ page is in the main navigation, so it cannot hide itself the way the homepage band does — until the first question exists it shows a panel inviting visitors to ask the distribution desk instead."}
            </p>
            {!filtered && (
              <Link href="/admin/faqs/new" className="adm-btn adm-btn-secondary mt-4">
                <IconPlus className="w-4 h-4" />
                New question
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
                    <th>Question</th>
                    <th>Answer</th>
                    <th>Group</th>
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
                        <span className="adm-table-strong block">{row.question}</span>
                        {/* Which questions reach the homepage is a function of
                            sort order and publish state across the whole
                            table, so it is worked out in `listFaqs` rather
                            than guessed from this page of rows. */}
                        {row.onHomepage && (
                          <span className="adm-badge adm-badge-info adm-badge-plain">
                            on the homepage
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="adm-comp">{preview(row.answer)}</span>
                      </td>
                      <td className="whitespace-nowrap">
                        {row.groupName ? (
                          <span className="adm-badge adm-badge-neutral adm-badge-plain">
                            {row.groupName}
                          </span>
                        ) : (
                          // Not an error: ungrouped questions render under
                          // "Other questions" once anything else is grouped,
                          // and as a flat list when nothing is.
                          <span className="text-[var(--adm-fg-4)]">No group</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-[12.5px]">
                        {formatPanelDate(row.updatedAt)}
                      </td>
                      <td>
                        {/* Publishing a deleted question would be meaningless —
                            it is off the site either way — so the column shows
                            when it was deleted instead. */}
                        {row.isDeleted ? (
                          <span className="adm-badge adm-badge-plain">
                            deleted {row.deletedAt ? formatPanelDate(row.deletedAt) : ""}
                          </span>
                        ) : (
                          <PublishSwitch
                            id={row.id}
                            question={row.question}
                            isPublished={row.isPublished}
                          />
                        )}
                      </td>
                      <td>
                        <RowActions
                          id={row.id}
                          question={row.question}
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
                {filtered ? " matching" : ""} {result.total === 1 ? "question" : "questions"}
                {group === UNGROUPED ? " with no group" : ""}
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
