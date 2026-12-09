/*
 * The demo's data. The production site keeps this in a database behind a
 * private server; this public copy builds the same rows in memory instead,
 * from the site's own catalogue (src/content) plus made-up records for what
 * the catalogue does not hold (FAQs, testimonials, partner logos, enquiries).
 * Every person, firm and phone number below is invented.
 */
import { homepageContent } from "@/content/data";
import { editablePages } from "@/content/pages";
import { deriveMolecules } from "@/lib/content/molecules";
import { sectionKeyFor } from "@/lib/content/prose";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;

/* Stable ids in the UUID shape the panel's routes check for. */
let seq = 0;
export const demoId = (kind: number) =>
  `0d3e${String(kind).padStart(4, "0")}-0000-4000-8000-${String(++seq).padStart(12, "0")}`;

const base = new Date("2026-10-28T10:30:00Z");
const daysAgo = (days: number, minutes = 0) => new Date(base.getTime() - days * 864e5 - minutes * 6e4);

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const stripBase = (path: string) =>
  BASE_PATH && path.startsWith(BASE_PATH) ? path.slice(BASE_PATH.length) || "/" : path;

const stamp = (days: number, extra: Row = {}): Row => ({
  isDeleted: false,
  deletedAt: null,
  createdAt: daysAgo(days + 30),
  updatedAt: daysAgo(days),
  ...extra,
});

export const live = <T extends Row>(rows: T[]) => rows.filter((r) => !r.isDeleted);
export const bySort = <T extends Row>(rows: T[]) =>
  [...rows].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || String(a.id).localeCompare(String(b.id)));

/* ── catalogue ────────────────────────────────────────────── */
export const therapeuticRanges: Row[] = [];
export const rangeCategories: Row[] = [];
const rangeIdBySlug = new Map<string, string>();
homepageContent.ranges.forEach((range, index) => {
  const id = demoId(1);
  rangeIdBySlug.set(range.slug, id);
  therapeuticRanges.push({
    id,
    slug: range.slug,
    title: range.title,
    shortTitle: homepageContent.featuredProducts.find((p) => p.rangeSlug === range.slug)?.rangeName ?? null,
    description: range.description,
    longDescription: range.longDescription ?? null,
    iconName: range.iconName,
    imageUrl: range.imageUrl ? stripBase(range.imageUrl) : null,
    sortOrder: index,
    isPublished: true,
    ...stamp(index * 3 + 2),
  });
  (range.categories ?? []).forEach((category, catIndex) =>
    rangeCategories.push({
      id: demoId(2),
      rangeId: id,
      label: category.label,
      note: category.note,
      molecules: category.molecules,
      iconName: category.iconName,
      sortOrder: catIndex,
      ...stamp(index * 3 + 2),
    }),
  );
});

export const products: Row[] = [];
export const productRanges: Row[] = [];
export const productMolecules: Row[] = [];
export const productImages: Row[] = [];
export const productIndications: Row[] = [];
export const productBenefits: Row[] = [];
export const productFaqs: Row[] = [];
homepageContent.featuredProducts.forEach((product, index) => {
  const id = demoId(3);
  products.push({
    id,
    slug: product.slug,
    brandName: product.brandName,
    composition: product.composition,
    productCode: product.productCode ?? null,
    strength: product.strength ?? null,
    dosageForm: product.dosageForm,
    packing: product.packing,
    prescriptionType: product.prescriptionType ?? null,
    shortDescription: product.description ?? null,
    introduction: product.introduction ?? null,
    uses: product.uses ?? null,
    howItWorks: product.howItWorks ?? null,
    dosage: product.dosage ?? null,
    sideEffects: product.sideEffects ?? null,
    precautions: product.precautions ?? null,
    storage: product.storage ?? null,
    isFeatured: product.isFeatured ?? false,
    isNew: product.isNew ?? false,
    isPublished: product.isPublished !== false,
    sortOrder: index,
    ...stamp(index % 17, { createdAt: daysAgo(60 - index) }),
  });
  const rangeId = rangeIdBySlug.get(product.rangeSlug);
  if (rangeId) productRanges.push({ id: demoId(4), productId: id, rangeId, isPrimary: true, ...stamp(20) });
  (product.molecules ?? deriveMolecules(product.composition)).forEach((moleculeName, i) =>
    productMolecules.push({ id: demoId(5), productId: id, moleculeName, sortOrder: i, ...stamp(20) }),
  );
  if (product.imageUrl)
    productImages.push({
      id: demoId(6),
      productId: id,
      url: stripBase(product.imageUrl),
      altText: `${product.brandName} - ${product.composition}`,
      isPrimary: true,
      sortOrder: 0,
      ...stamp(20),
    });
  (product.indications ?? []).forEach((text, i) =>
    productIndications.push({ id: demoId(7), productId: id, text, sortOrder: i, ...stamp(20) }),
  );
  (product.benefits ?? []).forEach((text, i) =>
    productBenefits.push({ id: demoId(8), productId: id, text, sortOrder: i, ...stamp(20) }),
  );
  (product.faqs ?? []).forEach((faq, i) =>
    productFaqs.push({ id: demoId(9), productId: id, question: faq.question, answer: faq.answer, sortOrder: i, ...stamp(20) }),
  );
});

/* ── editorial ────────────────────────────────────────────── */
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const parseDisplayDate = (value: string) => {
  const m = value.trim().match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
  return month < 0 ? null : new Date(Date.UTC(Number(m[3]), month, Number(m[1])));
};
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const insightCategories: Row[] = [];
export const insights: Row[] = [];
homepageContent.news.forEach((item) => {
  let category = insightCategories.find((c) => c.name === item.category);
  if (!category) {
    category = { id: demoId(10), slug: slugify(item.category), name: item.category, description: null, sortOrder: insightCategories.length, ...stamp(40) };
    insightCategories.push(category);
  }
  insights.push({
    id: demoId(11),
    slug: item.slug,
    categoryId: category.id,
    title: item.title,
    excerpt: item.content?.[0]?.slice(0, 380) ?? null,
    body: item.content?.join("\n\n") ?? null,
    imageUrl: stripBase(item.imageUrl),
    imageAlt: item.title,
    readTimeMinutes: Number(item.readTime.match(/(\d+)/)?.[1]) || null,
    publishedAt: parseDisplayDate(item.date),
    isPublished: true,
    ...stamp(8),
  });
});

const FAQS: [string, string, string][] = [
  ["Ordering", "Who can place an order with Medelis?", "Licensed distributors, stockists, hospitals and pharmacies. We ask for a valid drug licence before the first dispatch."],
  ["Ordering", "Is there a minimum order quantity?", "Yes. Minimums vary by SKU and are confirmed in writing with the quotation."],
  ["Ordering", "How do I get a quotation?", "Send an enquiry from any product page or the enquiry form. We reply with stock, rates and timelines within one working day."],
  ["Delivery", "How long does dispatch take?", "Standard SKUs are typically dispatched within 5 to 7 working days, subject to stock."],
  ["Delivery", "Which regions do you deliver to?", "We deliver across India through our regional distribution partners."],
  ["Products", "Are your products manufactured in WHO-GMP facilities?", "Every product is made by WHO-GMP certified manufacturing partners and released against a certificate of analysis."],
  ["Products", "Can I request product literature?", "Yes. Product monographs and visual aids are available to registered partners on request."],
  ["Franchise", "Do you offer PCD franchise opportunities?", "Yes, in selected districts. Apply through the franchise page and our team will get in touch."],
];
export const faqs: Row[] = FAQS.map(([groupName, question, answer], i) => ({
  id: demoId(12), question, answer, groupName, sortOrder: i, isPublished: i !== 6, ...stamp(i * 2 + 1),
}));

/* ── marketing ────────────────────────────────────────────── */
const TESTIMONIALS: [string, string, string, string, boolean][] = [
  ["Rakesh Bhandari", "Proprietor", "Bhandari Medical Agencies", "Quotations arrive the same day and the stock matches what was promised. That consistency is why we moved two ranges to Medelis.", true],
  ["Dr. Meera Iyer", "Consultant Physician", "City Care Clinic", "The product literature is clear and honest about indications. My team finds it easy to work with.", true],
  ["Anil Sethi", "Purchase Head", "Sethi Pharma Distributors", "Dispatch timelines are realistic and they keep to them. Our retailers notice.", true],
  ["Farhan Qureshi", "Owner", "Qureshi Chemists", "Good range for a growing stockist; the franchise team answered every question before we signed.", false],
];
export const testimonials: Row[] = TESTIMONIALS.map(([authorName, designation, company, quote, isApproved], i) => ({
  id: demoId(13), authorName, designation, company, photoUrl: null, quote, isApproved, sortOrder: i, ...stamp(i * 4 + 2),
}));

/* Partner logos: placeholders drawn from the site's own artwork. */
export const clientLogos: Row[] = ["Northwind Pharma", "Sunrise Distributors", "Arogya Stockists", "Crestline Hospitals", "Pinnacle Chemists"].map(
  (name, i) => ({ id: demoId(14), name, logoUrl: "/images/logo_emblem.png", linkUrl: null, sortOrder: i, isPublished: i < 4, ...stamp(i * 3 + 5) }),
);

export const teamMembers: Row[] = [];
export const certifications: Row[] = [];

export const heroSlides: Row[] = homepageContent.slides.map((slide, index) => ({
  id: demoId(15),
  eyebrow: slide.eyebrow,
  h1Prefix: slide.h1Prefix,
  h1Highlight: slide.h1Highlight,
  h1Suffix: slide.h1Suffix,
  lead: slide.lead,
  primaryCtaLabel: slide.primaryCta.label,
  primaryCtaHref: slide.primaryCta.href,
  secondaryCtaLabel: slide.secondaryCta.label,
  secondaryCtaHref: slide.secondaryCta.href,
  imageUrl: stripBase(slide.imageSrc),
  imageAlt: slide.imageAlt,
  sortOrder: index,
  isPublished: true,
  ...stamp(50),
}));
export const stats: Row[] = homepageContent.stats.map((stat, index) => ({
  id: demoId(16), iconName: stat.iconName, value: stat.value, label: stat.label, subtext: stat.subtext ?? null, sortOrder: index, ...stamp(50),
}));
export const whyUsItems: Row[] = homepageContent.whyUs.map((item, index) => ({
  id: demoId(17), iconName: item.iconName, title: item.title, description: item.description, sortOrder: index, ...stamp(50),
}));
export const processSteps: Row[] = [
  ["Send an enquiry", "List the molecules, ranges or SKUs you need with quantities — through the site, or straight to the regional distribution desk."],
  ["We confirm in writing", "We review the enquiry and come back with available stock, rates and delivery timelines in writing, within one working day."],
  ["You confirm the order", "Once you confirm in writing against our quotation, the order is scheduled for dispatch. Nothing ships on a verbal."],
  ["Dispatch and delivery", "Standard SKUs are typically dispatched within 5 to 7 working days, subject to stock, with delivery in 7 to 12 business days depending on location."],
].map(([title, description], i) => ({ id: demoId(18), stepNumber: i + 1, title, description, iconName: null, ...stamp(50) }));

/* ── site settings and pages ──────────────────────────────── */
const contact = homepageContent.contact;
export const siteSettings: Row[] = Object.entries({
  "contact.phone": contact.phone,
  "contact.whatsapp": contact.whatsapp,
  "contact.email": contact.email,
  "contact.email_sales": contact.emailSales ?? "",
  "contact.address": contact.address,
  "contact.city": contact.city,
  "contact.state": contact.state,
  "contact.postal_code": contact.postalCode,
  "contact.country": contact.country,
}).map(([settingKey, settingValue]) => ({ id: demoId(19), settingKey, settingValue, ...stamp(12) }));

export const pages: Row[] = [];
export const pageSections: Row[] = [];
editablePages.forEach((page, i) => {
  const id = demoId(20);
  pages.push({ id, slug: page.slug, title: page.title, body: page.intro ?? null, isPublished: true, ...stamp(i * 5 + 3) });
  const taken = new Set<string>();
  page.sections.forEach((section, index) =>
    pageSections.push({
      id: demoId(21), pageId: id, sectionKey: sectionKeyFor(section.heading, index, taken),
      heading: section.heading, body: section.body, sortOrder: index, ...stamp(i * 5 + 3),
    }),
  );
});

/* Two hand-written SEO overrides, so the SEO screen shows both states. */
export const seoMeta: Row[] = [
  { id: demoId(22), entityType: "product", entityId: products[0]?.id, metaTitle: `${products[0]?.brandName} Tablets | Medelis Healthcare`, metaDescription: "", ogImageUrl: "", canonicalUrl: "", robotsDirective: "", ...stamp(6) },
  { id: demoId(22), entityType: "page", entityId: pages[0]?.id, metaTitle: "", metaDescription: "How to read the Medelis product catalogue, and what it is not: medical advice, or an offer to sell prescription medicine.", ogImageUrl: "", canonicalUrl: "", robotsDirective: "", ...stamp(9) },
];

/* ── enquiries ────────────────────────────────────────────── */
const PEOPLE: [string, string | null, string, string][] = [
  ["Rohit Agarwal", "Agarwal Medicos", "Jaipur", "Rajasthan"],
  ["Sunita Rathore", null, "Jodhpur", "Rajasthan"],
  ["Imran Khan", "Khan Pharma Agencies", "Lucknow", "Uttar Pradesh"],
  ["Priya Nair", "Nair Healthcare", "Kochi", "Kerala"],
  ["Deepak Joshi", "Joshi Distributors", "Ahmedabad", "Gujarat"],
  ["Kavita Singh", "Singh Medical Store", "Patna", "Bihar"],
  ["Arjun Malhotra", "Malhotra Pharma", "Ludhiana", "Punjab"],
  ["Neha Kapoor", null, "Pune", "Maharashtra"],
  ["Vikram Chauhan", "Chauhan Stockists", "Indore", "Madhya Pradesh"],
  ["Sanjay Bose", "Bose & Sons Chemists", "Kolkata", "West Bengal"],
  ["Ayesha Siddiqui", "Siddiqui Medicals", "Hyderabad", "Telangana"],
  ["Manoj Shekhawat", "Shekhawat Pharma", "Bikaner", "Rajasthan"],
];
const TYPES = ["product", "batch", "general", "franchise", "product", "batch", "general", "product", "franchise", "batch", "product", "general"];
const STATUSES = ["new", "new", "contacted", "new", "closed", "contacted", "new", "closed", "contacted", "closed", "new", "contacted"];
export const enquiries: Row[] = [];
export const enquiryItems: Row[] = [];
export const enquiryFranchiseDetails: Row[] = [];
PEOPLE.forEach(([fullName, firmName, city, state], i) => {
  const id = demoId(23);
  const enquiryType = TYPES[i];
  enquiries.push({
    id, enquiryType, fullName, firmName,
    mobile: `+91 98${String(10000000 + i * 734521).slice(0, 8)}`,
    email: `${fullName.split(" ")[0].toLowerCase()}@example.com`,
    city, state,
    message:
      enquiryType === "general"
        ? "Please share your current price list and the minimum order for a new stockist."
        : enquiryType === "franchise"
          ? "Interested in a PCD franchise for our district. We already supply 40+ retailers."
          : "Please confirm stock and rates for the items below.",
    sourceUrl: enquiryType === "product" ? `/products/${products[i % products.length]?.slug}/` : "/contact/",
    ipAddress: null, userAgent: null,
    status: STATUSES[i],
    ...stamp(i, { createdAt: daysAgo(Math.floor(i * 1.6), i * 37) }),
  });
  const count = enquiryType === "batch" ? 3 : enquiryType === "product" ? 1 : 0;
  for (let k = 0; k < count; k++) {
    const p = products[(i * 3 + k) % products.length];
    if (!p) continue;
    enquiryItems.push({
      id: demoId(24), enquiryId: id, productId: p.id, brandNameSnapshot: p.brandName, compositionSnapshot: p.composition,
      productCodeSnapshot: p.productCode, quantityNote: `${(k + 1) * 50} boxes`, sortOrder: k, ...stamp(i),
    });
  }
  if (enquiryType === "franchise")
    enquiryFranchiseDetails.push({
      id: demoId(25), enquiryId: id, district: city, currentBusiness: "Pharmaceutical distribution",
      experience: "5-10 years", rangesOfInterest: therapeuticRanges.slice(0, 2).map((r) => r.slug).join(","), ...stamp(i),
    });
});

/* The signed-in operator the demo panel shows. */
export const DEMO_SESSION = {
  user: { id: "demo-admin", name: "Demo admin", email: "demo@medelis.example", role: "admin", banned: false, image: null },
  session: { id: "demo-session" },
};
