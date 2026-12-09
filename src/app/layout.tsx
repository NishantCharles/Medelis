import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { IS_PRODUCTION_SITE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * The root layout carries only what genuinely applies to every route: the
 * document, the fonts, and the site-wide metadata defaults.
 *
 * The public site's chrome — header, footer, enquiry cart, modals — moved into
 * `(public)/layout.tsx` when the admin panel arrived, because the panel must
 * not render the marketing header around itself. Route groups do not affect
 * URLs, so every public path is unchanged.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Pharmaceutical Marketing & Distribution India`,
    // Pages set their own name; the brand is appended once, here.
    template: `%s | ${SITE_NAME}`,
  },
  description:
    // No range count here: this default also covers the panel, which must not
    // query the catalogue to build its <head>, and a typed "6" goes stale.
    "Pharmaceutical product catalogue for Indian distributors, stockists, and PCD partners. Search by molecule and composition across every therapeutic range.",
  keywords: [
    "pharmaceutical distributor India",
    "PCD pharma franchise",
    "medicine catalogue",
    "therapeutic ranges",
    "pharma stockist",
    "Medelis Healthcare",
  ],
  // Only the live site is indexable. A preview must never compete with it.
  robots: IS_PRODUCTION_SITE
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
  icons: {
    icon: `${basePath}/icon.png`,
    shortcut: `${basePath}/icon.png`,
    apple: `${basePath}/apple-icon.png`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // `data-scroll-behavior` is what Next reads to keep disabling smooth
    // scrolling during route transitions; without it the dev overlay flags a
    // forward-compatibility warning.
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth">
      {/*
        `suppressHydrationWarning` is here for browser extensions, not for our
        own markup.

        Extensions inject attributes onto `<body>` before React hydrates —
        ColorZilla's `cz-shortcut-listen`, and the same class of thing from
        password managers and grammar checkers. React sees an attribute the
        server never sent and reports a hydration mismatch the app cannot
        cause and cannot prevent.

        It suppresses **one level only**: this element's own attributes. A real
        mismatch anywhere inside the tree still reports normally, which is why
        this is the right tool rather than a blanket mute. Same reason the
        public forms carry it on their inputs.
      */}
      <body
        suppressHydrationWarning
        className={`${jakarta.variable} ${geistMono.variable} antialiased bg-[var(--canvas)] text-[var(--ink600)] min-h-screen flex flex-col`}
      >
        {children}
      </body>
    </html>
  );
}
