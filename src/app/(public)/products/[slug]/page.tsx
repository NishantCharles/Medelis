import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import PackShot from "@/components/ui/PackShot";
import { getContact, getProducts, getSeoOverride } from "@/lib/content";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema, productSchema } from "@/lib/schema";
import { pageMetadata, productSeoDefaults } from "@/lib/seo";
import CompositionStrip from "@/components/ui/CompositionStrip";
import ProductDetailActions from "./ProductDetailActions";
import ProductNarrative from "./ProductNarrative";
import ProductGallery from "./ProductGallery";
import StickyProductBar from "./StickyProductBar";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * A slug outside `generateStaticParams()` renders on demand. See the note in
 * `src/app/(public)/[slug]/page.tsx`: this must stay `true`, or a record the
 * panel creates after the build is a permanent 404.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) return { title: "Product not found" };

  /*
   * The derivation moved into `src/lib/seo.ts` when the SEO module arrived, so
   * `/admin/seo` can show an operator what this record currently says without
   * a second copy of the rule that would drift from this one. The override is
   * this record's row in `seo_meta`, and `null` — the case for every record
   * until somebody writes one — leaves every tag exactly as it was.
   */
  const defaults = productSeoDefaults(product);
  const seo = await getSeoOverride("product", product.slug);

  return pageMetadata({
    title: defaults.title,
    description: defaults.description,
    path: `/products/${product.slug}`,
    image: product.imageUrl,
    seo,
  });
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [products, contact] = await Promise.all([getProducts(), getContact()]);
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  // Same range, capped at four. A range holds 4 to 6 products, so this row is
  // always full or absent — never one card with three gaps beside it.
  const related = products
    .filter((p) => p.rangeSlug === product.rangeSlug && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="py-16 bg-[var(--canvas)] min-h-[80vh]">
      <JsonLd data={productSchema(product)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: product.rangeName, path: `/${product.rangeSlug}` },
          { name: product.brandName, path: `/products/${product.slug}` },
        ])}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink600)] mb-8">
          <Link href="/" className="hover:text-[var(--b900)]">Home</Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <Link href="/products" className="hover:text-[var(--b900)]">Products</Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <Link href={`/${product.rangeSlug}`} className="hover:text-[var(--b900)]">
            {product.rangeName}
          </Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <span className="text-[var(--b900)] font-bold truncate">{product.brandName}</span>
        </div>

        {/* Main Product Detail Grid */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Left Column: pack shot, with thumbnails once there is more than one */}
          <ProductGallery
            primaryUrl={product.imageUrl}
            primaryAlt={product.imageAlt}
            images={product.images}
            brandName={product.brandName}
            rangeName={product.rangeName}
          />

          {/* Right Column: Specifications & Actions */}
          <div className="flex flex-col gap-6">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--ink900)] leading-tight">
                {product.brandName}
              </h1>
              <p className="text-xs text-[var(--ink600)] font-semibold mt-1">
                Therapeutic Range: <span className="text-[var(--b900)] font-bold">{product.rangeName}</span>
              </p>
            </div>

            {/* Active Composition Strip */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink400)] mb-1">
                Active Molecule Composition
              </label>
              <CompositionStrip composition={product.composition} />
            </div>

            {/* Specification Details Grid. Every row past the first two is
                conditional — a product carrying only a composition still
                renders a complete-looking table. */}
            <div className="grid grid-cols-2 gap-4 bg-[var(--canvas)] p-4 rounded-2xl border border-slate-100 text-xs">
              <div>
                <span className="text-[var(--ink400)] block font-medium">Dosage Form</span>
                <strong className="text-[var(--ink900)] text-sm">{product.dosageForm}</strong>
              </div>
              <div>
                <span className="text-[var(--ink400)] block font-medium">Packaging Format</span>
                <strong className="text-[var(--ink900)] text-sm">{product.packing}</strong>
              </div>
              {product.strength && (
                <div>
                  <span className="text-[var(--ink400)] block font-medium">Strength</span>
                  <strong className="text-[var(--ink900)] text-sm">{product.strength}</strong>
                </div>
              )}
              {product.productCode && (
                <div>
                  <span className="text-[var(--ink400)] block font-medium">Product Code</span>
                  {/* Mono is reserved for product codes and stat captions. */}
                  <strong className="text-[var(--ink900)] text-sm font-mono">{product.productCode}</strong>
                </div>
              )}
              {product.prescriptionType && (
                <div>
                  <span className="text-[var(--ink400)] block font-medium">Type</span>
                  <strong className="text-[var(--ink900)] text-sm">
                    {product.prescriptionType === "rx" ? "Prescription (Rx)" : "Over the counter (OTC)"}
                  </strong>
                </div>
              )}
            </div>

            {/* Description & Indications */}
            {product.description && (
              <div>
                <h4 className="text-sm font-bold text-[var(--ink900)] mb-1">Product Description</h4>
                <p className="text-xs sm:text-sm text-[var(--ink600)] leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {product.indications && (
              <div>
                <h4 className="text-sm font-bold text-[var(--ink900)] mb-2">Key Clinical Indications</h4>
                <div className="flex flex-wrap gap-2">
                  {product.indications.map((ind, idx) => (
                    <span
                      key={idx}
                      className="bg-[var(--b50)] text-[var(--b900)] text-xs font-semibold px-3 py-1 rounded-full"
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.benefits && product.benefits.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[var(--ink900)] mb-2">Key Benefits</h4>
                <ul className="flex flex-col gap-1.5">
                  {product.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex gap-2 text-xs sm:text-sm text-[var(--ink600)] leading-relaxed">
                      <svg
                        className="w-4 h-4 stroke-[var(--color-brand-accent)] stroke-2 fill-none flex-shrink-0 mt-0.5"
                        viewBox="0 0 24 24"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.storage && (
              <div className="text-xs text-[var(--ink600)] bg-amber-50 border border-amber-200 p-3 rounded-xl">
                <strong>Storage Instructions:</strong> {product.storage}
              </div>
            )}

            {/* Interactive Actions (Client Component) */}
            <ProductDetailActions product={product} />

            {/* Regulatory disclaimer, driven by `prescriptionType`. Absent
                means unclassified, and unclassified falls back to the stricter
                prescription wording — never the looser one. */}
            <p className="text-[11px] text-[var(--ink400)] border-t border-slate-100 pt-4 leading-relaxed">
              {product.prescriptionType === "otc"
                ? "* Over-the-counter product supplied to registered distributors, stockists and retail pharmacies. Not medical advice — read the pack insert before use."
                : "* Prescription product to be supplied strictly to registered distributors, stockists and retail pharmacies, and dispensed only against a registered medical practitioner's prescription."}{" "}
              <Link href="/disclaimer" className="underline hover:text-[var(--b900)]">
                Full disclaimer
              </Link>
              .
            </p>
          </div>
        </div>

        <ProductNarrative product={product} />

        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-slate-200">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink900)]">
                More from <span className="text-[var(--b900)]">{product.rangeName}</span>
              </h2>
              <Link href={`/${product.rangeSlug}`} className="tlink !text-xs sm:!text-sm">
                <span>View range</span>
                <svg className="w-4 h-4 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-hover border border-slate-100 card-lift group flex flex-col gap-3"
                >
                  <div className="bg-slate-50 rounded-xl aspect-[4/3] overflow-hidden border border-slate-100">
                    <PackShot
                      url={item.imageUrl}
                      alt={item.imageAlt || item.brandName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--ink900)] group-hover:text-[var(--b900)] transition-colors leading-snug line-clamp-2">
                    {item.brandName}
                  </h3>
                  <CompositionStrip composition={item.composition} className="!text-xs" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile conversion mechanism — appears past the hero. */}
      <StickyProductBar product={product} whatsapp={contact.whatsapp} />
    </div>
  );
}
