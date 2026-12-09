import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { MIN_PRODUCTS_PER_RANGE } from "@/lib/content/rules";
import { IconChevronLeft } from "@/components/admin/icons";
import RangeForm, { type RangeFormValues } from "../RangeForm";

export const metadata = {
  title: "New range",
  robots: { index: false, follow: false },
};

/**
 * A blank range.
 *
 * `isPublished` starts on, as it does for a product: an operator adding a range
 * means to list it. It is a safer default here than there, because a new range
 * has no products and the three-product rule keeps it off the site until it
 * does — publishing it early cannot expose an empty page.
 */
const BLANK: RangeFormValues = {
  slug: "",
  title: "",
  shortTitle: "",
  description: "",
  longDescription: "",
  iconName: "",
  imageUrl: "",
  sortOrder: "0",
  isPublished: true,
  categories: [],
};

export default async function NewRangePage() {
  await requireAdmin();

  return (
    <>
      <Link
        href="/admin/ranges"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All ranges
      </Link>

      <h1 className="adm-page-title">New range</h1>
      <p className="adm-page-lede mb-5">
        A title, an address and a short description are required. The range appears on the
        site once {MIN_PRODUCTS_PER_RANGE} published{" "}
        {MIN_PRODUCTS_PER_RANGE === 1 ? "product points" : "products point"} at it — until
        then it exists here, and products can be filed under it.
      </p>

      <RangeForm rangeId={null} initial={BLANK} />
    </>
  );
}
