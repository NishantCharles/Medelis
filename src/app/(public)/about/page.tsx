import { countWord, getClientLogos, getProducts, getRanges, getTestimonials } from "@/lib/content";
import AboutSection from "@/components/sections/AboutSection";
import OurTeam from "@/components/sections/OurTeam";
import SourcingStandards from "@/components/sections/SourcingStandards";
import Testimonials from "@/components/sections/Testimonials";
import ClientLogos from "@/components/sections/ClientLogos";
import { pageMetadata } from "@/lib/seo";

// The range count is derived, never typed, and the clause drops at zero.
export async function generateMetadata() {
  const n = (await getRanges()).length;
  return pageMetadata({
    title: "About Us — Pharmaceutical Marketing & Distribution",
    description: `Medelis Healthcare is a pharmaceutical marketing and distribution company supplying ${
      n > 0 ? `${countWord(n)} therapeutic ${n === 1 ? "range" : "ranges"}` : "medicines"
    } to distributors, stockists and PCD partners across India.`,
    path: "/about",
  });
}

export default async function AboutPage() {
  const [testimonials, clientLogos, products, ranges] = await Promise.all([
    getTestimonials(),
    getClientLogos(),
    getProducts(),
    getRanges(),
  ]);

  return (
    <>
      {/* AboutSection leads this page, so its heading is the page's h1. */}
      <AboutSection headingLevel="h1" productCount={products.length} rangeCount={ranges.length} />
      <OurTeam />
      <SourcingStandards />

      {/* Both hide themselves while the client has not supplied content. */}
      <Testimonials testimonials={testimonials} />
      <ClientLogos logos={clientLogos} />
    </>
  );
}
