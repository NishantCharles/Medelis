"use client";

import { useState } from "react";
import PackShot from "@/components/ui/PackShot";
import PillBadge from "@/components/ui/PillBadge";
import { ProductImage } from "@/lib/content/types";

interface ProductGalleryProps {
  /** The stored pack shot. Absent when nobody has uploaded one. */
  primaryUrl?: string;
  /** Alt text recorded for the primary pack shot, when there is any. */
  primaryAlt?: string;
  images?: ProductImage[];
  brandName: string;
  rangeName: string;
}

/**
 * Pack shot with thumbnails.
 *
 * `images` is empty for every launch SKU, so the common path is a single
 * image and no thumbnail row at all — a lone thumbnail under a photo reads as
 * a loading state. The gallery only appears once there is a second image.
 */
export default function ProductGallery({
  primaryUrl,
  primaryAlt,
  images,
  brandName,
  rangeName,
}: ProductGalleryProps) {
  const gallery: ProductImage[] = [
    // The brand name is the fallback, not the answer: a record with real alt
    // text describes the pack, which is what a screen reader needs here.
    ...(primaryUrl ? [{ url: primaryUrl, altText: primaryAlt || brandName }] : []),
    ...(images ?? []).filter((image) => image.url !== primaryUrl),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  // Empty when the product has no images at all — the loader only reports a
  // gallery image once there is a primary one, so this is all-or-nothing.
  const active: ProductImage | undefined = gallery[activeIndex] ?? gallery[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-slate-50 rounded-2xl p-6 aspect-[4/3] relative overflow-hidden border border-slate-100 flex items-center justify-center">
        <PackShot
          url={active?.url}
          alt={active?.altText || brandName}
          className={`w-full h-full object-cover rounded-xl${active ? " shadow-md" : ""}`}
        />
        <div className="absolute top-4 left-4">
          <PillBadge>{rangeName}</PillBadge>
        </div>
      </div>

      {gallery.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {gallery.map((image, idx) => (
            <li key={`${image.url}-${idx}`}>
              <button
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1} of ${gallery.length}`}
                aria-current={idx === activeIndex}
                className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors flex-shrink-0 ${
                  idx === activeIndex
                    ? "border-[var(--color-brand-primary)]"
                    : "border-slate-200 hover:border-[var(--b300)]"
                }`}
              >
                <img
                  src={image.url}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
