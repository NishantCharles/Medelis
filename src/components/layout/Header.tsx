"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Logo from "@/components/brand/Logo";
import CircularArrow from "@/components/ui/CircularArrow";
import { useEnquiryCart } from "@/context/EnquiryCartContext";
import { ContactDetails } from "@/lib/content/types";
import type { SearchableProduct } from "@/components/search/SearchOverlay";

/**
 * Fuse.js plus the overlay is roughly 12KB gzipped that nobody needs until
 * they actually click search, so it is code-split away from the header.
 */
const SearchOverlay = dynamic(() => import("@/components/search/SearchOverlay"), {
  ssr: false,
});

const MORE_LINKS = [
  { href: "/franchise", label: "PCD Franchise" },
  { href: "/faq", label: "FAQ" },
  { href: "/disclaimer", label: "Disclaimer" },
];

interface HeaderProps {
  contact: ContactDetails;
  locality: string;
  phoneHref: string;
  /**
   * Passed in from the layout rather than hardcoded. A range that falls below
   * the published-product threshold disappears from `getRanges()`, and the nav
   * has to disappear with it — a hardcoded list would keep linking to a page
   * that is no longer built.
   */
  segments: { slug: string; title: string }[];
  /** Client-side search index. Small enough to ship inline at this SKU count. */
  searchIndex: SearchableProduct[];
}

export default function Header({
  contact,
  locality,
  phoneHref,
  segments,
  searchIndex,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSegmentOpen, setMobileSegmentOpen] = useState(false);
  const { cartItems, setIsCartOpen } = useEnquiryCart();
  const pathname = usePathname();
  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/$/, "");

  const isActive = (href: string) =>
    href === "/" ? normalizedPath === "/" : normalizedPath === href || normalizedPath.startsWith(`${href}/`);

  const navLinkClass = (active: boolean) =>
    active
      ? "text-sm font-semibold text-[var(--color-brand-primary)]"
      : "text-sm font-medium text-[var(--ink600)] hover:text-[var(--color-brand-primary)] transition-colors";

  const mobileNavLinkClass = (active: boolean) =>
    active
      ? "text-base font-semibold text-[var(--color-brand-primary)] py-2 border-b border-gray-100"
      : "text-base font-medium text-[var(--ink600)] py-2 border-b border-gray-100";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // The cart badge pulses. Anyone who has asked the OS for less motion gets none.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <>
      {/* Top Utility Bar (Hidden on Mobile for Clean Desktop/Mobile Layout) */}
      <div className="hidden sm:block bg-[var(--color-brand-primary)] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white/90 font-medium">
            <svg className="w-3.5 h-3.5 text-[var(--color-brand-accent-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>{locality}, {contact.country.toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-6 text-white/90">
            <a href={`tel:${phoneHref}`} className="hover:text-white transition-colors flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-[var(--color-brand-accent-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 3h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />
              </svg>
              <span>{contact.phone}</span>
            </a>
            <a href={`mailto:${contact.email}`} className="hover:text-white transition-colors flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-[var(--color-brand-accent-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <span>{contact.email}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-md py-3"
            : "bg-white py-4 border-b border-[var(--ink100)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Logo />

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link href="/" className={navLinkClass(isActive("/"))}>
              Home
            </Link>
            <div className="group relative">
              <Link href="/#ranges" className={`${navLinkClass(false)} inline-flex items-center gap-1`}>
                Segment
                <svg className="w-3 h-3 stroke-current stroke-2 fill-none transition-transform group-hover:rotate-180" viewBox="0 0 24 24">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </Link>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute top-full left-0 pt-3 z-50">
                <div className="bg-white rounded-2xl shadow-float p-2 min-w-[220px]">
                  {segments.map((seg) => (
                    <Link
                      key={seg.slug}
                      href={`/${seg.slug}`}
                      className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--ink600)] hover:bg-[var(--b50)] hover:text-[var(--color-brand-primary)] transition-colors"
                    >
                      {seg.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link href="/products" className={navLinkClass(isActive("/products"))}>
              Products
            </Link>
            <Link href="/about" className={navLinkClass(isActive("/about"))}>
              About Us
            </Link>
            <Link href="/why-us" className={navLinkClass(isActive("/why-us"))}>
              Why Us
            </Link>
            <Link href="/insights" className={navLinkClass(isActive("/insights"))}>
              Insights
            </Link>
            <div className="group relative">
              <button
                type="button"
                className={`${navLinkClass(
                  MORE_LINKS.some((link) => isActive(link.href)),
                )} inline-flex items-center gap-1`}
              >
                More
                <svg className="w-3 h-3 stroke-current stroke-2 fill-none transition-transform group-hover:rotate-180" viewBox="0 0 24 24">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute top-full right-0 pt-3 z-50">
                <div className="bg-white rounded-2xl shadow-float p-2 min-w-[190px]">
                  {MORE_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--ink600)] hover:bg-[var(--b50)] hover:text-[var(--color-brand-primary)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link href="/contact" className={navLinkClass(isActive("/contact"))}>
              Contact
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Search Icon */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search products by molecule or brand"
              className="w-11 h-11 rounded-full bg-[var(--b50)] text-[var(--color-brand-primary)] hover:bg-[var(--b100)] flex items-center justify-center transition-colors"
            >
              <svg className="w-4.5 h-4.5 stroke-current stroke-[2] fill-none" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path d="M16.5 16.5L21 21" />
              </svg>
            </button>

            {/* Enquiry Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label={`Enquiry Cart with ${cartItems.length} items`}
              className="relative w-11 h-11 rounded-full bg-[var(--b50)] text-[var(--color-brand-primary)] hover:bg-[var(--b100)] flex items-center justify-center transition-colors"
            >
              <svg className="w-5 h-5 stroke-current stroke-[2] fill-none" viewBox="0 0 24 24">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
              </svg>
              {cartItems.length > 0 && (
                <span
                  className={`absolute -top-1 -right-1 bg-[var(--color-brand-primary)] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white ${
                    reduceMotion ? "" : "animate-pulse"
                  }`}
                >
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* Primary Action Button */}
            <Link
              href="/#enquiry"
              className="hidden sm:inline-flex items-center gap-3 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white text-sm font-bold pl-5 pr-2 py-2 rounded-full shadow-md transition-all group"
            >
              <span>Get in Touch</span>
              <CircularArrow variant="primary" size="sm" />
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-11 h-11 rounded-full bg-[var(--b50)] text-[var(--color-brand-primary)] flex items-center justify-center"
              aria-label="Toggle Menu"
            >
              <svg className="w-5 h-5 stroke-current stroke-[2]" viewBox="0 0 24 24" fill="none">
                {mobileMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[var(--ink100)] px-4 pt-3 pb-6 flex flex-col gap-3 shadow-lg">
            <Link onClick={() => setMobileMenuOpen(false)} href="/" className={mobileNavLinkClass(isActive("/"))}>
              Home
            </Link>
            <div className="border-b border-gray-100">
              <button
                onClick={() => setMobileSegmentOpen(!mobileSegmentOpen)}
                className={`${mobileNavLinkClass(false)} border-b-0 w-full flex items-center justify-between`}
              >
                <span>Segment</span>
                <svg
                  className={`w-4 h-4 stroke-current stroke-2 fill-none transition-transform ${mobileSegmentOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 24 24"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {mobileSegmentOpen && (
                <div className="flex flex-col gap-1 pb-3 pl-3">
                  {segments.map((seg) => (
                    <Link
                      key={seg.slug}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setMobileSegmentOpen(false);
                      }}
                      href={`/${seg.slug}`}
                      className="text-sm font-medium text-[var(--ink600)] py-2"
                    >
                      {seg.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link onClick={() => setMobileMenuOpen(false)} href="/products" className={mobileNavLinkClass(isActive("/products"))}>
              Products
            </Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/about" className={mobileNavLinkClass(isActive("/about"))}>
              About Us
            </Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/why-us" className={mobileNavLinkClass(isActive("/why-us"))}>
              Why Us
            </Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/insights" className={mobileNavLinkClass(isActive("/insights"))}>
              Insights
            </Link>
            {MORE_LINKS.map((link) => (
              <Link
                key={link.href}
                onClick={() => setMobileMenuOpen(false)}
                href={link.href}
                className={mobileNavLinkClass(isActive(link.href))}
              >
                {link.label}
              </Link>
            ))}
            <Link onClick={() => setMobileMenuOpen(false)} href="/contact" className={`${mobileNavLinkClass(isActive("/contact"))} border-b-0`}>
              Contact
            </Link>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              href="/#enquiry"
              className="mt-2 w-full text-center bg-[var(--color-brand-primary)] text-white font-bold py-3 rounded-full shadow-md"
            >
              Get in Touch
            </Link>
          </div>
        )}
      </header>

      {searchOpen && (
        <SearchOverlay products={searchIndex} onClose={() => setSearchOpen(false)} />
      )}
    </>
  );
}
