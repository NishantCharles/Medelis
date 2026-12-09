import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { listRangeOptions } from "@/lib/admin/products";
import { IconChevronLeft } from "@/components/admin/icons";
import ProductForm, { type ProductFormValues } from "../ProductForm";

export const metadata = {
  title: "New product",
  robots: { index: false, follow: false },
};

/**
 * A blank product.
 *
 * `isPublished` starts on: an operator adding a SKU means to list it, and the
 * alternative is a catalogue that quietly fills with drafts nobody remembers
 * to publish. Everything else starts empty — the content model allows a
 * product carrying only a composition.
 */
const BLANK: ProductFormValues = {
  slug: "",
  brandName: "",
  composition: "",
  dosageForm: "",
  packing: "",
  productCode: "",
  strength: "",
  prescriptionType: "",
  shortDescription: "",
  introduction: "",
  uses: "",
  howItWorks: "",
  dosage: "",
  sideEffects: "",
  precautions: "",
  storage: "",
  indications: "",
  benefits: "",
  rangeIds: [],
  primaryRangeId: "",
  imageUrl: "",
  imageAlt: "",
  isFeatured: false,
  isNew: false,
  isPublished: true,
  sortOrder: "0",
};

export default async function NewProductPage() {
  await requireAdmin();

  const ranges = await listRangeOptions();

  return (
    <>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All products
      </Link>

      <h1 className="adm-page-title">New product</h1>
      <p className="adm-page-lede mb-5">
        Brand name, composition, dosage form, pack and one therapeutic range are required.
        Everything else can be filled in later — each section hides itself on the public page
        while it is empty.
      </p>

      <ProductForm productId={null} ranges={ranges} initial={BLANK} />
    </>
  );
}
