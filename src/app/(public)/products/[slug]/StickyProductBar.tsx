"use client";

import { useEffect, useState } from "react";
import { ProductItem } from "@/lib/content/types";
import { useEnquiryCart } from "@/context/EnquiryCartContext";
import { toDialable } from "@/lib/content/format";

interface StickyProductBarProps {
  product: ProductItem;
  whatsapp: string;
}

/**
 * Mobile-only action bar, pinned to the bottom once the hero has scrolled past.
 *
 * This is the main mobile conversion mechanism (docs §8.3): a distributor is on
 * an Android phone, and the enquiry button in the hero is gone by the time they
 * have read the composition. Built in the first pass rather than retrofitted,
 * because retrofitting a sticky bar means re-testing every scroll interaction.
 *
 * It appears at 640px and below only — on desktop the hero actions stay in view.
 */
export default function StickyProductBar({ product, whatsapp }: StickyProductBarProps) {
  const { openEnquiryModal } = useEnquiryCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const message = `Enquiry for ${product.brandName} (${product.composition})`;

  return (
    <div
      // Hidden from assistive tech and pointer events while off-screen, so it
      // never becomes a focus trap sitting below the fold.
      aria-hidden={!visible}
      className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(13,71,161,0.10)] px-4 py-3 flex items-center gap-3 transition-transform duration-200 ${
        visible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      <button
        onClick={() => openEnquiryModal(product)}
        tabIndex={visible ? 0 : -1}
        className="flex-1 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold px-5 py-3 rounded-full shadow-md transition-colors"
      >
        Send enquiry
      </button>

      <a
        href={`https://wa.me/${toDialable(whatsapp).replace(/^\+/, "")}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visible ? 0 : -1}
        aria-label={`Enquire about ${product.brandName} on WhatsApp`}
        className="w-12 h-12 rounded-full bg-[var(--b50)] text-[var(--color-brand-primary)] flex items-center justify-center flex-shrink-0"
      >
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.36.101 11.943c0 2.105.549 4.16 1.595 5.976L0 24l6.235-1.634a11.882 11.882 0 005.71 1.454h.005c6.585 0 11.945-5.36 11.948-11.943a11.86 11.86 0 00-3.379-8.428" />
        </svg>
      </a>
    </div>
  );
}
