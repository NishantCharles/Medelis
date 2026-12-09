import { notFound } from "next/navigation";
import { getContact, getPage, getSeoOverride } from "@/lib/content";
import { editablePage } from "@/lib/content/rules";
import PolicyPage from "@/components/pages/PolicyPage";
import { pageMetadata } from "@/lib/seo";

/**
 * The copy on this page is edited in the panel — `/admin/pages` — and stored
 * in `pages` / `page_sections`. The route, the layout and the metadata stay
 * here, because they are code.
 */
const SLUG = "terms-and-conditions";

/**
 * The meta description is not this file's any more — it is in
 * `EDITABLE_PAGES`.
 *
 * It was a `DESCRIPTION` constant here, with a note saying that was the only
 * place it could live until the SEO module existed. It now has a second reader
 * — the panel's SEO screen, which quotes it as what this page says today — so
 * it moved to the constant both layers already share. It is still not a
 * column: a 155-character pitch is not the first sentence of a legal document.
 * What *is* the client's to write is an override, and that is the `seo` prop
 * below; `null` until somebody writes one, which leaves every tag unchanged.
 */
export async function generateMetadata() {
  const [page, seo] = await Promise.all([getPage(SLUG), getSeoOverride("page", SLUG)]);

  return pageMetadata({
    title: page?.title ?? "Terms and Conditions",
    description: editablePage(SLUG)?.metaDescription ?? "",
    path: `/${SLUG}`,
    seo,
  });
}

export default async function TermsAndConditionsPage() {
  const [page, contact] = await Promise.all([getPage(SLUG), getContact()]);

  // Every one of these five is linked from the footer of every page, so a
  // missing row is a seed that has not run rather than a page that is meant to
  // be absent. It still 404s: a legal page rendering as an empty shell would
  // be worse.
  if (!page) notFound();

  return <PolicyPage page={page} contact={contact} />;
}
