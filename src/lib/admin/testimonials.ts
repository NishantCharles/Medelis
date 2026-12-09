import * as t from "@/demo/tables";
import { byDeleted, byId, done, includes, nextSort, paginate } from "@/demo/result";

export interface TestimonialListRow {
  id: string;
  authorName: string;
  designation: string | null;
  company: string | null;
  photoUrl: string | null;
  quote: string;
  sortOrder: number;
  isApproved: boolean;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface TestimonialListQuery {
  search?: string;
  status?: "approved" | "pending" | "deleted";
  page?: number;
  perPage?: number;
}

export function listTestimonials(query: TestimonialListQuery) {
  const rows = t
    .bySort(byDeleted(t.testimonials, query.status === "deleted"))
    .filter((r) => includes(query.search, r.authorName, r.company, r.designation, r.quote))
    .filter((r) => (query.status === "approved" || query.status === "pending" ? r.isApproved === (query.status === "approved") : true)) as TestimonialListRow[];
  return done(paginate(rows, query));
}

export const getTestimonialForEdit = (id: string) => done(byId(t.testimonials, id));
export const approvedTestimonialCount = () => done(t.live(t.testimonials).filter((r) => r.isApproved).length);
export const nextTestimonialSortOrder = () => done(nextSort(t.testimonials));
