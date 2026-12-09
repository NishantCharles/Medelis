"use client";

import { useActionState, useState } from "react";
import { usePathname } from "next/navigation";
import CircularArrow from "@/components/ui/CircularArrow";
import FieldError from "@/components/ui/FieldError";
import RequiredMark from "@/components/ui/RequiredMark";
import { sendFranchiseApplication } from "@/lib/enquiry/actions";
import { EMPTY_ENQUIRY_STATE } from "@/lib/enquiry/schema";
import { RangeItem } from "@/lib/content/types";

interface FranchiseApplicationFormProps {
  ranges: RangeItem[];
}

/**
 * The PCD franchise application. Its fields follow docs §8.5, and it is a
 * separate form from the product enquiry on purpose: a distributor lead and a
 * stock lead have to be distinguishable in the panel. It posts as
 * `enquiry_type: "franchise"`, and the four fields no other form collects go to
 * `enquiry_franchise_details`.
 *
 * A thin wrapper around the form itself, so that "Submit another application"
 * can remount it: `useActionState` has no reset, and this form sits on a page
 * that is never unmounted.
 */
export default function FranchiseApplicationForm({ ranges }: FranchiseApplicationFormProps) {
  const [formKey, setFormKey] = useState(0);

  return (
    <ApplicationForm
      key={formKey}
      ranges={ranges}
      onSendAnother={() => setFormKey((current) => current + 1)}
    />
  );
}

const inputClass =
  "w-full h-11 rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-[var(--color-brand-accent)] focus:ring-2 focus:ring-[var(--color-brand-accent)]/20 aria-[invalid=true]:border-[var(--danger)]";
const labelClass = "block text-xs font-bold text-[var(--ink700)] mb-1";

/**
 * At module scope, never declared inside the component above — a component
 * defined during a render is a new type on every render, and React remounts
 * every uncontrolled input inside it back to its default.
 */
function ApplicationForm({
  ranges,
  onSendAnother,
}: FranchiseApplicationFormProps & { onSendAnother: () => void }) {
  const pathname = usePathname();
  const [state, formAction, pending] = useActionState(
    sendFranchiseApplication,
    EMPTY_ENQUIRY_STATE,
  );

  /**
   * The ticked ranges, in React state rather than left to the DOM.
   *
   * This is the panel's third React trap: the reset React performs when an
   * action completes clears `checked` without telling React, so ticks made
   * before a refusal would come back visually empty while still being sent.
   * Held here and re-rendered from state, they survive a rejection — which is
   * the whole reason the form echoes anything back at all.
   */
  const [ticked, setTicked] = useState<string[]>([]);

  if (state.ok) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-[var(--color-brand-accent-light)] text-[var(--color-brand-accent)] flex items-center justify-center">
          <svg className="w-8 h-8 stroke-current stroke-3 fill-none" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="text-2xl font-extrabold text-[var(--ink900)]">Application Received</h2>
        <p className="text-sm text-[var(--ink600)] max-w-sm">
          We will check territory availability for your district and come back with the product
          allocations we can offer, within one working day.
        </p>
        <button
          onClick={onSendAnother}
          className="mt-2 text-xs font-bold text-[var(--color-brand-accent)] underline"
        >
          Submit another application
        </button>
      </div>
    );
  }

  const text = (name: string) => state.values?.[name] ?? "";
  const error = (name: string) => state.errors[name];

  return (
    <form
      key={state.attempt}
      action={formAction}
      className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 flex flex-col gap-4"
    >
      <input type="hidden" name="sourceUrl" value={pathname} />

      <div>
        <h2 className="text-xl font-extrabold text-[var(--ink900)]">Apply for a Territory</h2>
        <p className="text-xs text-[var(--ink600)] mt-1">
          Tell us your district and current network. Nothing is committed by applying.
        </p>
      </div>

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
          <label className={labelClass} htmlFor="fa-name">Your Name<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="fa-name"
            name="fullName"
            type="text"
            required
            defaultValue={text("fullName")}
            aria-invalid={error("fullName") ? "true" : undefined}
            aria-describedby={error("fullName") ? "fa-name-error" : undefined}
            placeholder="e.g. Rajesh Kumar"
            className={inputClass}
          />
          <FieldError id="fa-name-error" message={error("fullName")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="fa-firm">Firm / Agency Name<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="fa-firm"
            name="firmName"
            type="text"
            required
            defaultValue={text("firmName")}
            aria-invalid={error("firmName") ? "true" : undefined}
            aria-describedby={error("firmName") ? "fa-firm-error" : undefined}
            placeholder="e.g. Med Pharma Distributors"
            className={inputClass}
          />
          <FieldError id="fa-firm-error" message={error("firmName")} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="fa-mobile">Mobile Number<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="fa-mobile"
            name="mobile"
            type="tel"
            required
            defaultValue={text("mobile")}
            aria-invalid={error("mobile") ? "true" : undefined}
            aria-describedby={error("mobile") ? "fa-mobile-error" : undefined}
            placeholder="+91 98290 00000"
            className={inputClass}
          />
          <FieldError id="fa-mobile-error" message={error("mobile")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="fa-email">Email Address<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="fa-email"
            name="email"
            type="email"
            required
            defaultValue={text("email")}
            aria-invalid={error("email") ? "true" : undefined}
            aria-describedby={error("email") ? "fa-email-error" : undefined}
            placeholder="info@yourfirm.com"
            className={inputClass}
          />
          <FieldError id="fa-email-error" message={error("email")} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="fa-district">District<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="fa-district"
            name="district"
            type="text"
            required
            defaultValue={text("district")}
            aria-invalid={error("district") ? "true" : undefined}
            aria-describedby={error("district") ? "fa-district-error" : undefined}
            placeholder="e.g. Bengaluru Urban"
            className={inputClass}
          />
          <FieldError id="fa-district-error" message={error("district")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="fa-state">State<RequiredMark /></label>
          <input
            suppressHydrationWarning
            id="fa-state"
            name="state"
            type="text"
            required
            defaultValue={text("state")}
            aria-invalid={error("state") ? "true" : undefined}
            aria-describedby={error("state") ? "fa-state-error" : undefined}
            placeholder="e.g. Karnataka"
            className={inputClass}
          />
          <FieldError id="fa-state-error" message={error("state")} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="fa-business">Current Business</label>
        <input
          suppressHydrationWarning
          id="fa-business"
          name="currentBusiness"
          type="text"
          defaultValue={text("currentBusiness")}
          aria-invalid={error("currentBusiness") ? "true" : undefined}
          aria-describedby={error("currentBusiness") ? "fa-business-error" : undefined}
          placeholder="e.g. Stockist, retail chemist, distribution"
          className={inputClass}
        />
        <FieldError id="fa-business-error" message={error("currentBusiness")} />
      </div>

      <div>
        <label className={labelClass} htmlFor="fa-experience">Years in the Trade</label>
        <select
          suppressHydrationWarning
          id="fa-experience"
          name="experience"
          className={`${inputClass} bg-white`}
          defaultValue={text("experience")}
        >
          <option value="" disabled>Select</option>
          <option value="new">New to pharma distribution</option>
          <option value="1-3">1 to 3 years</option>
          <option value="3-10">3 to 10 years</option>
          <option value="10+">More than 10 years</option>
        </select>
      </div>

      <fieldset>
        <legend className={labelClass}>Ranges of Interest</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
          {ranges.map((range) => (
            <label
              key={range.slug}
              className="flex items-center gap-2.5 text-xs font-medium text-[var(--ink700)] bg-[var(--canvas)] border border-slate-200 rounded-xl px-3 py-2.5 cursor-pointer hover:border-[var(--color-brand-accent)] transition-colors"
            >
              <input
                suppressHydrationWarning
                type="checkbox"
                name="rangesOfInterest"
                value={range.slug}
                checked={ticked.includes(range.slug)}
                onChange={(event) =>
                  setTicked((current) =>
                    event.target.checked
                      ? [...current, range.slug]
                      : current.filter((slug) => slug !== range.slug),
                  )
                }
                className="w-4 h-4 accent-[var(--color-brand-primary)]"
              />
              <span>{range.title}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className={labelClass} htmlFor="fa-message">Anything Else</label>
        <textarea
          suppressHydrationWarning
          id="fa-message"
          name="message"
          rows={3}
          defaultValue={text("message")}
          aria-invalid={error("message") ? "true" : undefined}
          aria-describedby={error("message") ? "fa-message-error" : undefined}
          placeholder="Existing network, godown capacity, territories you already cover..."
          className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-[var(--color-brand-accent)] focus:ring-2 focus:ring-[var(--color-brand-accent)]/20 aria-[invalid=true]:border-[var(--danger)]"
        />
        <FieldError id="fa-message-error" message={error("message")} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full mt-2 inline-flex items-center justify-between bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-base font-bold px-6 py-3.5 rounded-full shadow-md transition-all group disabled:opacity-60"
      >
        <span>{pending ? "Sending…" : "Submit Application"}</span>
        <CircularArrow variant="primary" size="md" />
      </button>

      <p className="text-[11px] text-[var(--ink400)] text-center">
        We reply within one working day.
      </p>
    </form>
  );
}
