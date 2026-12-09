import type { Metadata } from "next";

/**
 * Site-wide SEO constants and helpers.
 *
 * SITE_URL must be the live origin — it resolves every canonical, Open Graph
 * and sitemap URL. It is deliberately separate from NEXT_PUBLIC_BASE_PATH,
 * which only prefixes asset paths when the app is served from a sub-path.
 *
 * This module is layer-neutral on purpose: it imports nothing but a Next type,
 * so the public routes, the panel's data layer and a client component in the
 * panel's SEO form can all read one definition. That matters most for the two
 * halves the SEO module added — `*SeoDefaults()`, which derives the tags a
 * record gets with no override, and `renderedTitle()`, which says what the
 * `<title>` will finally read. The panel previews a record by calling those,
 * never by re-implementing them, for the same reason the contact form calls
 * `formatFullAddress()` and the pages form calls `parseProse()`.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.medelishealthcare.com"
).replace(/\/$/, "");

export const SITE_NAME = "Medelis Healthcare";

/** Only the production site may be indexed. Previews must never compete with it. */
export const IS_PRODUCTION_SITE = process.env.NEXT_PUBLIC_SITE_ENV === "production";

export function absoluteUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean.endsWith("/") ? clean : `${clean}/`}`;
}

// ---------------------------------------------------- per-record overrides

/**
 * The four kinds of record that can carry an override.
 *
 * Fixed by the `entity_type` enum on `seo_meta`, and that is the honest
 * constraint rather than a limitation to work around: each of these four is a
 * row with a slug and a page of its own. The site's fixed routes — `/`,
 * `/about`, `/products`, `/faq`, `/franchise`, `/why-us`, `/contact`,
 * `/insights` — have no record behind them, so their tags stay in the code
 * and widening this is a migration, not a form field.
 */
export const SEO_ENTITY_TYPES = ["product", "range", "insight", "page"] as const;

export type SeoEntityType = (typeof SEO_ENTITY_TYPES)[number];

export function isSeoEntityType(value: unknown): value is SeoEntityType {
  return typeof value === "string" && (SEO_ENTITY_TYPES as readonly string[]).includes(value);
}

/**
 * One record's overrides, as `seo_meta` stores them.
 *
 * Every field is independently optional and an absent one falls back to the
 * derived value rather than to nothing — an operator rewriting a title should
 * not also have to restate a description that was already right. That is also
 * what makes the whole feature safe to ship: a record with no row, or a row
 * with every field blank, produces byte-for-byte the metadata it produced
 * before this module existed.
 */
export interface SeoOverride {
  metaTitle?: string;
  metaDescription?: string;
  ogImageUrl?: string;
  canonicalUrl?: string;
  robotsDirective?: string;
}

/**
 * The robots directives an operator may choose, as the stored strings.
 *
 * A closed list rather than free text. The value ends up in a `robots` meta
 * tag, where a typo is completely silent: "noindex" written as "no-index" is
 * a page that stays indexed while the panel reports that it does not.
 */
export const ROBOTS_DIRECTIVES = [
  "index, follow",
  "noindex, follow",
  "index, nofollow",
  "noindex, nofollow",
] as const;

export type RobotsDirective = (typeof ROBOTS_DIRECTIVES)[number];

export function isRobotsDirective(value: string): value is RobotsDirective {
  return (ROBOTS_DIRECTIVES as readonly string[]).includes(value);
}

/**
 * Turns a stored directive into Next's `robots` object.
 *
 * `undefined` off production, whatever the record says. The root layout marks
 * every page `noindex` unless `NEXT_PUBLIC_SITE_ENV` is `production`, and a
 * per-record override may make a page *less* visible than that but never
 * more — a staging copy that indexes itself competes with the live site,
 * which is the single failure the site-wide rule exists to prevent. The
 * panel's form says so on the field rather than letting an operator set
 * something that quietly does nothing on the site they are looking at.
 */
function robotsFor(directive: string | undefined): Metadata["robots"] {
  if (!directive || !IS_PRODUCTION_SITE || !isRobotsDirective(directive)) return undefined;

  return {
    index: !directive.startsWith("noindex"),
    follow: !directive.endsWith("nofollow"),
  };
}

/**
 * What the browser tab and the search result will actually read.
 *
 * The root layout appends the brand through a title template, so a *derived*
 * title carries that suffix and an operator's override does not: a title
 * written by hand is the exact string that was wanted, and silently adding
 * " | Medelis Healthcare" to it is what pushes a carefully counted 58
 * characters past the point a result list truncates. The panel's preview and
 * its character count both run this, so the number under the field counts the
 * real string.
 */
export function renderedTitle(
  derived: string,
  override?: string | null,
  derivedIsAbsolute = false,
): string {
  const chosen = override?.trim();
  if (chosen) return chosen;
  return derivedIsAbsolute ? derived : `${derived} | ${SITE_NAME}`;
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  /** Absolute or root-relative image path for Open Graph. */
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  /**
   * Set on the homepage only. The root layout appends the brand via a title
   * template, so a page that already carries the full brand title must opt out
   * or it gets the suffix twice.
   */
  absoluteTitle?: boolean;
  /**
   * This record's overrides from `seo_meta`, when it has any.
   *
   * Absent, null, or present with every field blank changes nothing: each
   * value below falls back to the derived one it had before.
   */
  seo?: SeoOverride | null;
}

/**
 * Builds a page's Metadata. The root layout owns `metadataBase` and the title
 * template, so `title` here is the page's own name without the brand suffix.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  publishedTime,
  absoluteTitle = false,
  seo,
}: PageMetaInput): Metadata {
  const overrideTitle = seo?.metaTitle?.trim() || undefined;
  const overrideDescription = seo?.metaDescription?.trim() || undefined;
  const overrideCanonical = seo?.canonicalUrl?.trim() || undefined;
  const overrideImage = seo?.ogImageUrl?.trim() || undefined;

  const url = overrideCanonical ?? absoluteUrl(path);
  const finalDescription = overrideDescription ?? description;
  const chosenImage = overrideImage ?? image;
  const ogImage = chosenImage
    ? chosenImage.startsWith("http")
      ? chosenImage
      : `${SITE_URL}${chosenImage}`
    : undefined;

  // An override is used exactly as typed; only a derived title takes the brand
  // suffix, and only where the page has not already opted out of it.
  const socialTitle = overrideTitle ?? (absoluteTitle ? title : `${title} | ${SITE_NAME}`);
  const robots = robotsFor(seo?.robotsDirective);

  return {
    title: overrideTitle
      ? { absolute: overrideTitle }
      : absoluteTitle
        ? { absolute: title }
        : title,
    description: finalDescription,
    alternates: { canonical: url },
    // Spread rather than set: with no directive the key must be absent, or it
    // would override the root layout's site-wide rule with `undefined`.
    ...(robots ? { robots } : {}),
    openGraph: {
      title: socialTitle,
      description: finalDescription,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      ...(publishedTime ? { publishedTime } : {}),
      ...(ogImage ? { images: [{ url: ogImage, alt: overrideTitle ?? title }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: socialTitle,
      description: finalDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

/** Clamps a long body string down to a usable meta description. */
export function toDescription(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(" ", max - 1))}…`;
}

// ---------------------------------------------------- the derived defaults

/**
 * The tags a record gets when nobody has overridden it.
 *
 * These were the inline bodies of three `generateMetadata()` exports until the
 * SEO module needed to *show* an operator what a record currently says. A
 * panel that re-derived those strings would agree on the day it was written
 * and drift the first time one of the routes was edited — and a preview that
 * is only usually right is worse than no preview, which is the lesson behind
 * both the contact form's address lines and the pages form's prose preview.
 *
 * Each takes the narrowest shape it needs rather than the public contract
 * type: the panel reads raw columns, unpublished rows included, while the
 * routes pass their loaded `ProductItem` / `RangeItem` / `NewsItem` straight
 * in. The five static pages have no derivation to share — their description is
 * a constant in the route file, because a 155-character pitch is not the first
 * sentence of a legal document and `pages` has no column for one.
 */
export interface SeoDefaults {
  title: string;
  description: string;
}

export interface ProductSeoSource {
  brandName: string;
  composition: string;
  dosageForm: string;
  packing: string;
  rangeName: string;
  description?: string;
}

/**
 * Composition sits in the title deliberately: this audience searches by
 * molecule, not brand name.
 */
export function productSeoDefaults(product: ProductSeoSource): SeoDefaults {
  return {
    title: `${product.brandName} — ${product.composition}`,
    description: toDescription(
      product.description ||
        `${product.brandName} (${product.composition}), ${product.dosageForm}, ${product.packing}. Part of the Medelis Healthcare ${product.rangeName} range.`,
    ),
  };
}

export interface RangeSeoSource {
  title: string;
  description: string;
  longDescription?: string;
}

export function rangeSeoDefaults(range: RangeSeoSource): SeoDefaults {
  return {
    title: `${range.title} — Products & Compositions`,
    description: toDescription(range.longDescription || range.description),
  };
}

export interface InsightSeoSource {
  title: string;
  excerpt?: string;
  /** The article's opening paragraph, used when there is no summary. */
  firstParagraph?: string;
}

export function insightSeoDefaults(insight: InsightSeoSource): SeoDefaults {
  return {
    title: insight.title,
    // The summary an operator wrote wins over the opening paragraph: it is the
    // field written to be read out of context.
    description: toDescription(insight.excerpt || insight.firstParagraph || insight.title),
  };
}
