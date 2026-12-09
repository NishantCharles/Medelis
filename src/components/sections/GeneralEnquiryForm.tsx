"use client";

import { useActionState } from "react";
import { usePathname } from "next/navigation";
import CircularArrow from "@/components/ui/CircularArrow";
import FieldError from "@/components/ui/FieldError";
import RequiredMark from "@/components/ui/RequiredMark";
import { sendGeneralEnquiry } from "@/lib/enquiry/actions";
import { EMPTY_ENQUIRY_STATE } from "@/lib/enquiry/schema";

/**
 * The site's general enquiry — the card in `EnquirySection`, on the homepage
 * and on `/contact`.
 *
 * Its own file rather than a second component inside the section, and not a
 * function declared during the section's render: that last one is the panel's
 * first React trap and applies identically here. A component defined during a
 * render is a new component *type* every time, so React unmounts and remounts
 * every input inside it, and a remounted uncontrolled input falls back to its
 * default — emptying fields somebody has typed into.
 *
 * The section owns the remount. `useActionState` has no reset and this band is
 * never unmounted, so "Send another inquiry" bumps a key upstairs and this
 * whole component comes back blank.
 */
export default function GeneralEnquiryForm({ onSendAnother }: { onSendAnother: () => void }) {
  const pathname = usePathname();
  const [state, formAction, pending] = useActionState(sendGeneralEnquiry, EMPTY_ENQUIRY_STATE);

  if (state.ok) {
    return (
      <div className="py-12 text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-[var(--color-brand-accent-light)] text-[var(--color-brand-accent)] flex items-center justify-center">
          <svg className="w-8 h-8 stroke-current stroke-3 fill-none" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="text-2xl font-extrabold text-[var(--ink900)]">Enquiry Submitted!</h3>
        <p className="text-sm text-[var(--ink600)] max-w-sm">
          Thank you. Our regional pharmaceutical coordinator will review your requirements and
          reply with rates within 1 working day.
        </p>
        <button
          onClick={onSendAnother}
          className="mt-4 text-xs font-bold text-[var(--color-brand-accent)] underline"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  /*
   * Echoed back by the action so a refusal over one field does not clear the
   * rest: React resets an uncontrolled form once its action completes, and the
   * form is keyed on `attempt` so a rejection rebuilds the DOM from the echo.
   */
  const text = (name: string) => state.values?.[name] ?? "";
  const error = (name: string) => state.errors[name];

  return (
    <form key={state.attempt} action={formAction} className="flex flex-col gap-4">
      {/* Not typed by anyone: how the panel attributes the lead to a page. */}
      <input type="hidden" name="sourceUrl" value={pathname} />

      <h3 className="text-xl font-extrabold text-[var(--ink900)] mb-1">
        Send Commercial Enquiry
      </h3>

      {state.errors.form && (
        <p
          role="alert"
          className="text-xs font-semibold text-[var(--danger)] bg-[var(--danger-bg)] border border-[var(--danger-line)] rounded-xl px-4 py-3"
        >
          {state.errors.form}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="ge-name">Your Name<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="ge-name"
            name="fullName"
            type="text"
            required
            defaultValue={text("fullName")}
            aria-invalid={error("fullName") ? "true" : undefined}
            aria-describedby={error("fullName") ? "ge-name-error" : undefined}
            placeholder="e.g. Rajesh Kumar"
            className={inputClass}
          />
          <FieldError id="ge-name-error" message={error("fullName")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="ge-firm">Firm / Agency Name<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="ge-firm"
            name="firmName"
            type="text"
            required
            defaultValue={text("firmName")}
            aria-invalid={error("firmName") ? "true" : undefined}
            aria-describedby={error("firmName") ? "ge-firm-error" : undefined}
            placeholder="e.g. Med Pharma Stockists"
            className={inputClass}
          />
          <FieldError id="ge-firm-error" message={error("firmName")} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="ge-mobile">Mobile Number<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="ge-mobile"
            name="mobile"
            type="tel"
            required
            defaultValue={text("mobile")}
            aria-invalid={error("mobile") ? "true" : undefined}
            aria-describedby={error("mobile") ? "ge-mobile-error" : undefined}
            placeholder="+91 98290 00000"
            className={inputClass}
          />
          <FieldError id="ge-mobile-error" message={error("mobile")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="ge-email">Email Address<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="ge-email"
            name="email"
            type="email"
            required
            defaultValue={text("email")}
            aria-invalid={error("email") ? "true" : undefined}
            aria-describedby={error("email") ? "ge-email-error" : undefined}
            placeholder="info@yourfirm.com"
            className={inputClass}
          />
          <FieldError id="ge-email-error" message={error("email")} />
        </div>
      </div>

      {/*
        Two fields where "City and State" was one. The columns behind them are
        separate and the inbox filters and sorts on the city, so a single box
        collecting "Bangalore, Karnataka" is one string somebody has to guess
        apart later — and guess wrongly for anyone who writes their district
        first.
      */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="ge-city">City<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="ge-city"
            name="city"
            type="text"
            required
            defaultValue={text("city")}
            aria-invalid={error("city") ? "true" : undefined}
            aria-describedby={error("city") ? "ge-city-error" : undefined}
            placeholder="e.g. Bangalore"
            className={inputClass}
          />
          <FieldError id="ge-city-error" message={error("city")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="ge-state">State<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="ge-state"
            name="state"
            type="text"
            required
            defaultValue={text("state")}
            aria-invalid={error("state") ? "true" : undefined}
            aria-describedby={error("state") ? "ge-state-error" : undefined}
            placeholder="e.g. Karnataka"
            className={inputClass}
          />
          <FieldError id="ge-state-error" message={error("state")} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="ge-message">Molecules / Segments Required<RequiredMark /></label>
        <textarea
          suppressHydrationWarning
          id="ge-message"
          name="message"
          rows={3}
          required
          defaultValue={text("message")}
          aria-invalid={error("message") ? "true" : undefined}
          aria-describedby={error("message") ? "ge-message-error" : undefined}
          placeholder="List the molecules, strengths, or therapeutic ranges you are looking for..."
          className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-[var(--color-brand-accent)] focus:ring-2 focus:ring-[var(--color-brand-accent)]/20 aria-[invalid=true]:border-[var(--danger)]"
        />
        <FieldError id="ge-message-error" message={error("message")} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full mt-2 inline-flex items-center justify-between bg-[var(--color-brand-accent)] hover:bg-[var(--color-brand-accent-hover)] text-white text-base font-bold px-6 py-3.5 rounded-full shadow-md transition-all group disabled:opacity-60"
      >
        <span>{pending ? "Sending…" : "Submit Enquiry"}</span>
        <CircularArrow variant="primary" size="md" />
      </button>

      <p className="text-[11px] text-[var(--ink400)] text-center mt-1">
        We reply within one working day.
      </p>
    </form>
  );
}

const labelClass = "block text-xs font-bold text-[var(--ink700)] mb-1";
const inputClass =
  "w-full h-11 rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-[var(--color-brand-accent)] focus:ring-2 focus:ring-[var(--color-brand-accent)]/20 aria-[invalid=true]:border-[var(--danger)]";
