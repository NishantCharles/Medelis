/**
 * A product's pack shot, or the placeholder that stands in when there is none.
 *
 * A shared primitive rather than seven inline `<img>` tags, because a product
 * with no uploaded image is a normal record — most of the catalogue will be
 * minimally filled — and the seven places a product appears have to agree about
 * what that looks like. They did not: the loader used to hand every imageless
 * product `/images/pack1.png`, so a record with no picture wore **another
 * medicine's pack**, identically and convincingly, everywhere. In a medical
 * catalogue that is a misidentified product, not a cosmetic gap, so the loader
 * now reports the truth (`imageUrl` is `undefined`) and this says so on screen.
 *
 * The caller's `className` is applied verbatim to whichever element renders, so
 * the placeholder fills exactly the box the image would have — every call site
 * already has a fixed-ratio tray around it and nothing about the surrounding
 * layout changes. `object-cover` is inert on a `<div>`, which is why the same
 * string can be passed through untouched.
 */
export default function PackShot({
  url,
  alt,
  className = "",
  compact = false,
}: {
  /** The stored pack shot. Absent is the case this component exists for. */
  url?: string;
  /** Alt text for the image. `""` marks it decorative beside a visible label. */
  alt: string;
  /** The classes the `<img>` carries. The placeholder wears the same ones. */
  className?: string;
  /**
   * Drops the caption. A 48px thumbnail cannot show four legible words, and the
   * brand name is already printed next to it, so the icon carries the meaning
   * and the label moves to `aria-label`.
   */
  compact?: boolean;
}) {
  if (url) {
    return <img src={url} alt={alt} className={className} />;
  }

  // Decorative at the call site stays decorative here: the search result and
  // the cart row both print the brand name beside this, so announcing a missing
  // picture as well is noise a screen reader user has to listen past.
  const decorative = alt === "";

  return (
    <div
      className={`${className} flex flex-col items-center justify-center gap-1.5 text-center text-[var(--ink600)]`}
      {...(decorative
        ? { "aria-hidden": true }
        : compact
          ? { role: "img", "aria-label": "No image available" }
          : {})}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`${compact ? "w-5 h-5" : "w-7 h-7"} fill-none stroke-[var(--ink400)] stroke-[1.5]`}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <circle cx="8.5" cy="9.5" r="1.5" />
        <path d="M3.5 16.5l4.5-4 3 2.5" />
        <path d="M4 20L20 4" />
      </svg>
      {!compact && (
        <span className="text-[11px] font-semibold uppercase tracking-wider leading-tight px-2">
          No Image Available
        </span>
      )}
    </div>
  );
}
