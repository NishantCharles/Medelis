import type { ComponentType } from "react";
import {
  IconArticle,
  IconBox,
  IconGrid,
  IconHelp,
  IconImage,
  IconInbox,
  IconLayers,
  IconPages,
  IconPhone,
  IconQuote,
  IconSearchGlass,
} from "./icons";

export interface NavItem {
  label: string;
  /** `null` means the module is not built yet. */
  href: string | null;
  icon: ComponentType<{ className?: string }>;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * The ten admin modules from the approved scope, grouped the way an operator
 * thinks about them rather than the order the scope document lists them.
 *
 * All ten are built. `href: null` is kept on `NavItem` rather than removed: it
 * is what marks a module "soon" in the rail, and hiding an unbuilt module would
 * make the panel look complete when it is not. Nothing uses it today.
 */
export const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: IconGrid },
      { label: "Enquiries", href: "/admin/enquiries", icon: IconInbox },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Products", href: "/admin/products", icon: IconBox },
      { label: "Therapeutic ranges", href: "/admin/ranges", icon: IconLayers },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Insights", href: "/admin/insights", icon: IconArticle },
      { label: "FAQs", href: "/admin/faqs", icon: IconHelp },
      { label: "Testimonials", href: "/admin/testimonials", icon: IconQuote },
      { label: "Client logos", href: "/admin/logos", icon: IconImage },
      { label: "Pages", href: "/admin/pages", icon: IconPages },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Contact details", href: "/admin/contact", icon: IconPhone },
      { label: "SEO", href: "/admin/seo", icon: IconSearchGlass },
    ],
  },
];

export interface Crumb {
  label: string;
  /** Absent on the last crumb — the page you are already on. */
  href?: string;
}

/** Segment names that are not modules and need a readable label. */
const LEAF_LABELS: Record<string, string> = {
  new: "New",
  edit: "Edit",
};

/**
 * Derives the breadcrumb from the current path.
 *
 * Done here rather than passed down from each page: the trail is a function of
 * the URL, and threading a `crumbs` prop through every module would let a page
 * claim a position it is not at. Module labels come from `NAV`, so a rename
 * happens in one place.
 */
export function crumbsFor(pathname: string): Crumb[] {
  const clean = pathname.replace(/\/+$/, "") || "/admin";
  const segments = clean.split("/").filter(Boolean).slice(1);

  if (segments.length === 0) {
    return [{ label: "Medelis" }, { label: "Dashboard" }];
  }

  const crumbs: Crumb[] = [{ label: "Medelis", href: "/admin" }];

  const moduleHref = `/admin/${segments[0]}`;
  const entry = NAV.flatMap((group) => group.items).find((item) => item.href === moduleHref);
  crumbs.push({ label: entry?.label ?? segments[0], href: moduleHref });

  // A record id carries no meaning in a trail, and the page heading already
  // names the record — so only the action segments are kept.
  for (const segment of segments.slice(1)) {
    const label = LEAF_LABELS[segment];
    if (label) crumbs.push({ label });
  }

  // Whatever ended up last is the current page, so it must not be a link.
  delete crumbs[crumbs.length - 1].href;

  return crumbs;
}
