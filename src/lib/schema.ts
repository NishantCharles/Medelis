import { FaqItem, HomepageData, NewsItem, ProductItem } from "@/lib/content/types";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";

type Contact = HomepageData["contact"];

/**
 * schema.org builders. Deliberately no `Offer` on Product — this site carries
 * no prices, and an Offer without a price is worse than no Offer at all.
 */

export function organizationSchema(contact: Contact) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    email: contact.email,
    telephone: contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      /*
       * Read off `contact`, not written out.
       *
       * These two were the literals "Bengaluru" and "Karnataka" in a function
       * that is handed the contact block — so the panel's Contact details
       * screen could move the city and the structured data on every page would
       * go on naming the old one, silently and with a 200 everywhere. It also
       * broke the rule in CLAUDE.md §6 that nothing hardcodes an address.
       *
       * `addressCountry` stays the ISO code: schema.org wants a country code
       * here, and `contact.country` holds the display form ("India") that the
       * utility bar shows. The company is Indian and there is one office, so
       * there is nothing to derive it from and nothing to derive it for.
       */
      addressLocality: contact.city,
      addressRegion: contact.state,
      postalCode: contact.postalCode,
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: contact.phone,
        contactType: "sales",
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
      },
    ],
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function productSchema(product: ProductItem) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.brandName,
    description: product.description || product.composition,
    category: product.rangeName,
    url: absoluteUrl(`/products/${product.slug}`),
    // Omitted rather than filled with the placeholder: a product with no pack
    // shot has no picture to offer a search engine, and the graphic that says
    // so on the page would be a worse answer than none.
    ...(product.imageUrl
      ? {
          image: product.imageUrl.startsWith("http")
            ? product.imageUrl
            : `${SITE_URL}${product.imageUrl}`,
        }
      : {}),
    brand: { "@type": "Brand", name: SITE_NAME },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Composition", value: product.composition },
      { "@type": "PropertyValue", name: "Dosage form", value: product.dosageForm },
      { "@type": "PropertyValue", name: "Packing", value: product.packing },
    ],
  };
}

export function articleSchema(item: NewsItem) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    articleSection: item.category,
    url: absoluteUrl(`/insights/${item.slug}`),
    image: item.imageUrl.startsWith("http") ? item.imageUrl : `${SITE_URL}${item.imageUrl}`,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
  };
}

/** Emitted only when there are questions — an empty FAQPage is worse than none. */
export function faqPageSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}
