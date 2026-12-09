import { countWord, getHomepageData, getProducts, getRanges } from "@/lib/content";
import { HOMEPAGE_FAQ_LIMIT } from "@/lib/content/rules";
import { SITE_NAME, pageMetadata } from "@/lib/seo";
import Hero from "@/components/sections/Hero";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import RangeGrid from "@/components/sections/RangeGrid";
import AboutSection from "@/components/sections/AboutSection";
import ProcessSteps from "@/components/sections/ProcessSteps";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import FranchiseBand from "@/components/sections/FranchiseBand";
import Testimonials from "@/components/sections/Testimonials";
import ClientLogos from "@/components/sections/ClientLogos";
import NewsSection from "@/components/sections/NewsSection";
import FaqSection from "@/components/sections/FaqSection";
import EnquirySection from "@/components/sections/EnquirySection";

// The range count is derived, never typed — the panel can add a seventh. The
// clause drops at zero rather than claiming "Zero therapeutic ranges".
export async function generateMetadata() {
  const n = (await getRanges()).length;
  return pageMetadata({
    title: `${SITE_NAME} | Pharmaceutical Marketing & Distribution India`,
    description: `${
      n > 0
        ? `${countWord(n, true)} therapeutic ${n === 1 ? "range" : "ranges"} for Indian distributors, stockists and PCD partners.`
        : "A pharmaceutical catalogue for Indian distributors, stockists and PCD partners."
    } Search by composition rather than brand name and send one enquiry for as many products as you need.`,
    path: "/",
    image: "/images/hero_family.png",
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  // `getProducts()` is the same cached call `getHomepageData()` makes for the
  // featured strip, so the count costs no second query.
  const [data, products] = await Promise.all([getHomepageData(), getProducts()]);

  return (
    <>
      {/* 1. Full-bleed hero slider + floating stats bar */}
      <Hero slides={data.slides} stats={data.stats} />

      {/* 2. Featured products — six, one per therapeutic segment */}
      <FeaturedProducts products={data.featuredProducts} />

      {/* 3. Therapeutic range tiles */}
      <RangeGrid ranges={data.ranges} />

      {/* 4. Company introduction */}
      <AboutSection productCount={products.length} rangeCount={data.ranges.length} />

      {/* 5. How it works — enquiry to dispatch */}
      <ProcessSteps />

      {/* 6. Why choose us — distributor operational benefits */}
      <WhyChooseUs items={data.whyUs} />

      {/* 7. PCD & franchise partnership band */}
      <FranchiseBand />

      {/* 8 & 9. Testimonials and customer logos. Both hide themselves while
          empty, which they are at launch — see src/lib/content/CLAUDE.md. */}
      <Testimonials testimonials={data.testimonials} />
      <ClientLogos logos={data.clientLogos} />

      {/* 10. Blog preview — molecule and range knowledge base */}
      <NewsSection news={data.news} />

      {/* 11. FAQ preview. Also hides itself while the question set is empty.
          The cap is the shared constant, because the panel's list marks which
          questions these are and the two must be the same number. */}
      <FaqSection faqs={data.faqs} limit={HOMEPAGE_FAQ_LIMIT} showAllLink />

      {/* 12. Contact call-to-action */}
      <EnquirySection contact={data.contact} />
    </>
  );
}
