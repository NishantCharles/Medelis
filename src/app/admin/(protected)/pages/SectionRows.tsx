"use client";

import { useState } from "react";
import { IconChevron, IconChevronLeft, IconPlus, IconTrash } from "@/components/admin/icons";

export interface SectionRow {
  heading: string;
  body: string;
}

/*
 * Each row's two fields share one name each, so the action can zip them with
 * `getAll()`. Nothing is numbered: adding, removing or moving a row would
 * otherwise mean renumbering every input after it, and a mis-numbered field is
 * a silent data mix-up rather than a visible error.
 *
 * `key` is a counter, not the array index. Keyed by index, removing section 2
 * would leave React reusing section 3's DOM node for it — and an uncontrolled
 * input keeps its typed value across that reuse, so the wrong paragraph ends
 * up under the wrong heading while looking perfectly normal. That is the
 * `CategoryRows` note; on a legal page it would be worse than cosmetic.
 */
interface Keyed extends SectionRow {
  key: number;
}

interface SectionRowsProps {
  initial: SectionRow[];
  /** Section-level messages, already matched to a row number by the form. */
  errors?: string[];
  /** Mirrors the rows up so the form can preview what the page will read. */
  onRowsChange?: (rows: SectionRow[]) => void;
}

/** Module scope, not inside the component — see the note in `PageForm`. */
function RowFields({
  row,
  index,
  count,
  onEdit,
  onRemove,
  onMove,
}: {
  row: Keyed;
  index: number;
  count: number;
  onEdit: (patch: Partial<SectionRow>) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
}) {
  return (
    <div className="adm-repeat-row">
      <div className="adm-repeat-head">
        <span className="adm-repeat-index">{String(index + 1).padStart(2, "0")}</span>
        <span className="adm-row-acts">
          {/*
            Order is the document. A fourteen-section policy gets a new clause
            in the middle of it, and without these the only way to place one is
            to retype everything below it.
          */}
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label={`Move section ${index + 1} up`}
            className="adm-icon-btn"
          >
            <IconChevronLeft className="w-4 h-4 rotate-90" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === count - 1}
            aria-label={`Move section ${index + 1} down`}
            className="adm-icon-btn"
          >
            <IconChevron className="w-4 h-4 rotate-90" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove section ${index + 1}`}
            className="adm-icon-btn adm-icon-btn-danger"
          >
            <IconTrash className="w-4 h-4" />
          </button>
        </span>
      </div>

      <div className="adm-field">
        <label htmlFor={`sectionHeading-${row.key}`} className="adm-field-label">
          Heading
        </label>
        <input
          id={`sectionHeading-${row.key}`}
          name="sectionHeading"
          type="text"
          defaultValue={row.heading}
          onChange={(event) => onEdit({ heading: event.target.value })}
          placeholder="Eligibility for Returns"
          className="adm-input"
        />
      </div>

      <div className="adm-field mt-3">
        <label htmlFor={`sectionBody-${row.key}`} className="adm-field-label">
          Text
        </label>
        <textarea
          id={`sectionBody-${row.key}`}
          name="sectionBody"
          rows={6}
          defaultValue={row.body}
          onChange={(event) => onEdit({ body: event.target.value })}
          className="adm-textarea"
        />
      </div>
    </div>
  );
}

/**
 * The sections of one static page: a heading and its prose, in order.
 *
 * A real row editor rather than the one-per-line textarea the products module
 * uses for its lists, for the `CategoryRows` reason — a row carrying two
 * fields, one of them multi-line, is not a line format anybody could be taught.
 *
 * A row left blank in **both** fields is dropped by the action rather than
 * rejected: clearing a section is the obvious way to delete one. A row with
 * text and no heading is refused instead, because dropping it would throw away
 * a paragraph somebody wrote.
 */
export default function SectionRows({ initial, errors = [], onRowsChange }: SectionRowsProps) {
  const [rows, setRows] = useState<Keyed[]>(() =>
    initial.map((row, index) => ({ ...row, key: index })),
  );
  const [nextKey, setNextKey] = useState(initial.length);

  /** One place to write rows, so the preview can never miss an edit. */
  const commit = (next: Keyed[]) => {
    setRows(next);
    onRowsChange?.(next.map(({ heading, body }) => ({ heading, body })));
  };

  const add = () => {
    commit([...rows, { key: nextKey, heading: "", body: "" }]);
    setNextKey((n) => n + 1);
  };

  const remove = (key: number) => commit(rows.filter((row) => row.key !== key));

  const edit = (key: number, patch: Partial<SectionRow>) =>
    commit(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  /*
   * Moving a row moves its *value*, and the inputs are uncontrolled — so both
   * rows have to be **remounted**, or each keeps the text already in its DOM
   * node and React never writes the swapped value into it.
   *
   * That means two genuinely new keys, not the two old keys exchanged.
   * Exchanging them looks right and is not: React matches the element at
   * position 0 to the same key it had there before, so it reuses that DOM node
   * and only updates `defaultValue` — which a dirty input ignores. Driven
   * through the panel the result is the moved row's text in **both** slots and
   * the other row's text lost, silently, on a legal page. `verify:pages`
   * caught it as two sections with the same heading.
   */
  const move = (key: number, delta: number) => {
    const index = rows.findIndex((row) => row.key === key);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= rows.length) return;

    const next = [...rows];
    const a = next[index];
    const b = next[target];
    next[index] = { ...b, key: nextKey };
    next[target] = { ...a, key: nextKey + 1 };
    setNextKey((n) => n + 2);
    commit(next);
  };

  return (
    <div className="adm-repeat">
      {rows.length === 0 ? (
        <p className="adm-hint">
          No sections yet. Unlike every other module here this page cannot be left
          unpublished while it is written — it is linked from the footer of every page on the
          site — so it needs at least one section before it will save.
        </p>
      ) : (
        rows.map((row, index) => (
          <RowFields
            key={row.key}
            row={row}
            index={index}
            count={rows.length}
            onEdit={(patch) => edit(row.key, patch)}
            onRemove={() => remove(row.key)}
            onMove={(delta) => move(row.key, delta)}
          />
        ))
      )}

      {errors.map((message) => (
        <p key={message} className="adm-field-error">
          {message}
        </p>
      ))}

      <div>
        <button type="button" onClick={add} className="adm-btn adm-btn-secondary adm-btn-sm">
          <IconPlus className="w-4 h-4" />
          Add a section
        </button>
      </div>
    </div>
  );
}
