import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";
import { getEnquiryDetail, rangeTitlesForSlugs } from "@/lib/admin/enquiries";
import {
  STATUS_HELP,
  STATUS_BADGE,
  STATUS_LABELS,
  TYPE_LABELS,
  TYPE_SOURCE,
} from "@/lib/admin/enquiry-schema";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconAlert, IconChevronLeft, IconExternal } from "@/components/admin/icons";
import RowActions from "../RowActions";
import StatusSelect from "../StatusSelect";

export const metadata = {
  title: "Enquiry",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

/** How long somebody has been in the trade, as the picker put it. */
const EXPERIENCE_LABELS: Record<string, string> = {
  new: "New to pharma distribution",
  "1-3": "1 to 3 years",
  "3-10": "3 to 10 years",
  "10+": "More than 10 years",
};

/** One labelled value. Empty reads as "not given", never as a blank cell. */
function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <span className="adm-kv-label">{label}</span>
      <span className="adm-kv-value" data-empty={value ? undefined : "true"}>
        {value || "not given"}
      </span>
    </div>
  );
}

/**
 * One enquiry, in full.
 *
 * The only read screen in the panel: every other module's `[id]` route is an
 * edit form, and this one has nothing to save. What it is for is working a
 * lead — the number to ring, the address to write to, what they asked about,
 * and the one control that says where it has got to.
 */
/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.enquiries.map((row) => ({ id: row.id as string }));
}

export default async function EnquiryDetailPage({ params }: PageProps) {
  // Re-checked per entry point: the layout guard does not run for actions.
  await requireAdmin();

  const { id } = await params;
  const detail = await getEnquiryDetail(id);

  // A record that does not exist. A *deleted* one is shown — see
  // `getEnquiryDetail`: there is no save here to half-resurrect it with, and
  // this is the only screen the message can be read on.
  if (!detail) notFound();

  const { enquiry, items, franchise } = detail;

  const rangeTitles = franchise?.rangesOfInterest
    ? await rangeTitlesForSlugs(franchise.rangesOfInterest.split(",").filter(Boolean))
    : [];

  return (
    <>
      <Link href="/admin/enquiries" className="adm-btn adm-btn-ghost adm-btn-sm -ml-2">
        <IconChevronLeft className="w-4 h-4" />
        All enquiries
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mt-3">
        <div className="min-w-0">
          <h1 className="adm-page-title">{enquiry.fullName}</h1>
          <p className="adm-page-lede">
            {enquiry.firmName ? `${enquiry.firmName} — ` : ""}
            {TYPE_SOURCE[enquiry.enquiryType]} Received{" "}
            {formatPanelDateTime(enquiry.createdAt)}.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {enquiry.isDeleted ? (
            <span className={`adm-badge ${STATUS_BADGE[enquiry.status]}`}>
              {STATUS_LABELS[enquiry.status]}
            </span>
          ) : (
            <StatusSelect
              id={enquiry.id}
              name={enquiry.fullName}
              status={enquiry.status}
              size="md"
            />
          )}
          {/* The same two controls the list row carries, minus the link to the
              page they are already on. */}
          <RowActions
            id={enquiry.id}
            name={enquiry.fullName}
            status={enquiry.status}
            isDeleted={enquiry.isDeleted}
            showOpen={false}
          />
        </div>
      </div>

      {enquiry.isDeleted && (
        <p className="adm-notice mt-4" role="status">
          <span className="adm-notice-icon">
            <IconAlert className="w-4 h-4" />
          </span>
          <span>
            <strong className="font-semibold">This enquiry is deleted.</strong> It is out of
            the inbox and out of the counts, and its status cannot be changed while it stays
            that way. The record is kept — restore it to put it back at{" "}
            {STATUS_LABELS[enquiry.status].toLowerCase()}.
          </span>
        </p>
      )}

      {!enquiry.isDeleted && (
        <p className="adm-hint mt-4">{STATUS_HELP[enquiry.status]}</p>
      )}

      <section className="adm-card mt-3">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Who sent it</h2>
            <p className="adm-hint mt-0.5">
              As they typed it — nothing here has been reformatted
            </p>
          </div>
          <span className="adm-badge adm-badge-neutral adm-badge-plain">
            {TYPE_LABELS[enquiry.enquiryType]}
          </span>
        </div>

        <div className="adm-card-body">
          <div className="adm-kv">
            <Field label="Name" value={enquiry.fullName} />
            <Field label="Firm" value={enquiry.firmName} />
            <div>
              <span className="adm-kv-label">Mobile</span>
              <a
                href={`tel:${enquiry.mobile.replace(/[^\d+]/g, "")}`}
                className="adm-kv-value adm-mono text-[var(--adm-brand)] hover:underline"
              >
                {enquiry.mobile}
              </a>
            </div>
            <div>
              <span className="adm-kv-label">Email</span>
              {enquiry.email ? (
                <a
                  href={`mailto:${enquiry.email}`}
                  className="adm-kv-value text-[var(--adm-brand)] hover:underline"
                >
                  {enquiry.email}
                </a>
              ) : (
                <span className="adm-kv-value" data-empty="true">
                  not given
                </span>
              )}
            </div>
            <Field label="City" value={enquiry.city} />
            <Field label="State" value={enquiry.state} />
          </div>

          <div className="mt-6">
            <span className="adm-kv-label">Message</span>
            {enquiry.message ? (
              <p className="adm-quote mt-1.5">{enquiry.message}</p>
            ) : (
              <p className="adm-kv-value" data-empty="true">
                {enquiry.enquiryType === "product" || enquiry.enquiryType === "batch"
                  ? "None — the message is optional on this form, and the products below are the enquiry."
                  : "None."}
              </p>
            )}
          </div>
        </div>
      </section>

      {(enquiry.enquiryType === "product" || enquiry.enquiryType === "batch") && (
        <section className="adm-card mt-5">
          <div className="adm-card-head">
            <div>
              <h2 className="adm-section-title">
                {items.length === 1 ? "The product" : "The products"}
              </h2>
              <p className="adm-hint mt-0.5">
                {/*
                  The snapshot is the record. Saying so on the screen matters:
                  an operator comparing this against the catalogue will find
                  differences where a product has been edited since, and that
                  is the table working, not a bug.
                */}
                Recorded as they read when the enquiry was sent, so editing a product later
                cannot rewrite what somebody asked about
              </p>
            </div>
            <span className="adm-badge adm-badge-neutral adm-badge-plain">
              {items.length} {items.length === 1 ? "SKU" : "SKUs"}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="adm-card-body">
              <p className="adm-kv-value" data-empty="true">
                No products were recorded against this enquiry. That happens when the SKU was
                removed from the catalogue between the page being opened and the form being
                sent — the enquiry itself is unaffected.
              </p>
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Brand</th>
                    <th>Composition</th>
                    <th>Code</th>
                    <th>
                      <span className="sr-only">Live page</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="adm-table-strong">{item.brandName}</td>
                      <td>
                        <span className="adm-comp">{item.composition}</span>
                        {item.quantityNote && (
                          <span className="block mt-1 text-[12px] text-[var(--adm-fg-3)]">
                            {item.quantityNote}
                          </span>
                        )}
                      </td>
                      <td className="adm-mono whitespace-nowrap text-[12.5px]">
                        {item.productCode || "—"}
                      </td>
                      <td>
                        {/* Withheld where the product has been deleted or
                            unlinked: a link to a 404 reads as a broken panel. */}
                        {item.liveSlug ? (
                          <a
                            href={`/products/${item.liveSlug}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--adm-brand)] hover:underline whitespace-nowrap"
                          >
                            View page
                            <IconExternal className="w-3 h-3 flex-shrink-0" />
                          </a>
                        ) : (
                          <span className="text-[12px] text-[var(--adm-fg-4)] whitespace-nowrap">
                            no longer listed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {franchise && (
        <section className="adm-card mt-5">
          <div className="adm-card-head">
            <div>
              <h2 className="adm-section-title">Territory application</h2>
              <p className="adm-hint mt-0.5">
                The fields only the franchise form collects
              </p>
            </div>
          </div>
          <div className="adm-card-body">
            <div className="adm-kv">
              <Field label="District" value={franchise.district} />
              <Field label="Current business" value={franchise.currentBusiness} />
              <Field
                label="Years in the trade"
                value={
                  franchise.experience
                    ? EXPERIENCE_LABELS[franchise.experience] ?? franchise.experience
                    : null
                }
              />
            </div>

            <div className="mt-6">
              <span className="adm-kv-label">Ranges of interest</span>
              {rangeTitles.length > 0 ? (
                <span className="flex flex-wrap gap-2 mt-1.5">
                  {rangeTitles.map((title) => (
                    <span key={title} className="adm-badge adm-badge-info">
                      {title}
                    </span>
                  ))}
                </span>
              ) : (
                <span className="adm-kv-value" data-empty="true">
                  None ticked.
                </span>
              )}
            </div>
          </div>
        </section>
      )}

      {/*
        The submission's own trail. Small print because it is not what anybody
        opens the record for — but the source page is how a lead is attributed
        to a product page or a campaign, and the address is what tells spam from
        a real firm sending twice.
      */}
      <section className="adm-card mt-5">
        <div className="adm-card-head">
          <div>
            <h2 className="adm-section-title">Submission</h2>
            <p className="adm-hint mt-0.5">Recorded automatically, not typed by anyone</p>
          </div>
        </div>
        <div className="adm-card-body">
          <div className="adm-kv">
            <div>
              <span className="adm-kv-label">Sent from</span>
              {enquiry.sourceUrl ? (
                <a
                  href={enquiry.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adm-kv-value adm-mono text-[var(--adm-brand)] hover:underline"
                >
                  {enquiry.sourceUrl}
                </a>
              ) : (
                <span className="adm-kv-value" data-empty="true">
                  not recorded
                </span>
              )}
            </div>
            <Field label="Received" value={formatPanelDateTime(enquiry.createdAt)} />
            <Field label="IP address" value={enquiry.ipAddress} />
            <Field label="Browser" value={enquiry.userAgent} />
          </div>
        </div>
      </section>
    </>
  );
}
