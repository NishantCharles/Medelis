"use client";

import { use } from "react";
import { useQueryParams } from "@/demo/client";
import Link from "next/link";
import { listEditablePages } from "@/lib/admin/pages";
import { formatPanelDate } from "@/lib/admin/format";
import {
  IconCheckCircle,
  IconExternal,
  IconPages,
  IconPencil,
} from "@/components/admin/icons";



/** First value only — a repeated query key is a hand-edited URL, not a filter. */
function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function PagesView() {

  const params = useQueryParams();
  const saved = one(params.saved);

  const rows = use(listEditablePages());
  const missing = rows.filter((row) => row.problem === "missing").length;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Pages</h1>
          {/*
            A list with no “New page” button needs to say why in its own lede,
            or it reads as a screen somebody forgot to finish — the same reason
            the Enquiries inbox explains its missing create button.
          */}
          <p className="adm-page-lede">
            The policy and disclaimer pages. Their wording is yours to change; their addresses
            are not — each one is a route in the codebase, a fixed entry in the sitemap and a
            link in the footer of every page on the site. So there is nothing to create here,
            nothing to delete, and no draft state: these five always exist and are always on
            the site.
          </p>
        </div>
      </div>

      {saved && (
        <p className="adm-flash mt-5" role="status">
          <span className="adm-flash-icon">
            <IconCheckCircle className="w-4 h-4" />
          </span>
          <span>
            <strong className="font-semibold">{saved}</strong> saved. The page has been
            refreshed.
          </span>
        </p>
      )}

      {missing > 0 && (
        <p className="adm-error mt-5" role="alert">
          {missing === 1 ? "One page has" : `${missing} pages have`} no record in this
          database, so {missing === 1 ? "its route" : "their routes"} currently 404 behind the
          footer links. That is a seed that has not been run here — see{" "}
          <span className="adm-mono">npm run db:seed</span>.
        </p>
      )}

      <section className={saved || missing > 0 ? "adm-card" : "adm-card mt-5"}>
        <div className="adm-table-wrap">
          <table className="adm-table adm-table-lg">
            <thead>
              <tr>
                <th>Page</th>
                <th>Address</th>
                <th>Sections</th>
                <th>Updated</th>
                <th>Status</th>
                {/* An action-column header would only repeat what the two icon
                    buttons in it already say. */}
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug}>
                  <td>
                    <span className="adm-table-strong block">{row.title ?? row.label}</span>
                    {row.title && row.title !== row.label && (
                      // The footer's link text is written into `Footer.tsx`, so
                      // a retitled page still reaches visitors under this name.
                      <span className="text-[12px]">linked in the footer as “{row.label}”</span>
                    )}
                  </td>
                  <td className="adm-mono whitespace-nowrap">/{row.slug}</td>
                  <td className="whitespace-nowrap">{row.id ? row.sectionCount : "—"}</td>
                  <td className="whitespace-nowrap text-[12.5px]">
                    {formatPanelDate(row.updatedAt)}
                  </td>
                  <td>
                    {row.problem === null ? (
                      <span className="adm-badge adm-badge-ok">On the site</span>
                    ) : row.problem === "missing" ? (
                      <span className="adm-badge adm-badge-danger">No record</span>
                    ) : (
                      <span className="adm-badge adm-badge-danger">Not being served</span>
                    )}
                  </td>
                  <td>
                    <div className="adm-row-acts">
                      {row.id ? (
                        <Link
                          href={`/admin/pages/${row.id}/edit`}
                          aria-label={`Edit ${row.title ?? row.label}`}
                          className="adm-icon-btn"
                        >
                          <IconPencil className="w-4 h-4" />
                        </Link>
                      ) : (
                        // Nothing to edit and nothing to create: the row has to
                        // come from the seed, so no control is offered rather
                        // than one that would fail.
                        <span className="adm-icon-btn opacity-40" aria-hidden="true">
                          <IconPages className="w-4 h-4" />
                        </span>
                      )}

                      {/* Withheld unless the page really resolves — a link to a
                          404 is exactly what would be misread as a bug. */}
                      {row.problem === null && (
                        <a
                          href={`/${row.slug}/`}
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
            {rows.length} pages. There is no pager and no search here on purpose — a toolbar
            over five fixed records is furniture.
          </span>
        </div>
      </section>
    </>
  );
}
