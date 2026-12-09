import Link from "next/link";
import { MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import { dashboardData } from "@/lib/admin/dashboard";
import { requireAdmin } from "@/lib/auth-guard";
import { STATUS_BADGE, TYPE_LABELS } from "@/lib/admin/enquiry-schema";
import {
  IconArticle,
  IconBox,
  IconInbox,
  IconLayers,
} from "@/components/admin/icons";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboard() {
  // Re-checked here rather than trusted from the layout: a layout does not run
  // for a server action, so guarding is per-entry-point, not per-tree.
  await requireAdmin();

  const [
    products,
    publishedProducts,
    ranges,
    insights,
    publishedInsights,
    faqs,
    testimonials,
    clientLogos,
    team,
    enquiries,
    newEnquiries,
    recent,
    topRanges,
  ] = await dashboardData();

  /** COUNT(*) arrives as a string through some drivers; normalise it. */
  const n = (rows: { n: number }[]) => Number(rows[0]?.n ?? 0);

  const hiddenRanges = topRanges.filter(
    (r) => Number(r.products) < MIN_PRODUCTS_PER_RANGE,
  ).length;

  /*
   * Each tile is a headline count plus the two figures that actually qualify
   * it — published against draft, visible against hidden. Every one of them is
   * a count the page already runs; nothing here is derived for decoration.
   */
  const stats = [
    {
      label: "Products",
      value: n(products),
      icon: IconBox,
      cells: [
        { label: "Published", value: n(publishedProducts) },
        { label: "Draft", value: n(products) - n(publishedProducts), warn: true },
      ],
    },
    {
      label: "Therapeutic ranges",
      value: n(ranges),
      icon: IconLayers,
      cells: [
        { label: "Visible", value: n(ranges) - hiddenRanges },
        { label: "Hidden", value: hiddenRanges, warn: true },
      ],
    },
    {
      label: "Insights",
      value: n(insights),
      icon: IconArticle,
      cells: [
        { label: "Published", value: n(publishedInsights) },
        { label: "Draft", value: n(insights) - n(publishedInsights), warn: true },
      ],
    },
    {
      label: "Enquiries",
      value: n(enquiries),
      icon: IconInbox,
      cells: [
        { label: "Unread", value: n(newEnquiries), warn: true },
        { label: "Handled", value: n(enquiries) - n(newEnquiries) },
      ],
    },
  ];

  // Content the client still owes. Naming it beats showing zeroes silently.
  const awaiting = [
    { label: "FAQs", value: n(faqs) },
    { label: "Testimonials", value: n(testimonials) },
    { label: "Client logos", value: n(clientLogos) },
    { label: "Team members", value: n(team) },
  ].filter((row) => row.value === 0);

  const maxProducts = Math.max(1, ...topRanges.map((r) => Number(r.products)));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="adm-page-title">Dashboard</h1>
          <p className="adm-page-lede">
            What is live on the site right now, and what is still waiting on content.
          </p>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="adm-stat">
              <div className="adm-stat-head">
                <span className="adm-stat-icon">
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="adm-stat-heading">
                  <span className="adm-stat-label">{stat.label}</span>
                  <span className="adm-stat-value">{stat.value}</span>
                </span>
              </div>
              <div className="adm-stat-foot">
                {stat.cells.map((cell) => (
                  <span key={cell.label} className="adm-stat-cell">
                    <span className="adm-stat-cell-label">{cell.label}</span>
                    <span
                      className="adm-stat-cell-value"
                      /* Only worth colouring when there is something there. */
                      data-tone={cell.warn && cell.value > 0 ? "warn" : undefined}
                    >
                      {cell.value}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/*
        A wide working column and a narrower right rail, rather than a stack of
        full-width bands. The rail holds the things you glance at; the left
        column holds the thing you came to read.
      */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] gap-5 mt-5 items-start">
        <div className="flex flex-col gap-5 min-w-0">
        {/* Recent enquiries */}
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2 className="adm-section-title">Recent enquiries</h2>
              <p className="adm-hint mt-0.5">Newest first</p>
            </div>
            <Link href="/admin/enquiries" className="adm-btn adm-btn-secondary adm-btn-sm">
              Open the inbox
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="adm-empty">
              <span className="adm-empty-icon">
                <IconInbox className="w-[18px] h-[18px]" />
              </span>
              <p className="adm-empty-title">No enquiries yet</p>
              <p className="adm-empty-body">
                The site&apos;s four forms — the product modal, the enquiry cart, the contact
                form and the franchise application — all submit to the inbox. Nothing has come
                in yet.
              </p>
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <Link
                          href={`/admin/enquiries/${row.id}`}
                          className="adm-table-strong block hover:underline"
                        >
                          {row.name}
                        </Link>
                        {row.firm && <span className="text-[12px]">{row.firm}</span>}
                      </td>
                      <td>{TYPE_LABELS[row.type]}</td>
                      <td>
                        <span
                          className={`adm-badge ${STATUS_BADGE[row.status] ?? "adm-badge-neutral"}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {awaiting.length > 0 && (
          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2 className="adm-section-title">Waiting on content</h2>
                <p className="adm-hint mt-0.5">
                  Built and hiding themselves until there is something to show
                </p>
              </div>
            </div>
            <div className="adm-card-body">
              <div className="flex flex-wrap gap-2">
                {awaiting.map((row) => (
                  <span key={row.label} className="adm-badge adm-badge-neutral">
                    {row.label}
                  </span>
                ))}
              </div>
              <p className="adm-hint mt-3 max-w-[62ch]">
                These need the client&apos;s own material — permission to publish quotes, usable
                logo files, their question set, real names. The public site is correct without
                them, and each section appears the moment its first record exists.
              </p>
            </div>
          </section>
        )}
        </div>

        {/* Catalogue spread — the rail. */}
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2 className="adm-section-title">Catalogue by range</h2>
              <p className="adm-hint mt-0.5">
                A range under {MIN_PRODUCTS_PER_RANGE}{" "}
                {MIN_PRODUCTS_PER_RANGE === 1 ? "product" : "products"} hides itself
              </p>
            </div>
          </div>
          <div className="adm-card-body flex flex-col gap-3.5">
            {topRanges.map((range) => {
              const count = Number(range.products);
              const hidden = count < MIN_PRODUCTS_PER_RANGE;
              return (
                <div key={range.slug}>
                  <div className="flex items-baseline justify-between gap-3 mb-1.5">
                    <span className="text-[12.5px] font-semibold text-[var(--adm-fg)] truncate">
                      {range.title}
                    </span>
                    <span className="flex items-center gap-2 flex-shrink-0">
                      {hidden && (
                        <span className="adm-badge adm-badge-warn adm-badge-plain">hidden</span>
                      )}
                      <span className="font-mono text-[12px] text-[var(--adm-fg-3)]">
                        {count}
                      </span>
                    </span>
                  </div>
                  {/* A proportional bar: the comparison is the point, and six
                      of them read faster than a chart. Styling lives in
                      `admin.css` as `.adm-meter` — a track and a fill are a
                      component, not two utility stacks. */}
                  <div className="adm-meter">
                    <div
                      className="adm-meter-fill"
                      data-tone={hidden ? "warn" : undefined}
                      style={{ width: `${Math.round((count / maxProducts) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>


      <p className="adm-hint mt-6">
        Enquiries, Products, Therapeutic ranges, Insights, FAQs, Testimonials, Client logos
        and Contact details are the screens built so far. The other two modules are marked in
        the sidebar and are not built yet.
      </p>
    </>
  );
}
