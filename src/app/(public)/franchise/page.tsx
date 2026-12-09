import Link from "next/link";
import { countWord, getRanges, getWhyUs } from "@/lib/content";
import PillBadge from "@/components/ui/PillBadge";
import ProcessSteps from "@/components/sections/ProcessSteps";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import FranchiseApplicationForm from "./FranchiseApplicationForm";

// The range count is derived, never typed, and the clause drops at zero.
export async function generateMetadata() {
  const n = (await getRanges()).length;
  return pageMetadata({
    title: "PCD Pharma Franchise — District Monopoly Rights",
    description: `Apply for a PCD pharma franchise with Medelis Healthcare. Monopoly rights by district, ${
      n > 0 ? `${countWord(n)} therapeutic ${n === 1 ? "range" : "ranges"}, ` : ""
    }promotional support, and terms confirmed in writing.`,
    path: "/franchise",
  });
}

/**
 * The PCD / business-opportunity page. It stands in for the client scope's
 * "Product Development Consultation" — see docs/01-project-context.md §13.
 *
 * Everything here is drawn from copy the client has already approved elsewhere
 * on the site: the `whyUs` records, the live ranges, and the ordering process
 * published on /shipping-policy. No commercial specifics — minimum order
 * quantities, margins, investment figures, the promotional-input list — are
 * stated, because those are terms only the client can set and a
 * plausible-looking invention would be quoted back at them.
 */

const WHO_CAN_APPLY = [
  {
    title: "Distributors and stockists",
    body: "Established trade networks looking to add a speciality range under a district monopoly.",
  },
  {
    title: "Retail chemists expanding",
    body: "Pharmacies moving into distribution within their own district.",
  },
  {
    title: "Medical representatives",
    body: "Field professionals with prescriber relationships who want to work a territory independently.",
  },
  {
    title: "New entrants",
    body: "First-time distributors — the range and the territory get sized to what you can service.",
  },
];

export default async function FranchisePage() {
  const [ranges, whyUs] = await Promise.all([getRanges(), getWhyUs()]);

  return (
    <div className="bg-[var(--canvas)]">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "PCD Franchise", path: "/franchise" },
        ])}
      />

      {/* Intro and application form side by side: the form is the point of the page. */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink600)] mb-6">
            <Link href="/" className="hover:text-[var(--b900)]">Home</Link>
            <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
            <span className="text-[var(--b900)] font-bold">PCD Franchise</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="flex flex-col gap-6">
              <div>
                <PillBadge>Business Opportunity</PillBadge>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--ink900)] mt-3 leading-tight">
                  PCD Partnerships,{" "}
                  <span className="text-[var(--b900)]">District by District</span>
                </h1>
              </div>

              <p className="text-base text-[var(--ink600)] leading-relaxed">
                Medelis Healthcare appoints one partner per district and puts it in writing. You
                get the therapeutic catalogue on offer, promotional support, and rates confirmed
                against a written quotation rather than a phone call.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {whyUs.map((item) => (
                  <div
                    key={item.title}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
                  >
                    <h2 className="text-sm font-bold text-[var(--ink900)] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[var(--ink600)] mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[var(--ink400)] leading-relaxed">
                Minimum order quantities, trade margins and freight terms are set per territory
                and confirmed in writing before anything is committed. Ask for them as part of
                your application.
              </p>
            </div>

            <div id="apply" className="scroll-mt-28">
              <FranchiseApplicationForm ranges={ranges} />
            </div>
          </div>
        </div>
      </section>

      {/* The range on offer — the live ranges, not a claimed catalogue. */}
      <section className="py-16 bg-[var(--canvas-deep)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <PillBadge>The Range on Offer</PillBadge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mt-3">
              {ranges.length} Therapeutic <span className="text-[var(--b900)]">Segments</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink600)] mt-3">
              Take the full catalogue, or the segments that match your prescriber base.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ranges.map((range) => (
              <Link
                key={range.slug}
                href={`/${range.slug}`}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-hover border border-slate-100 card-lift group"
              >
                <h3 className="text-base font-bold text-[var(--ink900)] group-hover:text-[var(--b900)] transition-colors">
                  {range.title}
                </h3>
                <p className="text-xs text-[var(--ink600)] mt-1.5 leading-relaxed">
                  {range.description}
                </p>
                <p className="text-[11px] font-bold text-[var(--color-brand-accent)] bg-[var(--color-brand-accent-light)] inline-block px-2.5 py-1 rounded-full mt-3">
                  {range.productCount}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Who can apply */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <PillBadge>Who Can Apply</PillBadge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mt-3">
              Who This Is <span className="text-[var(--b900)]">For</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WHO_CAN_APPLY.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--color-brand-accent-light)] text-[var(--color-brand-accent)] flex items-center justify-center">
                  <svg className="w-5 h-5 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                    <path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" />
                    <circle cx="10" cy="7" r="4" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-[var(--ink900)] leading-snug">{item.title}</h3>
                <p className="text-xs text-[var(--ink600)] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProcessSteps />

      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink900)]">
            Ready to check your district?
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink600)] mt-3">
            Applying costs nothing and commits nothing. We confirm territory availability first.
          </p>
          <Link
            href="#apply"
            className="inline-flex items-center gap-2 mt-6 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold px-7 py-3.5 rounded-full shadow-md transition-all"
          >
            Apply for a territory
          </Link>
        </div>
      </section>
    </div>
  );
}
