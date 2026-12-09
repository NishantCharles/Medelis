import { cache } from "react";

import * as t from "@/demo/tables";
import { getAssetUrl } from "@/utils/assets";
import type { SeoEntityType, SeoOverride } from "@/lib/seo";
import { formatDisplayDate, formatMonthYear, formatReadTime } from "./format";
import { CONTACT_SETTING_KEYS, isEditablePageSlug, MIN_PRODUCTS_PER_RANGE } from "./rules";
import {
  Certification,
  ClientLogo,
  ContactDetails,
  FaqItem,
  HeroSlide,
  HomepageData,
  NewsItem,
  PageContent,
  ProcessStep,
  ProductFaq,
  ProductImage,
  ProductItem,
  RangeItem,
  StatItem,
  TeamMember,
  Testimonial,
  WhyUsItem,
} from "./types";

/**
 * The content layer. Everything above this reads plain typed objects and has
 * no idea where the data comes from (in this public demo, the in-memory tables in src/demo) — that is the point, and it is why
 * this swap needed no component changes.
 *
 * Every loader is wrapped in React's `cache()` so a page rendering several
 * sections hits the database once per request rather than once per section.
 * At build time that is once per page, which matters across 52 pages.
 *
 * The public shapes in `types.ts` are the contract. Where the database is
 * richer or differently shaped than the contract — display dates, asset
 * prefixes, the primary range for a product — the mapping happens here.
 */

/** How many products the homepage strip shows. */
const FEATURED_COUNT = 6;

export { deriveMolecules } from "./molecules";
export { countWord, formatFullAddress, formatLocality, toDialable } from "./format";
export { parseProse, proseToText, sectionKeyFor } from "./prose";
// Re-exported so a route can take the override's type from the same module
// it takes the loader from.
export type { SeoEntityType, SeoOverride } from "@/lib/seo";
export type { ProseBlock, ProseSpan, ProseToken } from "./prose";

/** Groups child rows by their parent id in one pass. */
function groupBy<T, K extends keyof T>(rows: T[], key: K): Map<T[K], T[]> {
  const grouped = new Map<T[K], T[]>();
  for (const row of rows) {
    const bucket = grouped.get(row[key]);
    if (bucket) bucket.push(row);
    else grouped.set(row[key], [row]);
  }
  return grouped;
}

// ---------------------------------------------------------------- products

/**
 * Every published product, fully assembled.
 *
 * Seven queries total, stitched in memory — not one query per product. At 29
 * SKUs the difference is invisible; at 400 it is the difference between a
 * fast build and a broken one.
 */
export const getProducts = cache(async (): Promise<ProductItem[]> => {
  const productRows = t.bySort(t.live(t.products).filter((r) => r.isPublished));

  if (productRows.length === 0) return [];

  const ids = productRows.map((p) => p.id);

  const inIds = (rows: t.Row[]) => t.bySort(t.live(rows).filter((r) => ids.includes(r.productId)));
  const liveRanges = new Map(t.live(t.therapeuticRanges).map((r) => [r.id, r]));
  const rangeRows = t.live(t.productRanges)
    .filter((r) => ids.includes(r.productId) && liveRanges.has(r.rangeId))
    .map((r) => {
      const range = liveRanges.get(r.rangeId)!;
      return { productId: r.productId, isPrimary: r.isPrimary, slug: range.slug, title: range.title, shortTitle: range.shortTitle };
    });
  const moleculeRows = inIds(t.productMolecules);
  const imageRows = inIds(t.productImages);
  const indicationRows = inIds(t.productIndications);
  const benefitRows = inIds(t.productBenefits);
  const faqRows = inIds(t.productFaqs);
  const rangesByProduct = groupBy(rangeRows, "productId");
  const moleculesByProduct = groupBy(moleculeRows, "productId");
  const imagesByProduct = groupBy(imageRows, "productId");
  const indicationsByProduct = groupBy(indicationRows, "productId");
  const benefitsByProduct = groupBy(benefitRows, "productId");
  const faqsByProduct = groupBy(faqRows, "productId");

  return productRows.map((row) => {
    // A product can sit in two ranges; the primary one drives the breadcrumb
    // and the canonical URL. Fall back to whichever is first if none is marked.
    const productRanges = rangesByProduct.get(row.id) ?? [];
    const primaryRange = productRanges.find((r) => r.isPrimary) ?? productRanges[0];

    const images = imagesByProduct.get(row.id) ?? [];
    const primaryImage = images.find((image) => image.isPrimary) ?? images[0];
    const gallery = images.filter((image) => image !== primaryImage);

    const indications = (indicationsByProduct.get(row.id) ?? []).map((r) => r.text);
    const benefits = (benefitsByProduct.get(row.id) ?? []).map((r) => r.text);
    const faqs: ProductFaq[] = (faqsByProduct.get(row.id) ?? []).map((r) => ({
      question: r.question,
      answer: r.answer,
    }));
    const extraImages: ProductImage[] = gallery.map((image) => ({
      url: getAssetUrl(image.url),
      altText: image.altText,
      sortOrder: image.sortOrder,
    }));

    return {
      // The contract wants a string. Cart dedupe and React keys only need it
      // to be unique and stable within a build.
      id: String(row.id),
      slug: row.slug,
      brandName: row.brandName,
      composition: row.composition,
      dosageForm: row.dosageForm,
      packing: row.packing,
      rangeSlug: primaryRange?.slug ?? "",
      // The badge wants the short form; the title is the fallback.
      rangeName: primaryRange?.shortTitle ?? primaryRange?.title ?? "",
      // The database stores bare paths; the basePath prefix is applied here,
      // exactly where `data.ts` used to apply it. A product with no image row
      // reports none rather than borrowing one: this used to fall back to
      // `/images/pack1.png`, a pack shot nine seeded products really use, so an
      // imageless product was indistinguishable from those nine. `PackShot`
      // renders the placeholder.
      imageUrl: primaryImage ? getAssetUrl(primaryImage.url) : undefined,
      imageAlt: primaryImage?.altText ?? undefined,
      description: row.shortDescription ?? undefined,
      indications: indications.length > 0 ? indications : undefined,
      storage: row.storage ?? undefined,
      productCode: row.productCode ?? undefined,
      molecules: (moleculesByProduct.get(row.id) ?? []).map((m) => m.moleculeName),
      strength: row.strength ?? undefined,
      prescriptionType: row.prescriptionType ?? undefined,
      images: extraImages.length > 0 ? extraImages : undefined,
      benefits: benefits.length > 0 ? benefits : undefined,
      introduction: row.introduction ?? undefined,
      uses: row.uses ?? undefined,
      howItWorks: row.howItWorks ?? undefined,
      dosage: row.dosage ?? undefined,
      sideEffects: row.sideEffects ?? undefined,
      precautions: row.precautions ?? undefined,
      faqs: faqs.length > 0 ? faqs : undefined,
      isFeatured: row.isFeatured,
      isNew: row.isNew,
      isPublished: row.isPublished,
    } satisfies ProductItem;
  });
});

/**
 * The homepage strip. Products flagged `isFeatured`; with fewer than six
 * flagged — the case today — it falls back to the first published product of
 * each range, so the strip spans all six segments rather than six from one.
 */
export const getFeaturedProducts = cache(async (): Promise<ProductItem[]> => {
  const products = await getProducts();
  const marked = products.filter((p) => p.isFeatured);

  if (marked.length >= FEATURED_COUNT) return marked.slice(0, FEATURED_COUNT);

  const ranges = await getRanges();
  const oneEach: ProductItem[] = [];
  for (const range of ranges) {
    const first = products.find(
      (p) => p.rangeSlug === range.slug && !marked.some((m) => m.id === p.id),
    );
    if (first) oneEach.push(first);
  }

  return [...marked, ...oneEach].slice(0, FEATURED_COUNT);
});

// ---------------------------------------------------------------- ranges

/**
 * Published ranges with a derived `productCount`, minus any range under three
 * published products — automatically, by count, not by hand. Because
 * `generateStaticParams`, the header nav and the footer all read this, a
 * hidden range stops being built and stops being linked.
 */
export const getRanges = cache(async (): Promise<RangeItem[]> => {
  const rangeRows = t.bySort(t.live(t.therapeuticRanges).filter((r) => r.isPublished));

  if (rangeRows.length === 0) return [];

  const rangeIds = rangeRows.map((r) => r.id);
  const categoryRows = t.bySort(t.live(t.rangeCategories).filter((c) => rangeIds.includes(c.rangeId)));
  const products = await getProducts();
  const categoriesByRange = groupBy(categoryRows, "rangeId");

  return rangeRows
    .filter(
      (row) =>
        products.filter((p) => p.rangeSlug === row.slug).length >= MIN_PRODUCTS_PER_RANGE,
    )
    .map((row) => {
      const count = products.filter((p) => p.rangeSlug === row.slug).length;
      return {
        slug: row.slug,
        title: row.title,
        description: row.description,
        longDescription: row.longDescription ?? undefined,
        productCount: `${count} ${count === 1 ? "Product" : "Products"}`,
        iconName: row.iconName ?? "",
        // Only an uploaded image reaches here; the six seeded ranges carry no
        // `image_url`, so the page's own stock map still supplies theirs.
        imageUrl: row.imageUrl ? getAssetUrl(row.imageUrl) : undefined,
        categories: (categoriesByRange.get(row.id) ?? []).map((category) => ({
          label: category.label,
          note: category.note ?? "",
          molecules: category.molecules ?? "",
          iconName: category.iconName ?? "",
        })),
      } satisfies RangeItem;
    });
});

// ---------------------------------------------------------------- editorial

export const getNews = cache(async (): Promise<NewsItem[]> => {
  const rows = t.live(t.insights)
    .filter((r) => r.isPublished)
    .map((r): t.Row => ({ ...r, categoryName: t.live(t.insightCategories).find((c) => c.id === r.categoryId)?.name ?? null }))
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));

  return rows
    .map((row) => ({
      slug: row.slug,
      category: row.categoryName ?? "Insight",
      title: row.title,
      // The contract carries display strings, so the formatting happens here
      // rather than leaking a Date into every card component.
      date: formatDisplayDate(row.publishedAt),
      readTime: formatReadTime(row.readTimeMinutes),
      imageUrl: getAssetUrl(row.imageUrl ?? "/images/hero_lifestyle.png"),
      // The alt text and summary the panel collects. Undefined rather than
      // the empty string, so every consumer's fallback to the title or the
      // first paragraph fires on a column that was left blank.
      imageAlt: row.imageAlt || undefined,
      excerpt: row.excerpt || undefined,
      // Paragraph breaks are stored, not structure. Split at read time.
      content: row.body ? row.body.split(/\n{2,}/).filter(Boolean) : undefined,
    })) satisfies NewsItem[];
});

export const getFaqs = cache(async (): Promise<FaqItem[]> => {
  const rows = t.bySort(t.live(t.faqs).filter((r) => r.isPublished));

  return rows.map((row) => ({
    id: String(row.id),
    question: row.question,
    answer: row.answer,
    groupName: row.groupName ?? undefined,
    sortOrder: row.sortOrder,
  }));
});

// ---------------------------------------------------------------- homepage bands

export const getSlides = cache(async (): Promise<HeroSlide[]> => {
  const rows = t.bySort(t.live(t.heroSlides).filter((r) => r.isPublished));

  return rows.map((row) => ({
    id: `slide-${row.id}`,
    eyebrow: row.eyebrow ?? "",
    h1Prefix: row.h1Prefix ?? "",
    h1Highlight: row.h1Highlight ?? "",
    h1Suffix: row.h1Suffix ?? "",
    lead: row.lead ?? "",
    primaryCta: { label: row.primaryCtaLabel ?? "", href: row.primaryCtaHref ?? "/" },
    secondaryCta: { label: row.secondaryCtaLabel ?? "", href: row.secondaryCtaHref ?? "/" },
    imageSrc: getAssetUrl(row.imageUrl ?? "/images/hero_family.png"),
    imageAlt: row.imageAlt ?? "",
  }));
});

/**
 * Stat rows whose figure is a count the site already knows, keyed by label.
 * Their stored `value` ("6+", "25+") was typed once at seed time and went stale
 * the first time the panel added a product, so it is ignored and the live count
 * shown instead — the ranges a visitor can open and the products in the
 * catalogue, the same numbers the footer and `/products` show. No "+": the
 * figure is exact. A derived stat at zero is dropped rather than claiming
 * "0 Launch SKUs". Every other row ("100%", "28+") is a claim, not a count,
 * and renders as stored.
 */
const DERIVED_STATS: Record<string, "ranges" | "products"> = {
  "therapeutic segments": "ranges",
  "launch skus": "products",
};

export const getStats = cache(async (): Promise<StatItem[]> => {
  const [rows, ranges, products] = await Promise.all([
    t.bySort(t.live(t.stats)),
    getRanges(),
    getProducts(),
  ]);

  const counts = { ranges: ranges.length, products: products.length };

  return rows.flatMap((row) => {
    const derived = DERIVED_STATS[row.label.trim().toLowerCase()];
    if (derived && counts[derived] === 0) return [];
    return [
      {
        iconName: row.iconName ?? "",
        value: derived ? String(counts[derived]) : row.value,
        label: row.label,
        subtext: row.subtext ?? undefined,
      },
    ];
  });
});

export const getWhyUs = cache(async (): Promise<WhyUsItem[]> => {
  const rows = t.bySort(t.live(t.whyUsItems));

  return rows.map((row) => ({
    iconName: row.iconName ?? "",
    title: row.title,
    description: row.description,
  }));
});

/** The enquiry-to-dispatch steps, now editable rather than hardcoded. */
export const getProcessSteps = cache(async (): Promise<ProcessStep[]> => {
  const rows = [...t.live(t.processSteps)].sort((a, b) => a.stepNumber - b.stepNumber);

  return rows.map((row) => ({
    stepNumber: row.stepNumber,
    title: row.title,
    description: row.description,
    iconName: row.iconName ?? undefined,
  }));
});

// ---------------------------------------------------------------- trust content

/** Approved testimonials only. An unapproved quote must never render. */
export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const rows = t.bySort(t.live(t.testimonials).filter((r) => r.isApproved));

  return rows.map((row) => ({
    id: String(row.id),
    authorName: row.authorName,
    designation: row.designation ?? undefined,
    company: row.company ?? undefined,
    photoUrl: row.photoUrl ? getAssetUrl(row.photoUrl) : undefined,
    quote: row.quote,
    isApproved: row.isApproved,
    sortOrder: row.sortOrder,
  }));
});

export const getClientLogos = cache(async (): Promise<ClientLogo[]> => {
  const rows = t.bySort(t.live(t.clientLogos).filter((r) => r.isPublished));

  return rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    logoUrl: getAssetUrl(row.logoUrl),
    linkUrl: row.linkUrl ?? undefined,
    sortOrder: row.sortOrder,
  }));
});

export const getTeam = cache(async (): Promise<TeamMember[]> => {
  const rows = t.bySort(t.live(t.teamMembers).filter((r) => r.isPublished));

  return rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    designation: row.designation ?? undefined,
    bio: row.bio ?? undefined,
    photoUrl: row.photoUrl ? getAssetUrl(row.photoUrl) : undefined,
    sortOrder: row.sortOrder,
  }));
});

export const getCertifications = cache(async (): Promise<Certification[]> => {
  const rows = t.bySort(t.live(t.certifications).filter((r) => r.isPublished));

  return rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    logoUrl: row.logoUrl ? getAssetUrl(row.logoUrl) : undefined,
    issuedBy: row.issuedBy ?? undefined,
    sortOrder: row.sortOrder,
  }));
});

// ---------------------------------------------------------------- globals

const CONTACT_DEFAULTS: ContactDetails = {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

/**
 * Contact details, assembled from the `site_settings` key/value rows.
 *
 * Key/value rather than a single-row table means adding a setting is a row
 * instead of a migration — the trade is this assembly step, and a missing key
 * falling back to an empty string rather than crashing a page.
 */
export const getContact = cache(async (): Promise<ContactDetails> => {
  const rows = t.live(t.siteSettings).filter((r) => (Object.values(CONTACT_SETTING_KEYS) as string[]).includes(r.settingKey));

  const values = new Map(rows.map((row) => [row.settingKey, row.settingValue ?? ""]));
  const read = (field: keyof typeof CONTACT_SETTING_KEYS) =>
    values.get(CONTACT_SETTING_KEYS[field]);
  const emailSales = read("emailSales");

  return {
    ...CONTACT_DEFAULTS,
    phone: read("phone") ?? CONTACT_DEFAULTS.phone,
    whatsapp: read("whatsapp") ?? CONTACT_DEFAULTS.whatsapp,
    email: read("email") ?? CONTACT_DEFAULTS.email,
    // Stored empty and absent altogether have to read the same: the footer
    // falls back to the general address on `undefined`, and an empty string
    // would give it a `mailto:` with nothing after it.
    emailSales: emailSales ? emailSales : undefined,
    address: read("address") ?? CONTACT_DEFAULTS.address,
    city: read("city") ?? CONTACT_DEFAULTS.city,
    state: read("state") ?? CONTACT_DEFAULTS.state,
    postalCode: read("postalCode") ?? CONTACT_DEFAULTS.postalCode,
    country: read("country") ?? CONTACT_DEFAULTS.country,
  };
});


// ---------------------------------------------------------------- static pages

/**
 * One editable static page, with its sections in order.
 *
 * `null` when the row is absent, soft-deleted or unpublished, and the route
 * then calls `notFound()`. That matters more here than anywhere else in this
 * file, because all five of these pages are linked from the footer of **every**
 * page on the site: a missing row is five dead links, not one hidden card. The
 * seed writes them for that reason, and the panel offers no delete and no
 * publish switch — so the only way to reach the `null` is a hand-written
 * `UPDATE`, which the panel's own list draws a warning against.
 *
 * `updatedAt` is the row's, not a build-time date: "Last updated" on a legal
 * page is a claim about the text, and a fabricated one is worse than none.
 */
export const getPage = cache(async (slug: string): Promise<PageContent | null> => {
  if (!isEditablePageSlug(slug)) return null;

  const [page] = t.live(t.pages).filter((r) => r.slug === slug && r.isPublished);

  if (!page) return null;

  const sectionRows = t.bySort(t.live(t.pageSections).filter((r) => r.pageId === page.id));

  return {
    slug: page.slug,
    title: page.title,
    intro: page.body ?? undefined,
    updatedLabel: formatMonthYear(page.updatedAt),
    sections: sectionRows.map((row) => ({
      key: row.sectionKey,
      heading: row.heading ?? "",
      body: row.body ?? "",
    })),
  };
});
// ---------------------------------------------------------------- composite

/** Everything the homepage needs, in one call. */
export const getHomepageData = cache(async (): Promise<HomepageData> => {
  const [
    slides,
    stats,
    ranges,
    featuredProducts,
    whyUs,
    news,
    contact,
    testimonials,
    clientLogos,
    faqs,
    team,
    certifications,
  ] = await Promise.all([
    getSlides(),
    getStats(),
    getRanges(),
    getFeaturedProducts(),
    getWhyUs(),
    getNews(),
    getContact(),
    getTestimonials(),
    getClientLogos(),
    getFaqs(),
    getTeam(),
    getCertifications(),
  ]);

  return {
    slides,
    stats,
    ranges,
    featuredProducts,
    whyUs,
    news,
    contact,
    testimonials,
    clientLogos,
    faqs,
    team,
    certifications,
  };
});

// ------------------------------------------------------------------- seo

/**
 * One record's SEO overrides, or `null` when it has none.
 *
 * Keyed by **slug**, not by id, and that is the reason this is a loader of its
 * own rather than a field added to the four it belongs to. A route already
 * knows its slug; threading an internal id out through `RangeItem`,
 * `NewsItem` and `PageContent` would put a database key into the public
 * contract — and into the RSC payload of every card that renders one — to
 * save a query that only `generateMetadata` ever runs.
 *
 * `notDeleted()` on both sides: a cleared override is soft-deleted, so it must
 * read as absent here, and an override belonging to a record that has itself
 * been deleted must never resolve.
 */
export const getSeoOverride = cache(
  async (entityType: SeoEntityType, slug: string): Promise<SeoOverride | null> => {
    const table = { product: t.products, range: t.therapeuticRanges, insight: t.insights, page: t.pages }[entityType];
    const entity = t.live(table).find((r) => r.slug === slug);
    const rows = entity
      ? t.live(t.seoMeta).filter((r) => r.entityType === entityType && r.entityId === entity.id)
      : [];
    const row = rows[0];
    if (!row) return null;

    // Empty columns are dropped rather than passed on as "". `pageMetadata()`
    // falls back on a missing key, so a blank stored value and no row at all
    // have to mean the same thing — which is what makes clearing one field of
    // an override give that one field its derived value back.
    return {
      metaTitle: row.metaTitle || undefined,
      metaDescription: row.metaDescription || undefined,
      // An uploaded path is stored bare, exactly as every other image column
      // is, so the basePath prefix is applied here.
      ogImageUrl: row.ogImageUrl ? getAssetUrl(row.ogImageUrl) : undefined,
      canonicalUrl: row.canonicalUrl || undefined,
      robotsDirective: row.robotsDirective || undefined,
    };
  },
);
