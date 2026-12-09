import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { formatLocality, getContact, getRanges, toDialable } from "@/lib/content";

export default async function Footer() {
  const [contact, ranges] = await Promise.all([getContact(), getRanges()]);

  return (
    <footer className="bg-[var(--color-brand-dark)] text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Blurb */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Logo variant="dark" />
            {/*
              The range count is derived, never written out. It said "Six" —
              correct at launch, wrong the moment the panel added a seventh, and
              wrong on every page of the site at once because this footer is in
              the layout. `getRanges()` already applies the hide rule, so this
              counts the ranges a visitor can actually open, not the rows in the
              table. The clause drops entirely at zero rather than claiming "0
              therapeutic ranges".
            */}
            <p className="text-white/80 text-sm leading-relaxed max-w-sm mt-2">
              Pharmaceutical marketing and distribution
              {ranges.length > 0 && (
                <>
                  . {ranges.length} therapeutic {ranges.length === 1 ? "range" : "ranges"}
                </>
              )}
              , supplied to distributors, stockists and PCD partners across India.
            </p>
            {/* Newsletter input */}
            <div className="mt-4 flex items-center gap-2 max-w-sm">
              <input
                suppressHydrationWarning
                type="email"
                placeholder="Enter your email"
                className="bg-white/10 text-white placeholder-white/50 text-sm rounded-full px-4 py-2.5 outline-none flex-1 border border-white/15 focus:border-[var(--color-brand-accent)]"
              />
              <button
                aria-label="Subscribe"
                className="w-10 h-10 rounded-full bg-[var(--color-brand-accent)] hover:bg-[var(--color-brand-accent-hover)] text-white flex items-center justify-center flex-shrink-0 transition-colors"
              >
                <svg className="w-4 h-4 stroke-current stroke-2 fill-none" viewBox="0 0 14 14">
                  <path d="M3.5 10.5l7-7M5 3.5h5.5V9" />
                </svg>
              </button>
            </div>
          </div>

          {/* Col 2: Products */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--color-brand-accent-light)]">Products</h4>
            {/* Read from the loader, so a range hidden by product count stops
                being linked here too. */}
            <ul className="flex flex-col gap-2 text-sm text-white/80">
              {ranges.map((range) => (
                <li key={range.slug}>
                  <Link href={`/${range.slug}`} className="hover:text-white transition-colors">
                    {range.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Company */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--color-brand-accent-light)]">Company</h4>
            <ul className="flex flex-col gap-2 text-sm text-white/80">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/why-us" className="hover:text-white transition-colors">Why Choose Us</Link></li>
              <li><Link href="/franchise" className="hover:text-white transition-colors">PCD Franchise</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/insights" className="hover:text-white transition-colors">Insights</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--color-brand-accent-light)]">Contact</h4>
            <div className="text-sm font-bold text-white">Medelis Healthcare</div>

            <div className="flex items-start gap-3">
              <svg className="w-4 h-4 text-[var(--color-brand-accent-light)] flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span className="text-xs text-white/80 leading-relaxed">
                {contact.address}, {formatLocality(contact)}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <svg className="w-4 h-4 text-[var(--color-brand-accent-light)] flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 3h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />
              </svg>
              <div className="flex flex-col gap-1 font-mono text-xs text-white/80">
                <a href={`tel:${toDialable(contact.phone)}`} className="hover:text-white transition-colors">
                  {contact.phone}
                </a>
                <a href={`tel:${toDialable(contact.whatsapp)}`} className="hover:text-white transition-colors">
                  {contact.whatsapp}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <svg className="w-4 h-4 text-[var(--color-brand-accent-light)] flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <a
                href={`mailto:${contact.emailSales || contact.email}`}
                className="text-xs text-white/80 hover:text-white transition-colors break-all"
              >
                {contact.emailSales || contact.email}
              </a>
            </div>
          </div>
        </div>

        {/* Legal Bar */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60 border-b border-white/10">
          <span>© 2026 Medelis Healthcare. All rights reserved.</span>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <span>&middot;</span>
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms and Conditions</Link>
            <span>&middot;</span>
            <Link href="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link>
            <span>&middot;</span>
            <Link href="/return-policy" className="hover:text-white transition-colors">Return Policy</Link>
            <span>&middot;</span>
            <Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link>
          </div>
        </div>

        {/* Rx Disclaimer */}
        <p className="pt-6 text-[11.5px] text-white/50 leading-relaxed max-w-4xl">
          Information on this site is intended for distributors, stockists and healthcare professionals. It is not medical advice and not an advertisement for any prescription medicine. Prescription products are to be dispensed only against a registered medical practitioner&apos;s prescription.
        </p>
      </div>
    </footer>
  );
}
