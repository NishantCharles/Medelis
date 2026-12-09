import Link from "next/link";
import { parseProse, toDialable, type ProseSpan, type ProseToken } from "@/lib/content";
import type { ContactDetails } from "@/lib/content/types";

/**
 * Renders a body written in the small format `src/lib/content/prose.ts` parses.
 *
 * There is no `dangerouslySetInnerHTML` anywhere in here and there must never
 * be: the text is operator-written, it reaches five public pages, and the whole
 * reason the format is closed is that a stored `href` is an XSS surface — the
 * lesson the client logos module paid for with `optionalUrl()`. Every element
 * below is constructed, so the worst a malformed body can do is print as typed.
 */

interface ProseProps {
  body: string;
  /** Resolves the three tokens. They are links, so they cannot be pre-rendered. */
  contact: ContactDetails;
}

/**
 * The three links the format allows, resolved from `getContact()` at render
 * time rather than stored in the text.
 *
 * Before these pages moved into the database each of them printed
 * `medelishealthcare@gmail.com` as literal text, so changing the address in the
 * panel would have updated the header, the footer and the enquiry card and left
 * five pages naming the old one — with a 200 on every one of them.
 */
function Token({ token, contact }: { token: ProseToken; contact: ContactDetails }) {
  const className = "text-[var(--color-brand-accent)] font-semibold";

  if (token === "email") {
    return (
      <a href={`mailto:${contact.email}`} className={className}>
        {contact.email}
      </a>
    );
  }

  if (token === "phone") {
    return (
      <a href={`tel:${toDialable(contact.phone)}`} className={className}>
        {contact.phone}
      </a>
    );
  }

  return (
    <Link href="/contact" className={className}>
      distribution desk
    </Link>
  );
}

function Spans({ spans, contact }: { spans: ProseSpan[]; contact: ContactDetails }) {
  return (
    <>
      {spans.map((span, index) => {
        if (span.kind === "bold") {
          return (
            <strong key={index} className="text-[var(--ink900)] font-bold">
              {span.text}
            </strong>
          );
        }
        if (span.kind === "token") {
          return <Token key={index} token={span.token} contact={contact} />;
        }
        return <span key={index}>{span.text}</span>;
      })}
    </>
  );
}

export default function Prose({ body, contact }: ProseProps) {
  const blocks = parseProse(body);
  if (blocks.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {blocks.map((block, index) =>
        block.kind === "list" ? (
          <ul key={index} className="flex flex-col gap-1.5 list-disc pl-5">
            {block.items.map((item, itemIndex) => (
              <li
                key={itemIndex}
                className="text-sm sm:text-base text-[var(--ink600)] leading-relaxed"
              >
                <Spans spans={item} contact={contact} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index} className="text-sm sm:text-base text-[var(--ink600)] leading-relaxed">
            <Spans spans={block.spans} contact={contact} />
          </p>
        ),
      )}
    </div>
  );
}
