import Image from "next/image";
import Link from "next/link";
import PillBadge from "@/components/ui/PillBadge";
import CircularArrow from "@/components/ui/CircularArrow";
import { getAssetUrl } from "@/utils/assets";

interface AboutSectionProps {
  /**
   * `h1` when this section leads its own page, `h2` when it is one band among
   * many on the homepage. Promoting the existing heading avoids a second,
   * duplicate page title above the section.
   */
  headingLevel?: "h1" | "h2";
  /**
   * The published products and the ranges a visitor can open, for the
   * floating badge. Passed in rather than typed into the copy, which said
   * "25+ SKUs" and "6 … ranges" and went stale the first time the panel added
   * a product.
   */
  productCount: number;
  rangeCount: number;
}

export default function AboutSection({
  headingLevel = "h2",
  productCount,
  rangeCount,
}: AboutSectionProps) {
  const Heading = headingLevel;

  return (
    <section id="about" className="py-20 bg-[var(--canvas)] border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column Text */}
          <div className="flex flex-col gap-6">
            <div>
              <PillBadge>Company Profile</PillBadge>
              <Heading className="text-3xl sm:text-4xl font-extrabold text-[var(--ink900)] mt-3">
                Built for <span className="text-[var(--b900)]">Stockists</span> & PCD Franchise Partners
              </Heading>
            </div>

            <p className="text-sm sm:text-base text-[var(--ink600)] leading-relaxed">
              Based in Nagpur, Maharashtra, Medelis Healthcare was founded in the year 2009. We have witnessed tremendous growth with the support of our team members, building a large client base across various parts of the country — and now operate from Bengaluru, Karnataka, supplying high-potency molecules across cardiology, neurology, diabetes, orthopaedics, gastrology, and general medicine.
            </p>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-3 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold pl-6 pr-2.5 py-3 rounded-full shadow-md transition-all group"
              >
                <span>Partner With Us</span>
                <CircularArrow variant="primary" size="md" />
              </Link>
            </div>
          </div>

          {/* Right Column Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/3]">
              <Image
                src={getAssetUrl("/images/hero_family.png")}
                alt="Medelis Healthcare trust and healthy Indian families"
                fill
                className="object-cover"
              />
            </div>

            {/* Overlapping Floating Badge — hidden with an empty catalogue
                rather than claiming "0 SKUs". */}
            {productCount > 0 && (
              <div className="absolute -bottom-6 -right-2 sm:right-6 bg-white rounded-2xl p-6 shadow-xl max-w-xs border border-slate-100">
                <div className="text-3xl font-extrabold text-[var(--b900)]">
                  {productCount} {productCount === 1 ? "SKU" : "SKUs"}
                </div>
                <div className="text-xs font-semibold text-[var(--ink600)] mt-1">
                  {productCount === 1 ? "Formulation" : "Formulations"}
                  {rangeCount > 0 &&
                    ` across ${rangeCount} speciality therapeutic ${rangeCount === 1 ? "range" : "ranges"}`}
                  .
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
