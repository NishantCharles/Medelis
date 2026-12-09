import * as t from "@/demo/tables";
import { byDeleted, byId, done, includes, nextSort, paginate } from "@/demo/result";

export interface LogoListRow {
  id: string;
  name: string;
  logoUrl: string;
  linkUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface LogoListQuery {
  search?: string;
  status?: "published" | "draft" | "deleted";
  page?: number;
  perPage?: number;
}

export function listLogos(query: LogoListQuery) {
  const rows = t
    .bySort(byDeleted(t.clientLogos, query.status === "deleted"))
    .filter((r) => includes(query.search, r.name, r.linkUrl))
    .filter((r) => (query.status === "published" || query.status === "draft" ? r.isPublished === (query.status === "published") : true)) as LogoListRow[];
  return done(paginate(rows, query));
}

export const getLogoForEdit = (id: string) => done(byId(t.clientLogos, id));
export const publishedLogoCount = () => done(t.live(t.clientLogos).filter((r) => r.isPublished).length);
export const nextLogoSortOrder = () => done(nextSort(t.clientLogos));
