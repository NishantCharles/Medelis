import Link from "next/link";

/*
 * This copy of the site is a portfolio demo: a small tab on the right edge
 * opens the admin panel's design, running on sample data in the browser.
 */
export default function DashboardButton() {
  return (
    <Link href="/admin/" className="demo-edge-tab" aria-label="Admin panel: see its design on sample data">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
      <span>Admin panel</span>
    </Link>
  );
}
