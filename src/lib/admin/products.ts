import * as t from "@/demo/tables";
import { byDeleted, byId, done, includes, paginate } from "@/demo/result";

export interface ProductListRow {
  id: string;
  slug: string;
  brandName: string;
  composition: string;
  dosageForm: string;
  packing: string;
  productCode: string | null;
  prescriptionType: "rx" | "otc" | null;
  isPublished: boolean;
  isFeatured: boolean;
  rangeTitle: string | null;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface ProductListQuery {
  search?: string;
  rangeId?: string;
  status?: "published" | "draft" | "deleted";
  page?: number;
  perPage?: number;
}

const primaryRangeTitle = (productId: string) => {
  const link = t.live(t.productRanges).find((r) => r.productId === productId && r.isPrimary);
  return link ? (byId(t.therapeuticRanges, link.rangeId)?.title ?? null) : null;
};

export function listProducts(query: ProductListQuery) {
  const inRange = query.rangeId
    ? new Set(t.live(t.productRanges).filter((r) => r.rangeId === query.rangeId).map((r) => r.productId))
    : null;
  const rows = byDeleted(t.products, query.status === "deleted")
    .filter((p) => includes(query.search, p.brandName, p.composition, p.productCode))
    .filter((p) => (query.status === "published" || query.status === "draft" ? p.isPublished === (query.status === "published") : true))
    .filter((p) => !inRange || inRange.has(p.id))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((p): ProductListRow => ({
      id: p.id, slug: p.slug, brandName: p.brandName, composition: p.composition, dosageForm: p.dosageForm,
      packing: p.packing, productCode: p.productCode, prescriptionType: p.prescriptionType, isPublished: p.isPublished,
      isFeatured: p.isFeatured, rangeTitle: primaryRangeTitle(p.id), updatedAt: p.updatedAt, isDeleted: p.isDeleted, deletedAt: p.deletedAt,
    }));
  return done(paginate(rows, query));
}

export function getProductForEdit(id: string) {
  const product = byId(t.products, id);
  if (!product) return done(null);
  const of = (rows: t.Row[]) => t.bySort(t.live(rows).filter((r) => r.productId === id));
  const ranges = of(t.productRanges);
  const images = of(t.productImages);
  const primary = images.find((i) => i.isPrimary) ?? images[0];
  return done({
    product,
    rangeIds: ranges.map((r) => r.rangeId as string),
    primaryRangeId: ((ranges.find((r) => r.isPrimary) ?? ranges[0])?.rangeId as string | undefined) ?? null,
    imageUrl: (primary?.url as string | undefined) ?? null,
    imageAlt: (primary?.altText as string | undefined) ?? null,
    indications: of(t.productIndications).map((r) => r.text as string),
    benefits: of(t.productBenefits).map((r) => r.text as string),
  });
}

export function listRangeOptions() {
  return done(
    t.bySort(t.live(t.therapeuticRanges)).map((r) => ({ id: r.id as string, title: r.title as string, slug: r.slug as string })),
  );
}
