import { ClientLogo } from "@/lib/content/types";

interface ClientLogosProps {
  logos: ClientLogo[];
}

/**
 * A logo wall, hidden while empty. Logos need usable files from the client and
 * permission to display a customer's mark, so this ships unpopulated.
 *
 * Deliberately not a marquee: a row of stockist logos is a credibility signal
 * that people read, and moving it makes it harder to read for no gain.
 */
export default function ClientLogos({ logos }: ClientLogosProps) {
  if (logos.length === 0) return null;

  return (
    <section id="customers" className="py-14 bg-[var(--canvas)] border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--ink400)] text-center mb-8">
          Trusted by distributors and stockists across India
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8 sm:gap-x-14">
          {logos.map((logo) => {
            const image = (
              <img
                src={logo.logoUrl}
                alt={logo.name}
                /*
                 * Height-led with a **width cap**, and the cap is load-bearing
                 * now that the panel can add these. `h-8 w-auto` alone scales
                 * a banner-shaped file to its own aspect ratio — a 1600x100
                 * mark renders 32px tall and 512px wide, which overflows this
                 * row at 390px and puts a horizontal scrollbar on the page.
                 * `object-contain` inside the capped box letterboxes such a
                 * mark instead of cropping or distorting it.
                 *
                 * Greyscale at rest keeps a wall of mismatched brand colours
                 * from fighting the blue system; colour returns on hover.
                 */
                className="h-8 sm:h-10 w-auto max-w-[140px] sm:max-w-[180px] object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all"
              />
            );

            return (
              <li key={logo.id}>
                {logo.linkUrl ? (
                  <a href={logo.linkUrl} target="_blank" rel="noopener noreferrer">
                    {image}
                  </a>
                ) : (
                  image
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
