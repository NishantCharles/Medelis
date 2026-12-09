import * as t from "@/demo/tables";
import { done } from "@/demo/result";
import type { EnquiryStatus, EnquiryType } from "./enquiry-schema";

const count = (rows: t.Row[]) => [{ n: rows.length }];

/** The dashboard's counts, in the order the page destructures them. */
export function dashboardData() {
  const products = t.live(t.products);
  const insights = t.live(t.insights);
  const enquiries = t.live(t.enquiries);
  const recent = [...enquiries]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 6)
    .map((e) => ({
      id: e.id as string,
      type: e.enquiryType as EnquiryType,
      name: e.fullName as string,
      firm: e.firmName as string | null,
      status: e.status as EnquiryStatus,
      createdAt: e.createdAt as Date,
    }));
  const topRanges = t
    .live(t.therapeuticRanges)
    .map((r) => ({
      slug: r.slug as string,
      title: r.title as string,
      products: t.live(t.productRanges).filter((link) => link.rangeId === r.id && products.some((p) => p.id === link.productId)).length,
    }))
    .sort((a, b) => b.products - a.products);
  return done([
    count(products),
    count(products.filter((p) => p.isPublished)),
    count(t.live(t.therapeuticRanges)),
    count(insights),
    count(insights.filter((i) => i.isPublished)),
    count(t.live(t.faqs)),
    count(t.live(t.testimonials)),
    count(t.live(t.clientLogos)),
    count(t.live(t.teamMembers)),
    count(enquiries),
    count(enquiries.filter((e) => e.status === "new")),
    recent,
    topRanges,
  ] as const);
}

export const unreadEnquiryCount = () => done(t.live(t.enquiries).filter((e) => e.status === "new").length);
