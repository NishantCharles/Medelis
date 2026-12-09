import * as t from "@/demo/tables";
import { done } from "@/demo/result";
import { EDITABLE_PAGES, MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import {
  insightSeoDefaults,
  productSeoDefaults,
  rangeSeoDefaults,
  renderedTitle,
  type SeoDefaults,
  type SeoEntityType,
} from "@/lib/seo";
import {
  countSetFields,
  SEO_DESCRIPTION_IDEAL_MAX,
  SEO_DESCRIPTION_IDEAL_MIN,
  SEO_TITLE_IDEAL_MAX,
} from "./seo-schema";

export interface SeoFlags {
  titleLong: boolean;
  descriptionShort: boolean;
  descriptionLong: boolean;
}
export interface SeoOverrideValues {
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  robotsDirective: string;
}
export interface SeoListRow {
  entityType: SeoEntityType;
  entityId: string | null;
  label: string;
  slug: string;
  path: string;
  isLive: boolean;
  notLiveNote: string | null;
  derived: SeoDefaults;
  override: SeoOverrideValues | null;
  overrideFields: number;
  effectiveTitle: string;
  effectiveDescription: string;
  flags: SeoFlags;
  updatedAt: Date | null;
}
export interface SeoListQuery {
  search?: string;
  entityType?: SeoEntityType;
  state?: "custom" | "derived" | "attention";
  page?: number;
  perPage?: number;
}

export function needsAttention(flags: SeoFlags): boolean {
  return flags.titleLong || flags.descriptionShort || flags.descriptionLong;
}

function flagsFor(title: string, description: string): SeoFlags {
  return {
    titleLong: title.length > SEO_TITLE_IDEAL_MAX,
    descriptionShort: description.trim().length < SEO_DESCRIPTION_IDEAL_MIN,
    descriptionLong: description.trim().length > SEO_DESCRIPTION_IDEAL_MAX,
  };
}
export function listSeoRecords(query: SeoListQuery) {
  const perPage = Math.min(Math.max(query.perPage ?? 20, 5), 100);
  const page = Math.max(query.page ?? 1, 1);
  const overrides = new Map(
    t.live(t.seoMeta).map((row) => [
      `${row.entityType}:${row.entityId}`,
      {
        values: {
          metaTitle: row.metaTitle ?? "",
          metaDescription: row.metaDescription ?? "",
          ogImageUrl: row.ogImageUrl ?? "",
          canonicalUrl: row.canonicalUrl ?? "",
          robotsDirective: row.robotsDirective ?? "",
        } as SeoOverrideValues,
        updatedAt: row.updatedAt as Date,
      },
    ]),
  );
  const rangeCounts = new Map(
    t.live(t.therapeuticRanges).map((range) => [
      range.slug as string,
      t.live(t.productRanges).filter(
        (link) => link.rangeId === range.id && t.live(t.products).some((p) => p.id === link.productId && p.isPublished),
      ).length,
    ]),
  );
  const productRows = t.bySort(t.live(t.products));
  const rangeRows = t.bySort(t.live(t.therapeuticRanges));
  const insightRows = [...t.live(t.insights)].sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
  const pageRows = t.pages.filter((p) => EDITABLE_PAGES.some((entry) => entry.slug === p.slug));
  const build = (
    entityType: SeoEntityType,
    entityId: string | null,
    label: string,
    slug: string,
    path: string,
    isLive: boolean,
    notLiveNote: string | null,
    derived: SeoDefaults,
  ): SeoListRow => {
    const stored = entityId ? overrides.get(`${entityType}:${entityId}`) : undefined;
    const override = stored?.values ?? null;
    const effectiveTitle = renderedTitle(derived.title, override?.metaTitle);
    const effectiveDescription = override?.metaDescription?.trim() || derived.description;
    return {
      entityType,
      entityId,
      label,
      slug,
      path,
      isLive,
      notLiveNote,
      derived,
      override,
      overrideFields: override ? countSetFields(override) : 0,
      effectiveTitle,
      effectiveDescription,
      flags: flagsFor(effectiveTitle, effectiveDescription),
      updatedAt: stored?.updatedAt ?? null,
    };
  };
  const rangeTitleById = new Map(rangeRows.map((row) => [row.id, row.title]));
  const primaryRangeRows = t.live(t.productRanges);
  const rangeNameByProduct = new Map<string, string>();
  for (const row of primaryRangeRows) {
    const name = rangeTitleById.get(row.rangeId);
    if (!name) continue;
    if (row.isPrimary || !rangeNameByProduct.has(row.productId)) {
      rangeNameByProduct.set(row.productId, name);
    }
  }
  const rows: SeoListRow[] = [
    ...productRows.map((row) =>
      build(
        "product",
        row.id,
        row.brandName,
        row.slug,
        `/products/${row.slug}/`,
        row.isPublished,
        row.isPublished ? null : "This product is a draft, so its page is not on the site.",
        productSeoDefaults({
          brandName: row.brandName,
          composition: row.composition,
          dosageForm: row.dosageForm,
          packing: row.packing,
          rangeName: rangeNameByProduct.get(row.id) ?? "",
          description: row.shortDescription ?? undefined,
        }),
      ),
    ),
    ...rangeRows.map((row) => {
      const count = rangeCounts.get(row.slug) ?? 0;
      const hidden = count < MIN_PRODUCTS_PER_RANGE;
      return build(
        "range",
        row.id,
        row.title,
        row.slug,
        `/${row.slug}/`,
        row.isPublished && !hidden,
        !row.isPublished
          ? "This range is a draft, so its page is not on the site."
          : hidden
            ? `A range hides itself below ${MIN_PRODUCTS_PER_RANGE} published ${
                MIN_PRODUCTS_PER_RANGE === 1 ? "product" : "products"
              }, and this one has ${count}.`
            : null,
        rangeSeoDefaults({
          title: row.title,
          description: row.description,
          longDescription: row.longDescription ?? undefined,
        }),
      );
    }),
    ...insightRows.map((row) =>
      build(
        "insight",
        row.id,
        row.title,
        row.slug,
        `/insights/${row.slug}/`,
        row.isPublished,
        row.isPublished ? null : "This article is a draft, so its page is not on the site.",
        insightSeoDefaults({
          title: row.title,
          excerpt: row.excerpt ?? undefined,
          firstParagraph: row.body ? row.body.split(/\n{2,}/).filter(Boolean)[0] : undefined,
        }),
      ),
    ),
    ...EDITABLE_PAGES.map((entry) => {
      const row = pageRows.find((candidate) => candidate.slug === entry.slug);
      const hidden = row ? row.isDeleted || !row.isPublished : false;
      return build(
        "page",
        row?.id ?? null,
        row?.title ?? entry.label,
        entry.slug,
        `/${entry.slug}/`,
        Boolean(row) && !hidden,
        !row
          ? "There is no record for this page in this database, so its route 404s. That is a seed that has not been run here."
          : hidden
            ? "This page is not being served. Saving it in Pages puts it back."
            : null,
        {
          title: row?.title ?? entry.label,
          description: entry.metaDescription,
        },
      );
    }),
  ];
  const filtered = rows.filter((row) => {
    if (query.entityType && row.entityType !== query.entityType) return false;
    if (query.state === "custom" && row.overrideFields === 0) return false;
    if (query.state === "derived" && row.overrideFields > 0) return false;
    if (query.state === "attention" && !needsAttention(row.flags)) return false;
    if (query.search) {
      const term = query.search.toLowerCase();
      const haystack = `${row.label} ${row.slug} ${row.effectiveTitle} ${row.effectiveDescription}`;
      if (!haystack.toLowerCase().includes(term)) return false;
    }
    return true;
  });
  const total = filtered.length;
  const pageCount = Math.max(Math.ceil(total / perPage), 1);
  const current = Math.min(page, pageCount);
  return done({
    rows: filtered.slice((current - 1) * perPage, current * perPage),
    total,
    page: current,
    perPage,
    pageCount,
    customised: rows.filter((row) => row.overrideFields > 0).length,
    attention: rows.filter((row) => needsAttention(row.flags)).length,
    allRecords: rows.length,
  });
}
export interface SeoRecordForEdit extends SeoListRow {
  entityId: string;
  overrideId: string | null;
}

export function getSeoRecordForEdit(entityType: SeoEntityType, entityId: string) {
  let row: SeoListRow | undefined;
  for (let page = 1, count = 1; !row && page <= count; page += 1) {
    const result = listSeoRecords({ entityType, perPage: 100, page }).value;
    count = result.pageCount;
    row = result.rows.find((r) => r.entityId === entityId);
  }
  if (!row || !row.entityId) return done(null);
  const existing = t.live(t.seoMeta).find((m) => m.entityType === entityType && m.entityId === entityId);
  return done<SeoRecordForEdit>({ ...row, entityId: row.entityId, overrideId: (existing?.id as string | undefined) ?? null });
}

export type SeoSaveOutcome = "created" | "updated" | "cleared" | "unchanged";
