"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Fuse from "fuse.js";
import PackShot from "@/components/ui/PackShot";
import CompositionStrip from "@/components/ui/CompositionStrip";
import { ProductItem } from "@/lib/content/types";

/**
 * Only the fields search actually needs. The full `ProductItem` carries
 * long-form body copy, and serialising 29 of those into the header bundle
 * would cost far more than the index is worth.
 */
export type SearchableProduct = Pick<
  ProductItem,
  "id" | "slug" | "brandName" | "composition" | "rangeName" | "imageUrl"
> & { molecules?: string[] };

interface SearchOverlayProps {
  products: SearchableProduct[];
  onClose: () => void;
}

/**
 * Search by molecule, not brand name.
 *
 * That is the behaviour the whole catalogue is built around: someone hunting
 * "Tolperisone 150 + Paracetamol 325" needs to land on the Medelis brand of
 * it. So results are split — brands whose name matched first, then "products
 * containing this molecule" — rather than one undifferentiated list where a
 * molecule match looks like a brand match.
 *
 * An overlay, not a page: at 29 SKUs the index is a few kilobytes and lives
 * client-side, so there is nothing to wait for and no route to leave.
 */
export default function SearchOverlay({ products, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Two indexes rather than one weighted index: it is the only way to tell a
  // brand-name hit from a molecule hit after the fact.
  const brandIndex = useMemo(
    () => new Fuse(products, { keys: ["brandName"], threshold: 0.35, ignoreLocation: true }),
    [products],
  );

  const moleculeIndex = useMemo(
    () =>
      new Fuse(products, {
        keys: ["composition", "molecules"],
        threshold: 0.3,
        ignoreLocation: true,
        minMatchCharLength: 3,
      }),
    [products],
  );

  useEffect(() => {
    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    // The page behind must not scroll while the overlay owns the screen.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const trimmed = query.trim();
  const hasQuery = trimmed.length >= 2;

  const brandHits = hasQuery ? brandIndex.search(trimmed).map((r) => r.item) : [];
  const moleculeHits = hasQuery
    ? moleculeIndex
        .search(trimmed)
        .map((r) => r.item)
        .filter((item) => !brandHits.some((b) => b.id === item.id))
    : [];

  const total = brandHits.length + moleculeHits.length;

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search products by brand or molecule"
        className="bg-white w-full max-w-2xl mx-auto mt-0 sm:mt-20 rounded-none sm:rounded-3xl shadow-2xl max-h-full sm:max-h-[80vh] flex flex-col overflow-hidden"
      >
        {/* Search field */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-100 flex-shrink-0">
          <svg
            className="w-5 h-5 stroke-[var(--ink400)] stroke-2 fill-none flex-shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5L21 21" />
          </svg>
          <input
            ref={inputRef}
            suppressHydrationWarning
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a molecule or brand — e.g. Tolperisone"
            aria-label="Search a molecule or brand name"
            className="search-field flex-1 h-10 text-base text-[var(--ink900)] outline-none placeholder:text-[var(--ink400)]"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="w-9 h-9 rounded-full bg-[var(--b50)] text-[var(--ink900)] hover:bg-[var(--b100)] flex items-center justify-center flex-shrink-0"
          >
            <svg className="w-5 h-5 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto p-4 flex-1">
          {!hasQuery ? (
            <p className="text-sm text-[var(--ink600)] px-1 py-6 text-center">
              Type at least two characters. Search matches brand names and compositions at the
              same time, so a molecule works as well as a brand.
            </p>
          ) : total === 0 ? (
            <div className="px-1 py-8 text-center">
              <p className="text-sm font-bold text-[var(--ink900)]">
                Nothing matches &ldquo;{trimmed}&rdquo;
              </p>
              <p className="text-xs text-[var(--ink600)] mt-1.5 max-w-sm mx-auto">
                Try the molecule name on its own, without the strength. If we do not list it
                yet, the distribution desk can quote it.
              </p>
              <Link
                href="/contact"
                onClick={onClose}
                className="inline-block mt-4 text-xs font-bold text-[var(--color-brand-accent)] underline"
              >
                Ask the distribution desk
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {brandHits.length > 0 && (
                <ResultGroup
                  label={`Brands matching "${trimmed}"`}
                  products={brandHits}
                  onNavigate={onClose}
                />
              )}
              {moleculeHits.length > 0 && (
                <ResultGroup
                  label={`Products containing "${trimmed}"`}
                  products={moleculeHits}
                  onNavigate={onClose}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultGroup({
  label,
  products,
  onNavigate,
}: {
  label: string;
  products: SearchableProduct[];
  onNavigate: () => void;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink400)] mb-2 px-1">
        {label} <span className="font-mono">({products.length})</span>
      </p>
      <ul className="flex flex-col gap-2">
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={`/products/${product.slug}`}
              onClick={onNavigate}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--card-tint)] border border-transparent hover:border-slate-100 transition-colors"
            >
              <PackShot
                url={product.imageUrl}
                alt=""
                compact
                className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-slate-50"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="text-sm font-bold text-[var(--ink900)] truncate">
                    {product.brandName}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--b900)] bg-[var(--b50)] px-2 py-0.5 rounded-full flex-shrink-0">
                    {product.rangeName}
                  </span>
                </span>
                <CompositionStrip composition={product.composition} className="mt-1 !text-xs" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
