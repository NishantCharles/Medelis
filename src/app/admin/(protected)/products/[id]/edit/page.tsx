import * as demoTables from "@/demo/tables";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isId } from "@/lib/id";
import { requireAdmin } from "@/lib/auth-guard";
import { getProductForEdit, listRangeOptions } from "@/lib/admin/products";
import { formatPanelDateTime } from "@/lib/admin/format";
import { IconChevronLeft, IconExternal } from "@/components/admin/icons";
import ProductForm, { type ProductFormValues } from "../../ProductForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** The demo is a static export: one page per sample record. */
export function generateStaticParams() {
  return demoTables.products.map((row) => ({ id: row.id as string }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const record = isId(id) ? await getProductForEdit(id) : null;

  return {
    title: record ? record.product.brandName : "Product",
    robots: { index: false, follow: false },
  };
}

export default async function EditProductPage({ params }: PageProps) {
  await requireAdmin();

  const { id } = await params;
  // A segment that is not a UUID is a mistyped URL, not a missing record, but
  // it deserves the same 404 rather than a database error.
  if (!isId(id)) notFound();

  const [record, ranges] = await Promise.all([getProductForEdit(id), listRangeOptions()]);

  if (!record) notFound();

  const { product } = record;

  const initial: ProductFormValues = {
    slug: product.slug,
    brandName: product.brandName,
    composition: product.composition,
    dosageForm: product.dosageForm,
    packing: product.packing,
    productCode: product.productCode ?? "",
    strength: product.strength ?? "",
    prescriptionType: product.prescriptionType ?? "",
    shortDescription: product.shortDescription ?? "",
    introduction: product.introduction ?? "",
    uses: product.uses ?? "",
    howItWorks: product.howItWorks ?? "",
    dosage: product.dosage ?? "",
    sideEffects: product.sideEffects ?? "",
    precautions: product.precautions ?? "",
    storage: product.storage ?? "",
    // The form edits these as one-per-line text; the loader stores one row per
    // line, so the join and the split are the same contract read both ways.
    indications: record.indications.join("\n"),
    benefits: record.benefits.join("\n"),
    rangeIds: record.rangeIds,
    primaryRangeId: record.primaryRangeId ?? "",
    imageUrl: record.imageUrl ?? "",
    imageAlt: record.imageAlt ?? "",
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isPublished: product.isPublished,
    sortOrder: String(product.sortOrder),
  };

  return (
    <>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All products
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="adm-page-title">{product.brandName}</h1>
          <p className="adm-page-lede">
            {product.composition}
          </p>
          <p className="adm-hint mt-1.5">
            Last edited {formatPanelDateTime(product.updatedAt)}
            {product.isPublished ? "" : " · not published, so the page is not live"}
          </p>
        </div>

        {/* Only offered while the product is live — a link to a page that
            returns a 404 is worse than no link. */}
        {product.isPublished && (
          <a
            href={`/products/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <IconExternal className="w-4 h-4" />
            View page
          </a>
        )}
      </div>

      <ProductForm productId={id} ranges={ranges} initial={initial} />
    </>
  );
}
