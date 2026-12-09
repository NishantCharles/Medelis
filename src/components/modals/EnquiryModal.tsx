"use client";

import React, { useActionState } from "react";
import { usePathname } from "next/navigation";
import { useEnquiryCart } from "@/context/EnquiryCartContext";
import CircularArrow from "@/components/ui/CircularArrow";
import FieldError from "@/components/ui/FieldError";
import RequiredMark from "@/components/ui/RequiredMark";
import { sendProductEnquiry } from "@/lib/enquiry/actions";
import { EMPTY_ENQUIRY_STATE } from "@/lib/enquiry/schema";
import type { ProductItem } from "@/lib/content/types";

/**
 * "Enquire about this product", from a product page or a catalogue card.
 *
 * The form is a **child component** rather than the body of this one, and that
 * is load-bearing: this component is mounted once in the root layout and
 * renders `null` when no product is active. Returning `null` does not unmount
 * anything, so its hooks keep their state — with `useActionState` here, a
 * visitor who sent an enquiry and then opened the modal on a second product
 * would be shown the first product's thank-you and no form at all. Rendered as
 * a child, the whole subtree is unmounted on close and comes back fresh.
 */
export default function EnquiryModal() {
  const { activeEnquiryProduct, closeEnquiryModal } = useEnquiryCart();

  if (!activeEnquiryProduct) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative border border-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={closeEnquiryModal}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[var(--b50)] text-[var(--ink900)] hover:bg-[var(--b100)] flex items-center justify-center transition-colors"
          aria-label="Close modal"
        >
          <svg className="w-5 h-5 stroke-current stroke-2" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <ProductEnquiryForm product={activeEnquiryProduct} onClose={closeEnquiryModal} />
      </div>
    </div>
  );
}

const labelClass = "block text-xs font-bold text-[var(--ink700)] mb-1";
const inputClass =
  "w-full h-10 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-[var(--b700)] aria-[invalid=true]:border-[var(--danger)]";

/**
 * At module scope, never inside the component above.
 *
 * The panel's first React trap, and it applies identically here: a component
 * defined during a render is a new component *type* every time, so React
 * unmounts and remounts every input inside it — and a remounted uncontrolled
 * input silently falls back to its default, emptying fields somebody has typed
 * into.
 */
function ProductEnquiryForm({
  product,
  onClose,
}: {
  product: ProductItem;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [state, formAction, pending] = useActionState(sendProductEnquiry, EMPTY_ENQUIRY_STATE);

  if (state.ok) {
    return (
      <div className="py-8 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[var(--b50)] text-[var(--color-brand-primary)] flex items-center justify-center">
          <svg className="w-7 h-7 stroke-current stroke-3 fill-none" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="text-2xl font-extrabold text-[var(--ink900)]">Enquiry Sent!</h3>
        <p className="text-sm text-[var(--ink600)]">
          Your enquiry for{" "}
          <strong className="text-[var(--ink900)]">{product.brandName}</strong> has been
          logged. Our commercial coordinator will contact you with batch rates within 1
          working day.
        </p>
        <button
          onClick={onClose}
          className="mt-4 bg-[var(--color-brand-primary)] text-white font-bold px-6 py-2.5 rounded-full text-sm shadow-md"
        >
          Close Window
        </button>
      </div>
    );
  }

  /**
   * The submitted values, echoed back by the action.
   *
   * React resets an uncontrolled form once its action completes, so without
   * this a refusal over one field would clear every other one — the panel's
   * second React trap. The form is keyed on `state.attempt` so a rejection
   * remounts it and the DOM is rebuilt from the echo rather than from whatever
   * the reset left behind.
   */
  const text = (name: string) => state.values?.[name] ?? "";
  const error = (name: string) => state.errors[name];

  return (
    <form key={state.attempt} action={formAction} className="flex flex-col gap-4">
      {/* Neither is typed by anyone: the product is what the modal was opened
          on, and the path is how the panel attributes the lead. */}
      <input type="hidden" name="productIds" value={product.id} />
      <input type="hidden" name="sourceUrl" value={pathname} />

      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--b900)] bg-[var(--b50)] px-2.5 py-1 rounded-full">
          Product Enquiry
        </span>
        <h3 className="text-xl font-extrabold text-[var(--ink900)] mt-2">
          Enquire for {product.brandName}
        </h3>
        <p className="text-xs text-[var(--b900)] bg-[var(--b50)] p-2.5 rounded-lg font-medium mt-2">
          <strong>Active Composition:</strong> {product.composition}
        </p>
      </div>

      {state.errors.form && (
        <p
          role="alert"
          className="text-xs font-semibold text-[var(--danger)] bg-[var(--danger-bg)] border border-[var(--danger-line)] rounded-xl px-3 py-2.5"
        >
          {state.errors.form}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
        <div>
          <label className={labelClass} htmlFor="pe-name">Your Name<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="pe-name"
            name="fullName"
            type="text"
            required
            defaultValue={text("fullName")}
            aria-invalid={error("fullName") ? "true" : undefined}
            aria-describedby={error("fullName") ? "pe-name-error" : undefined}
            placeholder="e.g. Rajesh Kumar"
            className={inputClass}
          />
          <FieldError id="pe-name-error" message={error("fullName")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="pe-firm">Firm Name<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="pe-firm"
            name="firmName"
            type="text"
            required
            defaultValue={text("firmName")}
            aria-invalid={error("firmName") ? "true" : undefined}
            aria-describedby={error("firmName") ? "pe-firm-error" : undefined}
            placeholder="e.g. Med Pharma"
            className={inputClass}
          />
          <FieldError id="pe-firm-error" message={error("firmName")} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="pe-mobile">Mobile Number<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="pe-mobile"
            name="mobile"
            type="tel"
            required
            defaultValue={text("mobile")}
            aria-invalid={error("mobile") ? "true" : undefined}
            aria-describedby={error("mobile") ? "pe-mobile-error" : undefined}
            placeholder="+91 98290 00000"
            className={inputClass}
          />
          <FieldError id="pe-mobile-error" message={error("mobile")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="pe-email">Email Address<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="pe-email"
            name="email"
            type="email"
            required
            defaultValue={text("email")}
            aria-invalid={error("email") ? "true" : undefined}
            aria-describedby={error("email") ? "pe-email-error" : undefined}
            placeholder="info@yourfirm.com"
            className={inputClass}
          />
          <FieldError id="pe-email-error" message={error("email")} />
        </div>
      </div>

      {/*
        Two fields where there was one. The column pair behind this is `city`
        and `state`, and the inbox filters and sorts on them — "Bangalore,
        Karnataka" typed into a single box is one string that has to be guessed
        apart later, and guessed wrongly for anyone who writes their district
        first.
      */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="pe-city">City<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="pe-city"
            name="city"
            type="text"
            required
            defaultValue={text("city")}
            aria-invalid={error("city") ? "true" : undefined}
            aria-describedby={error("city") ? "pe-city-error" : undefined}
            placeholder="e.g. Bangalore"
            className={inputClass}
          />
          <FieldError id="pe-city-error" message={error("city")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="pe-state">State<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="pe-state"
            name="state"
            type="text"
            required
            defaultValue={text("state")}
            aria-invalid={error("state") ? "true" : undefined}
            aria-describedby={error("state") ? "pe-state-error" : undefined}
            placeholder="e.g. Karnataka"
            className={inputClass}
          />
          <FieldError id="pe-state-error" message={error("state")} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="pe-message">
          Quantity / Additional Requirements
        </label>
        <textarea
          suppressHydrationWarning
          id="pe-message"
          name="message"
          rows={2}
          defaultValue={text("message")}
          aria-invalid={error("message") ? "true" : undefined}
          aria-describedby={error("message") ? "pe-message-error" : undefined}
          placeholder="Specify target batch quantities or territory notes..."
          className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-[var(--b700)] aria-[invalid=true]:border-[var(--danger)]"
        />
        <FieldError id="pe-message-error" message={error("message")} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full mt-2 inline-flex items-center justify-between bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold px-6 py-3 rounded-full shadow-md transition-all group disabled:opacity-60"
      >
        <span>{pending ? "Sending…" : "Submit Product Enquiry"}</span>
        <CircularArrow variant="primary" size="sm" />
      </button>
    </form>
  );
}
