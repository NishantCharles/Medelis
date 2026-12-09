import type { MetadataRoute } from "next";
import { IS_PRODUCTION_SITE, absoluteUrl } from "@/lib/seo";

/**
 * Production allows everything and points at the sitemap. Anything else —
 * staging, a client preview, a branch deploy — disallows all, because an
 * indexed preview competing with the live domain is expensive to undo.
 *
 * This is one of three layers; the other two are `metadata.robots` in the root
 * layout and an `X-Robots-Tag` header once the app is on the Node runtime.
 */
// Same reason as sitemap.ts: `output: "export"` requires route handlers to
// declare themselves static, and this one branches on an env var.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (!IS_PRODUCTION_SITE) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${absoluteUrl("/").replace(/\/$/, "")}/sitemap.xml`,
  };
}
