/**
 * The tiny content format the editable static pages are written in.
 *
 * A legal page is prose: paragraphs, the odd bulleted list, an emphasised
 * label, and a link to the distribution desk. Storing HTML would hand an
 * operator a `<script>` tag and an `href` — the same `javascript:` surface the
 * client logos module had to whitelist a scheme against, except here it would
 * be unbounded. Storing Markdown means a parser, a sanitiser and a dependency.
 *
 * So the format is closed, and it is three rules:
 *
 * - **A line is a paragraph.** Blank lines are dropped; nothing is merged.
 * - **A line starting `- ` is a list item.** Consecutive ones become one list.
 * - **`**text**` is bold, and `{email}`, `{phone}` and `{contact}` are the
 *   three links that exist.** There is no way to write an arbitrary `href`, so
 *   there is no scheme to whitelist and no sanitiser to keep current.
 *
 * The three tokens are the other half of the point. Every one of these pages
 * printed the company's email address as literal text before it moved into the
 * database, which is precisely what CLAUDE.md §6 says nothing may do — a
 * changed address in the panel would have left five pages still naming the old
 * one. A token renders from `getContact()` at request time instead.
 *
 * Pure, and it imports nothing: the public page renders the blocks and the
 * panel's preview renders the same blocks in its own type, exactly as the
 * contact form previews the address with the site's own formatters rather than
 * an approximation of them.
 */

/** The three links an operator may write. There is no fourth, by design. */
export type ProseToken = "email" | "phone" | "contact";

export type ProseSpan =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "token"; token: ProseToken };

export type ProseBlock =
  | { kind: "paragraph"; spans: ProseSpan[] }
  | { kind: "list"; items: ProseSpan[][] };

/**
 * `**bold**` or one of the three tokens. Anything else is literal text —
 * including a stray `{whatever}`, which prints as typed rather than
 * disappearing, because a swallowed brace is a defect nobody can see.
 */
const INLINE = /\*\*([^*]+)\*\*|\{(email|phone|contact)\}/g;

function spansOf(line: string): ProseSpan[] {
  const spans: ProseSpan[] = [];
  let cursor = 0;

  // `INLINE` is a module-level regex with /g, so its `lastIndex` has to be
  // reset — a shared stateful regex silently skips matches on the second call.
  INLINE.lastIndex = 0;

  for (let match = INLINE.exec(line); match !== null; match = INLINE.exec(line)) {
    if (match.index > cursor) {
      spans.push({ kind: "text", text: line.slice(cursor, match.index) });
    }

    if (match[1] !== undefined) spans.push({ kind: "bold", text: match[1] });
    else spans.push({ kind: "token", token: match[2] as ProseToken });

    cursor = match.index + match[0].length;
  }

  if (cursor < line.length) spans.push({ kind: "text", text: line.slice(cursor) });

  return spans;
}

/**
 * Turns a stored body into the blocks a renderer draws.
 *
 * Returns data rather than React nodes so that it can live in
 * `src/lib/content` alongside the other pure helpers, and so the panel can
 * render the same parse with panel type instead of the site's.
 */
export function parseProse(body: string | null | undefined): ProseBlock[] {
  if (!body) return [];

  const blocks: ProseBlock[] = [];

  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;

    if (line.startsWith("- ")) {
      const item = spansOf(line.slice(2).trim());
      const last = blocks[blocks.length - 1];
      // Consecutive items are one list. A paragraph between two of them starts
      // a second list, which is what the text says it is.
      if (last && last.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
      continue;
    }

    blocks.push({ kind: "paragraph", spans: spansOf(line) });
  }

  return blocks;
}

/** The plain text a body reads as, for a table cell or a meta description. */
export function proseToText(body: string | null | undefined): string {
  return parseProse(body)
    .flatMap((block) =>
      block.kind === "paragraph" ? [block.spans] : block.items,
    )
    .map((spans) =>
      spans
        .map((span) => (span.kind === "token" ? "" : span.text))
        .join("")
        .trim(),
    )
    .filter(Boolean)
    .join(" ");
}

/**
 * The stable handle a section row is stored under.
 *
 * `page_sections` has `UNIQUE(page_id, section_key)` and the column is
 * `NOT NULL`, so every row needs one and no two rows on a page may share it.
 * It is derived from the heading rather than typed, because an operator
 * writing a legal page should not also be maintaining identifiers — and it is
 * deduplicated rather than refused, because "Contact" twice on one page is a
 * reasonable thing to write and not worth an error message.
 *
 * `taken` is the keys already assigned on this page; the caller passes the set
 * it is building. A heading that slugs to nothing (a number, punctuation) falls
 * back to its position, which is the one thing always available.
 *
 * Declared here rather than in `src/lib/admin/` so `scripts/seed.ts` can import
 * it: this module has no imports at all, for the same reason `molecules.ts`
 * has none.
 */
export function sectionKeyFor(heading: string, index: number, taken: Set<string>): string {
  const base =
    heading
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100) || `section-${index + 1}`;

  let key = base;
  for (let suffix = 2; taken.has(key); suffix += 1) key = `${base}-${suffix}`;

  taken.add(key);
  return key;
}
