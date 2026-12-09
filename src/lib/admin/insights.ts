import * as t from "@/demo/tables";
import { byDeleted, byId, done, includes, paginate } from "@/demo/result";

export interface InsightListRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  categoryName: string | null;
  readTimeMinutes: number | null;
  publishedAt: Date | null;
  isPublished: boolean;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface InsightListQuery {
  search?: string;
  status?: "published" | "draft" | "deleted";
  category?: string;
  page?: number;
  perPage?: number;
}

/** The filter value for articles with no category. */
export const UNCATEGORISED = "none";

const categoryName = (id: string | null) => (id ? (byId(t.insightCategories, id)?.name ?? null) : null);

export function listInsights(query: InsightListQuery) {
  const rows = byDeleted(t.insights, query.status === "deleted")
    .filter((r) => includes(query.search, r.title, r.slug, r.excerpt, r.body))
    .filter((r) => (query.status === "published" || query.status === "draft" ? r.isPublished === (query.status === "published") : true))
    .filter((r) => (query.category === UNCATEGORISED ? !categoryName(r.categoryId) : query.category ? r.categoryId === query.category : true))
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .map((r): InsightListRow => ({
      id: r.id, slug: r.slug, title: r.title, excerpt: r.excerpt, categoryName: categoryName(r.categoryId),
      readTimeMinutes: r.readTimeMinutes, publishedAt: r.publishedAt, isPublished: r.isPublished,
      updatedAt: r.updatedAt, isDeleted: r.isDeleted, deletedAt: r.deletedAt,
    }));
  return done(paginate(rows, query));
}

export const getInsightForEdit = (id: string) => done(byId(t.insights, id));
export const listCategoryOptions = () =>
  done(t.bySort(t.live(t.insightCategories)).map((c) => ({ id: c.id as string, name: c.name as string, slug: c.slug as string })));
