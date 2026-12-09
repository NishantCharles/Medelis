import { getWhyUs, getStats } from "@/lib/content";
import StatsBand from "@/components/sections/StatsBand";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import SourcingStandards from "@/components/sections/SourcingStandards";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Why Choose Us — Distributor & PCD Partner Benefits",
  description:
    "Monopoly district rights, consistent packing between batches, enquiries quoted within one working day, and a catalogue searchable by molecule rather than brand name.",
  path: "/why-us",
});

export default async function WhyUsPage() {
  const [whyUs, stats] = await Promise.all([getWhyUs(), getStats()]);

  return (
    <>
      <WhyChooseUs items={whyUs} headingLevel="h1" />
      <StatsBand stats={stats} />
      <SourcingStandards />
    </>
  );
}
