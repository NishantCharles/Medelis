"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import SignOutButton from "./SignOutButton";
import { crumbsFor } from "./nav";
import { IconChevron, IconMenu } from "./icons";

interface AdminChromeProps {
  userName: string;
  userEmail: string;
  enquiryCount?: number;
  children: React.ReactNode;
}

/**
 * The whole panel shell: rail, topbar and content column.
 *
 * It is one component rather than a sidebar plus a topbar because the grid has
 * exactly two children — the rail, and a column holding the topbar above the
 * content. Rendering the topbar as a sibling of the rail put it in the wrong
 * grid cell and pushed the content onto a second row.
 *
 * It is a client component only to own the mobile drawer's open state; the
 * server layout passes its children straight through.
 */
export default function AdminChrome({
  userName,
  userEmail,
  enquiryCount,
  children,
}: AdminChromeProps) {
  const [navOpen, setNavOpen] = useState(false);
  // The trail is derived from the URL, not passed in — see `crumbsFor`.
  const crumbs = crumbsFor(usePathname());

  const initials = userName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    /*
     * `.adm-frame` is the inset app frame — on desktop it holds the viewport
     * height and `.adm-main` inside it does the scrolling. Below `lg` it is
     * inert and this is the same full-bleed, page-scrolled shell as before.
     */
    <div className="adm-frame">
      <div className="adm-shell">
        <Sidebar
          enquiryCount={enquiryCount}
          isOpen={navOpen}
          onClose={() => setNavOpen(false)}
        />

        <div className="adm-main">
          <header className="adm-topbar">
            <div className="adm-topbar-inner">
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                aria-label="Open navigation"
                className="adm-btn adm-btn-ghost adm-btn-sm adm-nav-toggle"
              >
                <IconMenu className="w-5 h-5" />
              </button>

              <nav aria-label="Breadcrumb" className="adm-crumb">
                {crumbs.map((crumb, idx) => (
                  <span key={crumb.label} className="flex items-center gap-1.5 min-w-0">
                    {idx > 0 && <IconChevron className="adm-crumb-sep w-3.5 h-3.5" />}
                    {crumb.href ? (
                      <Link href={crumb.href} className="truncate hover:text-[var(--adm-fg)]">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[var(--adm-fg)] truncate">
                        {crumb.label}
                      </span>
                    )}
                  </span>
                ))}
              </nav>

              {/* Identity sits top-right, not at the foot of the rail. */}
              <div className="adm-topbar-user">
                <span className="adm-topbar-id">
                  <span className="adm-topbar-name">{userName}</span>
                  <span className="adm-topbar-mail">{userEmail}</span>
                </span>
                <span className="adm-avatar" aria-hidden="true">
                  {initials || "A"}
                </span>
                <SignOutButton />
              </div>
            </div>
          </header>

          {/* The scrollport. Separate from `.adm-main` so the scrollbar starts
              below the top row rather than cutting through it. */}
          <div className="adm-scrollarea adm-scroll">
            <main className="adm-content">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
