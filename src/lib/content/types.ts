export interface HeroSlide {
  id: string;
  eyebrow: string;
  h1Prefix: string;
  h1Highlight: string;
  h1Suffix: string;
  lead: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  imageSrc: string;
  imageAlt: string;
}

export interface StatItem {
  iconName: string;
  value: string;
  label: string;
  subtext?: string;
}

export interface RangeCategory {
  label: string;
  note: string;
  molecules: string;
  iconName: string;
}

export interface RangeItem {
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  /** Derived by `getRanges()` from the published product list — never authored in `data.ts`. */
  productCount?: string;
  iconName: string;
  /**
   * The photograph at the top of the range page, once someone has uploaded one
   * in the panel. Unset falls back to the stock image shipped for the six
   * launch ranges, and then to the generic hero — so a range created in the
   * panel is never imageless.
   */
  imageUrl?: string;
  categories?: RangeCategory[];
}

export interface ProductImage {
  url: string;
  altText: string;
  sortOrder?: number;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

/**
 * Rx drives a stricter disclaimer on the product page. When it is absent — which
 * it is for every launch SKU, because prescription status is a regulatory
 * classification the client must supply — the page falls back to the
 * conservative prescription wording. Never guess this per molecule.
 */
export type PrescriptionType = "rx" | "otc";

export interface ProductItem {
  id: string;
  slug: string;
  brandName: string;
  composition: string;
  dosageForm: string;
  packing: string;
  rangeSlug: string;
  rangeName: string;
  /**
   * Primary pack shot, when the record has one. `images` carries the gallery
   * once there is more than one.
   *
   * Optional, and never substituted. This was a required string and the loader
   * met it by handing an imageless product `/images/pack1.png` — a real seeded
   * pack shot — so a product with no picture wore another medicine's packaging
   * everywhere it appeared. Consumers render `<PackShot />`, which shows a
   * placeholder saying so.
   */
  imageUrl?: string;
  /**
   * Alt text for the primary pack shot, as the panel recorded it.
   *
   * Optional because the seeded records have none, and every consumer falls
   * back to the brand name. It is here so the alt an operator writes is
   * actually used — it was being stored and then ignored.
   */
  imageAlt?: string;
  /** Short description — feeds cards and the meta-description fallback. */
  description?: string;
  indications?: string[];
  storage?: string;
  isTestCard?: boolean;

  // ---- Added in Phase 2 of the content model -------------------------------
  // Every field below is optional and every matching page section is
  // conditional. The client will fill a handful of products completely and the
  // rest minimally, so a product carrying nothing but a composition has to
  // render as a finished page, not a page with holes in it.

  /** Quoted in enquiries and the CSV import key. Client-supplied. */
  productCode?: string;
  /**
   * Individual molecules, derived from `composition` by the loader rather than
   * authored. Drives molecule search, which is the reason this audience visits.
   */
  molecules?: string[];
  strength?: string;
  prescriptionType?: PrescriptionType;
  images?: ProductImage[];
  benefits?: string[];
  introduction?: string;
  uses?: string;
  howItWorks?: string;
  dosage?: string;
  sideEffects?: string;
  precautions?: string;
  faqs?: ProductFaq[];
  /** Selected for the homepage strip. Six are shown; below six the section hides. */
  isFeatured?: boolean;
  isNew?: boolean;
  /** Absent means published. Set false to withhold without deleting. */
  isPublished?: boolean;
}

/** The enquiry-to-dispatch steps shown on the homepage and /franchise. */
export interface ProcessStep {
  /** Rendered, not just used for ordering — hence explicit rather than an index. */
  stepNumber: number;
  title: string;
  description: string;
  iconName?: string;
}

export interface WhyUsItem {
  iconName: string;
  title: string;
  description: string;
}

export interface NewsItem {
  slug: string;
  category: string;
  title: string;
  date: string;
  /** "5 MIN READ", or empty when the article carries no reading time. */
  readTime: string;
  imageUrl: string;
  /** The alt text an operator wrote. Consumers fall back to the title. */
  imageAlt?: string;
  /** Card summary and meta description. The first paragraph stands in. */
  excerpt?: string;
  content?: string[];
}

/**
 * The single source of truth for every contact detail on the site.
 *
 * Header, Footer, EnquirySection and the Organization schema all read this —
 * nothing hardcodes a phone number or an address any more. The values are
 * client-supplied and still awaiting written confirmation.
 */
export interface ContactDetails {
  /** Primary line, shown in the utility bar and the enquiry section. */
  phone: string;
  whatsapp: string;
  /** General enquiry desk. */
  email: string;
  /** Named commercial contact, shown in the footer. */
  emailSales?: string;
  /** Street line only — city, PIN and country are separate so schema.org can use them. */
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

/**
 * The five entities below are declared, loaded and rendered, but ship EMPTY.
 *
 * Testimonials need written permission to publish, client logos need usable
 * files, FAQs need the client's own question set, team records name real
 * people, and certifications must never be borrowed from another company
 * (CLAUDE.md §7). Every consumer hides itself when its list is empty, so the
 * site is correct today and correct the moment the client supplies content.
 */
export interface Testimonial {
  id: string;
  authorName: string;
  designation?: string;
  company?: string;
  photoUrl?: string;
  quote: string;
  /** Publishing an unapproved quote is the client's liability, not a formality. */
  isApproved?: boolean;
  sortOrder?: number;
}

export interface ClientLogo {
  id: string;
  name: string;
  logoUrl: string;
  linkUrl?: string;
  sortOrder?: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  /** Groups the accordion, e.g. "Ordering" or "PCD Partnership". */
  groupName?: string;
  sortOrder?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  designation?: string;
  bio?: string;
  photoUrl?: string;
  sortOrder?: number;
}

export interface Certification {
  id: string;
  name: string;
  logoUrl?: string;
  issuedBy?: string;
  sortOrder?: number;
}

export interface HomepageData {
  slides: HeroSlide[];
  stats: StatItem[];
  ranges: RangeItem[];
  featuredProducts: ProductItem[];
  whyUs: WhyUsItem[];
  news: NewsItem[];
  contact: ContactDetails;
  testimonials: Testimonial[];
  clientLogos: ClientLogo[];
  faqs: FaqItem[];
  team: TeamMember[];
  certifications: Certification[];
}

/**
 * One block on an editable static page — a heading and the prose under it.
 *
 * `body` is written in the small format `src/lib/content/prose.ts` parses, not
 * HTML and not Markdown. `key` is the row's stable handle; the policy template
 * renders the sections in order, but the column exists so a future template
 * can look one up by name rather than by array position.
 */
export interface PageSectionContent {
  key: string;
  heading: string;
  body: string;
}

/**
 * An editable static page: the five policy and disclaimer pages.
 *
 * These are the pages whose *copy* is the client's and whose *route* is ours.
 * Every one of them is linked from the footer of every page on the site, so
 * there is no state in which one of them is legitimately absent — which is why
 * the panel offers no way to create one, delete one or take one off the site.
 */
export interface PageContent {
  /** The route this page is served at, without a leading slash. */
  slug: string;
  title: string;
  /** The lead paragraph above the first section. Absent on two of the five. */
  intro?: string;
  /** "September 2026" — what the page prints under its heading. */
  updatedLabel: string;
  sections: PageSectionContent[];
}
