import * as t from "@/demo/tables";
import { MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import { byDeleted, byId, done, includes, paginate } from "@/demo/result";

export { MIN_PRODUCTS_PER_RANGE };

export interface RangeListRow {
  id: string;
  slug: string;
  title: string;
  shortTitle: string | null;
  description: string;
  iconName: string | null;
  sortOrder: number;
  isPublished: boolean;
  productCount: number;
  categoryCount: number;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface RangeListQuery {
  search?: string;
  status?: "published" | "draft" | "hidden" | "deleted";
  page?: number;
  perPage?: number;
}

const publishedProducts = (rangeId: string) =>
  t.live(t.productRanges).filter((link) => link.rangeId === rangeId && byId(t.products, link.productId)?.isPublished).length;

export function listRanges(query: RangeListQuery) {
  const rows = t
    .bySort(byDeleted(t.therapeuticRanges, query.status === "deleted"))
    .filter((r) => includes(query.search, r.title, r.shortTitle, r.slug, r.description))
    .filter((r) => (query.status === "published" || query.status === "draft" ? r.isPublished === (query.status === "published") : true))
    .map((r): RangeListRow => ({
      id: r.id, slug: r.slug, title: r.title, shortTitle: r.shortTitle, description: r.description, iconName: r.iconName,
      sortOrder: r.sortOrder, isPublished: r.isPublished, productCount: publishedProducts(r.id),
      categoryCount: t.live(t.rangeCategories).filter((c) => c.rangeId === r.id).length,
      updatedAt: r.updatedAt, isDeleted: r.isDeleted, deletedAt: r.deletedAt,
    }))
    .filter((r) => (query.status === "hidden" ? r.isPublished && r.productCount < MIN_PRODUCTS_PER_RANGE : true));
  return done(paginate(rows, query));
}

export function getRangeForEdit(id: string) {
  const range = byId(t.therapeuticRanges, id);
  if (!range) return done(null);
  const categories = t
    .bySort(t.live(t.rangeCategories).filter((c) => c.rangeId === id))
    .map((c) => ({ label: c.label as string, note: c.note as string, molecules: c.molecules as string, iconName: c.iconName as string }));
  return done({ range, categories, publishedProducts: publishedProducts(id) });
}
