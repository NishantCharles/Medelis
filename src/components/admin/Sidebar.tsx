"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav";
import { IconClose } from "./icons";
import { getAssetUrl } from "@/utils/assets";

interface SidebarProps {
  /** Unread enquiry count, shown as a nav badge. Hidden at zero. */
  enquiryCount?: number;
  /** Mobile drawer control. Ignored on desktop, where the rail is always in view. */
  isOpen?: boolean;
  onClose?: () => void;
}

/**
 * The panel's navigation rail.
 *
 * A client component because it needs `usePathname()` for the active state —
 * knowing where you are is the single most useful thing a sidebar does, and
 * the first version had no active state at all.
 */
export default function Sidebar({
  enquiryCount = 0,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const normalised = pathname === "/admin" ? "/admin" : pathname.replace(/\/$/, "");

  /**
   * Whether the nav has content scrolled out of view above or below.
   *
   * The rail overflows on short viewports, and without an edge fade the list
   * just looks truncated — a thin scrollbar alone was not enough of a signal.
   */
  const navRef = useRef<HTMLElement>(null);
  const [overflow, setOverflow] = useState({ top: false, bottom: false });

  const measure = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setOverflow({
      top: el.scrollTop > 2,
      // A 2px slack stops a fractional scrollHeight from showing a fade at rest.
      bottom: max > 2 && el.scrollTop < max - 2,
    });
  }, []);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    measure();
    el.addEventListener("scroll", measure, { passive: true });

    // The nav's height changes with the window, not just with its content.
    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  const isActive = (href: string) =>
    href === "/admin" ? normalised === "/admin" : normalised.startsWith(href);

  return (
    <>
      {/* Scrim, mobile only. */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="adm-scrim"
        />
      )}

      {/* `data-open` rather than a translate utility: positioning belongs to
          `admin.css`, which handles the mobile-drawer / desktop-column switch
          without a specificity fight. */}
      <aside className="adm-sidebar" data-open={isOpen ? "true" : "false"}>
        <div className="adm-brand">
          <span className="adm-brand-mark">M</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-white leading-tight truncate">
              Medelis Healthcare
            </span>
            <span className="block text-[10.5px] text-[var(--adm-on-nav-3)] leading-tight">
              Admin panel
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden text-[var(--adm-on-nav-2)] hover:text-white"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        <div
          className="adm-nav-wrap"
          data-overflow-top={overflow.top ? "true" : "false"}
          data-overflow-bottom={overflow.bottom ? "true" : "false"}
        >
          <nav ref={navRef} className="adm-nav adm-scroll-dark" aria-label="Panel sections">
            {NAV.map((group) => (
              <div key={group.label} className="adm-nav-group">
                <p className="adm-nav-label">{group.label}</p>
                <ul className="adm-nav-list">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    if (!item.href) {
                      return (
                        <li key={item.label}>
                          <span className="adm-nav-soon">
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon />
                              <span className="truncate">{item.label}</span>
                            </span>
                            <span className="adm-nav-tag">soon</span>
                          </span>
                        </li>
                      );
                    }

                    const active = isActive(item.href);

                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className="adm-nav-link"
                        >
                          <Icon />
                          <span className="truncate">{item.label}</span>
                          {item.label === "Enquiries" && enquiryCount > 0 && (
                            <span className="adm-nav-count">{enquiryCount}</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

          </nav>
        </div>

        {/*
          The foot of the rail. "View website" was a nav row in a group of one,
          which is the weakest thing it could have been — it is the only link
          here that leaves the panel, so it gets a card and a circular arrow
          rather than a fourteenth identical row.
        */}
        <div className="adm-rail-cta">
          <span className="adm-rail-cta-go" aria-hidden="true">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 10.5l7-7M5 3.5h5.5V9" />
            </svg>
          </span>
          <a
            href={getAssetUrl("/")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="adm-rail-cta-link"
          >
            <span className="adm-rail-cta-title">View the website</span>
          </a>
          <span className="adm-rail-cta-note">Opens in a new tab</span>
        </div>
      </aside>
    </>
  );
}
