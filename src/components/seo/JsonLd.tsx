/**
 * Renders a schema.org graph as a JSON-LD script tag.
 *
 * `data` is built server-side from typed content, never from user input, so
 * the only escaping needed is the `<` that would otherwise close the script.
 */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\u003c"),
      }}
    />
  );
}
