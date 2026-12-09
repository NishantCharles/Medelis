"use client";

import Link from "next/link";

/** In the demo there is no session to end: this leaves for the public site. */
export default function SignOutButton() {
  return (
    <Link href="/" title="Back to the website" aria-label="Back to the website" className="adm-signout">
      <svg
        className="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" />
        <path d="M16 17l5-5-5-5M21 12H9" />
      </svg>
    </Link>
  );
}
