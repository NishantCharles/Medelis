/**
 * The message under a refused field on a public form.
 *
 * A shared primitive rather than four inline copies, because there are four
 * enquiry forms and this is the first thing the site has ever had to say to a
 * visitor about their own input: two of them wording or colouring it
 * differently would read as two different sites.
 *
 * `role="alert"` so a screen reader announces the refusal without the reader
 * having to go looking for it — the field it belongs to points here through
 * `aria-describedby`, and carries `aria-invalid` so the state is available
 * without reading the text at all.
 *
 * Renders nothing when there is no message, so a form can place one under every
 * field unconditionally instead of branching at each one.
 */
export default function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-[11.5px] font-semibold leading-snug text-[var(--danger)]"
    >
      {message}
    </p>
  );
}
