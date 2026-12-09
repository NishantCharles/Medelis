import * as t from "@/demo/tables";
import { byDeleted, done, includes, paginate } from "@/demo/result";
import type { EnquiryStatus, EnquiryType } from "./enquiry-schema";

export interface EnquiryListRow {
  id: string;
  enquiryType: EnquiryType;
  fullName: string;
  firmName: string | null;
  mobile: string;
  email: string | null;
  city: string | null;
  state: string | null;
  status: EnquiryStatus;
  createdAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
  itemCount: number;
}

export interface EnquiryListQuery {
  search?: string;
  type?: EnquiryType;
  status?: EnquiryStatus;
  deleted?: boolean;
  page?: number;
  perPage?: number;
}

export interface EnquiryRecord {
  id: string;
  enquiryType: EnquiryType;
  fullName: string;
  firmName: string | null;
  mobile: string;
  email: string | null;
  city: string | null;
  state: string | null;
  message: string | null;
  sourceUrl: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  status: EnquiryStatus;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

const itemsOf = (id: string) => t.bySort(t.live(t.enquiryItems).filter((i) => i.enquiryId === id));

export function listEnquiries(query: EnquiryListQuery) {
  const rows = byDeleted(t.enquiries, Boolean(query.deleted))
    .filter((e) => includes(query.search, e.fullName, e.firmName, e.mobile, e.email, e.city))
    .filter((e) => !query.type || e.enquiryType === query.type)
    .filter((e) => !query.status || e.status === query.status)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((e): EnquiryListRow => ({
      id: e.id, enquiryType: e.enquiryType, fullName: e.fullName, firmName: e.firmName, mobile: e.mobile, email: e.email,
      city: e.city, state: e.state, status: e.status, createdAt: e.createdAt, isDeleted: e.isDeleted, deletedAt: e.deletedAt,
      itemCount: itemsOf(e.id).length,
    }));
  return done(paginate(rows, query));
}

export function enquiryStatusCounts() {
  const counts: Record<EnquiryStatus, number> = { new: 0, contacted: 0, closed: 0 };
  for (const e of t.live(t.enquiries)) counts[e.status as EnquiryStatus] += 1;
  return done(counts);
}

export function getEnquiryDetail(id: string) {
  const enquiry = t.enquiries.find((e) => e.id === id) as EnquiryRecord | undefined;
  if (!enquiry) return done(null);
  const items = itemsOf(id).map((item) => {
    const product = t.products.find((p) => p.id === item.productId);
    return {
      id: item.id as string,
      productId: item.productId as string | null,
      brandName: item.brandNameSnapshot as string,
      composition: item.compositionSnapshot as string,
      productCode: item.productCodeSnapshot as string | null,
      quantityNote: item.quantityNote as string | null,
      liveSlug: product && !product.isDeleted ? (product.slug as string) : null,
    };
  });
  const franchise = t.live(t.enquiryFranchiseDetails).find((f) => f.enquiryId === id);
  return done({
    enquiry,
    items,
    franchise: franchise
      ? {
          district: franchise.district as string | null,
          currentBusiness: franchise.currentBusiness as string | null,
          experience: franchise.experience as string | null,
          rangesOfInterest: franchise.rangesOfInterest as string | null,
        }
      : null,
  });
}

export function rangeTitlesForSlugs(slugs: readonly string[]) {
  const bySlug = new Map(t.live(t.therapeuticRanges).map((r) => [r.slug, r.title as string]));
  return done(slugs.map((slug) => bySlug.get(slug) ?? slug));
}
