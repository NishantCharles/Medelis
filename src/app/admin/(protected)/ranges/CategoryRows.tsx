"use client";

import { useState } from "react";
import { CATEGORY_ICONS } from "@/lib/admin/range-schema";
import { IconPlus, IconTrash } from "@/components/admin/icons";

export interface CategoryRow {
  label: string;
  note: string;
  molecules: string;
  iconName: string;
}

interface CategoryRowsProps {
  initial: CategoryRow[];
  /** Section-level messages, already matched to a row number by the form. */
  errors?: string[];
}

/*
 * A row's fields are four inputs sharing one name each, so the action can zip
 * them with `getAll()`. Nothing is numbered: adding or removing a row would
 * otherwise mean renumbering every input after it, and a mis-numbered field is
 * a silent data mix-up rather than a visible error.
 *
 * `key` is a counter, not the array index. Keyed by index, removing row 2
 * would leave React reusing row 3's DOM node for it — and an uncontrolled
 * input keeps its typed value across that reuse, so the wrong text ends up in
 * the wrong row while looking perfectly normal.
 */
interface Keyed extends CategoryRow {
  key: number;
}

/** Module scope, not inside the component — see the note in `RangeForm`. */
function RowFields({
  row,
  index,
  onRemove,
}: {
  row: Keyed;
  index: number;
  onRemove: () => void;
}) {
  return (
    <div className="adm-repeat-row">
      <div className="adm-repeat-head">
        <span className="adm-repeat-index">{String(index + 1).padStart(2, "0")}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove card ${index + 1}`}
          className="adm-icon-btn adm-icon-btn-danger"
        >
          <IconTrash className="w-4 h-4" />
        </button>
      </div>

      <div className="adm-repeat-grid">
        <div className="adm-field">
          <label htmlFor={`categoryLabel-${row.key}`} className="adm-field-label">
            Card label
          </label>
          <input
            id={`categoryLabel-${row.key}`}
            name="categoryLabel"
            type="text"
            defaultValue={row.label}
            placeholder="Antihypertensives"
            className="adm-input"
          />
        </div>

        <div className="adm-field">
          <label htmlFor={`categoryNote-${row.key}`} className="adm-field-label">
            Note
          </label>
          <input
            id={`categoryNote-${row.key}`}
            name="categoryNote"
            type="text"
            defaultValue={row.note}
            placeholder="For long-term blood pressure control"
            className="adm-input"
          />
        </div>

        <div className="adm-field">
          <label htmlFor={`categoryMolecules-${row.key}`} className="adm-field-label">
            Molecules
          </label>
          <input
            id={`categoryMolecules-${row.key}`}
            name="categoryMolecules"
            type="text"
            defaultValue={row.molecules}
            placeholder="Metoprolol, Amlodipine, Telmisartan"
            className="adm-input"
          />
        </div>

        <div className="adm-field">
          <label htmlFor={`categoryIcon-${row.key}`} className="adm-field-label">
            Icon
          </label>
          <select
            id={`categoryIcon-${row.key}`}
            name="categoryIcon"
            defaultValue={row.iconName}
            className="adm-select"
          >
            <option value="">No icon</option>
            {CATEGORY_ICONS.map((icon) => (
              <option key={icon.value} value={icon.value}>
                {icon.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

/**
 * The "What's in this range" cards.
 *
 * A real row editor rather than the one-per-line textarea the products module
 * uses for its lists: a card carries four fields, and a line format for four
 * fields is a syntax the operator has to be taught and cannot be shown an
 * error against.
 *
 * The rows the browser submits are the rows on screen. A row left with an
 * empty label is dropped by the action rather than rejected — clearing the
 * label is the obvious way to delete a card, and refusing it would make the
 * bin icon the only way.
 */
export default function CategoryRows({ initial, errors = [] }: CategoryRowsProps) {
  const [rows, setRows] = useState<Keyed[]>(() =>
    initial.map((row, index) => ({ ...row, key: index })),
  );
  const [nextKey, setNextKey] = useState(initial.length);

  const add = () => {
    setRows((current) => [
      ...current,
      { key: nextKey, label: "", note: "", molecules: "", iconName: "" },
    ]);
    setNextKey((n) => n + 1);
  };

  const remove = (key: number) => setRows((current) => current.filter((r) => r.key !== key));

  return (
    <div className="adm-repeat">
      {rows.length === 0 ? (
        <p className="adm-hint">
          No cards yet. The &ldquo;What&rsquo;s in this range&rdquo; band hides itself on the
          public page while there are none, so leaving this empty is a finished state.
        </p>
      ) : (
        rows.map((row, index) => (
          <RowFields
            key={row.key}
            row={row}
            index={index}
            onRemove={() => remove(row.key)}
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
          Add a card
        </button>
      </div>
    </div>
  );
}
