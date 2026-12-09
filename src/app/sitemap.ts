import type { MetadataRoute } from "next";
import { getNews, getProducts, getRanges } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/**
 * Emitted as a static sitemap.xml at build time, so it works under
 * `output: "export"` as well as on the Node runtime.
 *
 * No `lastModified` is set: the content layer carries no timestamps yet, and a
 * fabricated build-time date tells crawlers a page changed when it did not.
 * It gets real values once the content moves into MySQL.
 */
// Required because this generator is async: without it, `output: "export"`
// treats /sitemap.xml as a dynamic route and the build fails on page-data
// collection. Harmless on the Node runtime.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [ranges, products, news] = await Promise.all([
    getRanges(),
    getProducts(),
    getNews(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/products"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/why-us"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/insights"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/franchise"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.8 },
    { url: absoluteUrl("/disclaimer"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/privacy-policy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/terms-and-conditions"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/shipping-policy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/return-policy"), changeFrequency: "yearly", priority: 0.2 },
  ];

  return [
    ...staticRoutes,
    ...ranges.map((range) => ({
      url: absoluteUrl(`/${range.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/products/${product.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...news.map((item) => ({
      url: absoluteUrl(`/insights/${item.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
