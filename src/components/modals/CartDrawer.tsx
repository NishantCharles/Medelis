"use client";

import React, { useActionState } from "react";
import { usePathname } from "next/navigation";
import PackShot from "@/components/ui/PackShot";
import { useEnquiryCart } from "@/context/EnquiryCartContext";
import CircularArrow from "@/components/ui/CircularArrow";
import FieldError from "@/components/ui/FieldError";
import { sendBatchEnquiry } from "@/lib/enquiry/actions";
import { EMPTY_ENQUIRY_STATE } from "@/lib/enquiry/schema";
import type { ProductItem } from "@/lib/content/types";

/**
 * The enquiry cart: a shortlist of SKUs and one form covering all of them.
 *
 * A thin gate around `CartDrawerBody`, for the reason written up in
 * `EnquiryModal`: this component is mounted once in the root layout, and
 * rendering `null` when the drawer is shut does not unmount it or reset its
 * hooks. With the submission state in the child, closing the drawer genuinely
 * clears it — otherwise a second visit to the cart would open onto the previous
 * enquiry's thank-you.
 */
export default function CartDrawer() {
  const { isCartOpen } = useEnquiryCart();

  if (!isCartOpen) return null;

  return <CartDrawerBody />;
}

const inputClass =
  "w-full h-9 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-[var(--b700)] aria-[invalid=true]:border-[var(--danger)]";

function CartDrawerBody() {
  const { cartItems, removeFromCart, clearCart, setIsCartOpen } = useEnquiryCart();
  const pathname = usePathname();
  const [state, formAction, pending] = useActionState(sendBatchEnquiry, EMPTY_ENQUIRY_STATE);

  const text = (name: string) => state.values?.[name] ?? "";
  const error = (name: string) => state.errors[name];

  /**
   * How many SKUs the thank-you names.
   *
   * The cart is deliberately not emptied by a successful send — the visitor
   * empties it themselves on the way out, with the one button that does both.
   * Clearing it here would blank the list behind the confirmation and leave
   * somebody with no record of what they had just asked about.
   */
  const sentCount = cartItems.length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm animate-fade-in flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl text-[var(--ink900)]">Enquiry Cart</span>
              <span className="bg-[var(--b50)] text-[var(--b900)] text-xs font-bold px-2.5 py-0.5 rounded-full">
                {cartItems.length} items
              </span>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Close cart"
              className="w-8 h-8 rounded-full bg-[var(--b50)] text-[var(--ink900)] hover:bg-[var(--b100)] flex items-center justify-center"
            >
              <svg className="w-5 h-5 stroke-current stroke-2" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Cart Item List */}
          {state.ok ? (
            <div className="py-16 text-center flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--b50)] text-[var(--color-brand-primary)] flex items-center justify-center">
                <svg className="w-7 h-7 stroke-current stroke-3 fill-none" viewBox="0 0 24 24">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3 className="text-2xl font-extrabold text-[var(--ink900)]">Batch Enquiry Sent!</h3>
              <p className="text-sm text-[var(--ink600)]">
                We have received your batch enquiry for {sentCount}{" "}
                {sentCount === 1 ? "product" : "products"}. Rates and territory availability
                will be emailed to you within 1 working day.
              </p>
              <button
                onClick={() => {
                  clearCart();
                  setIsCartOpen(false);
                }}
                className="mt-4 bg-[var(--color-brand-primary)] text-white font-bold px-6 py-2.5 rounded-full text-sm shadow-md"
              >
                Close &amp; Clear Cart
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-3">
              <svg className="w-12 h-12 stroke-[var(--ink400)] stroke-[1.5] fill-none" viewBox="0 0 24 24">
                <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
              </svg>
              <h4 className="text-base font-bold text-[var(--ink900)]">Your Enquiry Cart is Empty</h4>
              <p className="text-xs text-[var(--ink600)] max-w-xs">
                Browse products and click &ldquo;Add to Cart&rdquo; to enquire for multiple items at once.
              </p>
            </div>
          ) : (
            <div className="py-4 flex flex-col gap-3">
              {cartItems.map((item: ProductItem) => (
                <div
                  key={item.id}
                  className="bg-[var(--card-tint)] rounded-xl p-3 border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PackShot
                      url={item.imageUrl}
                      alt={item.imageAlt || item.brandName}
                      compact
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-slate-50"
                    />
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-[var(--ink900)] truncate">
                        {item.brandName}
                      </h5>
                      <p className="text-[11px] text-[var(--b900)] truncate font-medium">
                        {item.composition}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-[var(--ink400)] hover:text-red-600 p-1"
                    aria-label="Remove item"
                  >
                    <svg className="w-4 h-4 stroke-current stroke-2" viewBox="0 0 24 24" fill="none">
                      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Batch Form Footer */}
        {!state.ok && cartItems.length > 0 && (
          <form
            key={state.attempt}
            action={formAction}
            className="pt-4 border-t border-slate-100 flex flex-col gap-3"
          >
            {/*
              The shortlist itself, as one hidden input per SKU. The server
              looks each id up in the catalogue and records the brand name and
              composition from there — nothing the browser says about a product
              is stored, because these rows are the record of what somebody
              enquired about.
            */}
            {cartItems.map((item: ProductItem) => (
              <input key={item.id} type="hidden" name="productIds" value={item.id} />
            ))}
            <input type="hidden" name="sourceUrl" value={pathname} />

            <h4 className="text-sm font-bold text-[var(--ink900)]">Complete Batch Enquiry</h4>

            {state.errors.form && (
              <p
                role="alert"
                className="text-xs font-semibold text-[var(--danger)] bg-[var(--danger-bg)] border border-[var(--danger-line)] rounded-xl px-3 py-2.5"
              >
                {state.errors.form}
              </p>
            )}

            <div>
              <input
                suppressHydrationWarning
                type="text"
                name="fullName"
                required
                defaultValue={text("fullName")}
                aria-label="Your name"
                aria-invalid={error("fullName") ? "true" : undefined}
                aria-describedby={error("fullName") ? "be-name-error" : undefined}
                placeholder="Your Name *"
                className={inputClass}
              />
              <FieldError id="be-name-error" message={error("fullName")} />
            </div>

            <div>
              <input
                suppressHydrationWarning
                type="text"
                name="firmName"
                required
                defaultValue={text("firmName")}
                aria-label="Firm or agency name"
                aria-invalid={error("firmName") ? "true" : undefined}
                aria-describedby={error("firmName") ? "be-firm-error" : undefined}
                placeholder="Firm / Agency Name *"
                className={inputClass}
              />
              <FieldError id="be-firm-error" message={error("firmName")} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  suppressHydrationWarning
                  type="tel"
                  name="mobile"
                  required
                  defaultValue={text("mobile")}
                  aria-label="Mobile number"
                  aria-invalid={error("mobile") ? "true" : undefined}
                  aria-describedby={error("mobile") ? "be-mobile-error" : undefined}
                  placeholder="Mobile *"
                  className={inputClass}
                />
                <FieldError id="be-mobile-error" message={error("mobile")} />
              </div>
              <div>
                <input
                  suppressHydrationWarning
                  type="email"
                  name="email"
                  required
                  defaultValue={text("email")}
                  aria-label="Email address"
                  aria-invalid={error("email") ? "true" : undefined}
                  aria-describedby={error("email") ? "be-email-error" : undefined}
                  placeholder="Email *"
                  className={inputClass}
                />
                <FieldError id="be-email-error" message={error("email")} />
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full mt-2 inline-flex items-center justify-between bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-xs font-bold px-5 py-3 rounded-full shadow-md transition-all group disabled:opacity-60"
            >
              <span>
                {pending ? "Sending…" : `Submit Batch Enquiry (${cartItems.length} SKUs)`}
              </span>
              <CircularArrow variant="primary" size="sm" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
