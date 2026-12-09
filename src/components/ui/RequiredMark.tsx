/**
 * The asterisk after the label of a field a visitor may not leave blank.
 *
 * A shared primitive for the same reason `FieldError` is one: there are four
 * public enquiry forms, and a mark that is a different colour or a different
 * character on one of them reads as a different site. It is the label's own
 * marker, so it is placed inside the `<label>` rather than beside it — the
 * asterisk is then part of what clicking the label targets.
 *
 * `aria-hidden` on purpose. Every field that carries this also carries the
 * `required` attribute, which is what a screen reader announces; reading the
 * character out as well says "star" after each of six labels and tells the
 * listener nothing they were not already told.
 */
export default function RequiredMark() {
  return (
    <span className="text-[var(--danger)]" aria-hidden="true">
      {" *"}
    </span>
  );
}
