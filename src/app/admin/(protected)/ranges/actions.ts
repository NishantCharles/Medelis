import { demoNotice } from "@/demo/notice";

import { flattenIssues, rangeSchema, type FieldErrors } from "@/lib/admin/range-schema";

export interface RangeFormEcho {
  [field: string]: string | string[] | boolean;
}

export interface RangeFormState {
  errors: FieldErrors;
  values?: RangeFormEcho;
  attempt: number;
}

export interface RangeDeleteRefusal {
  reason: string;
  products: string[];
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");
  const all = (name: string) => formData.getAll(name).map(String);

  const labels = all("categoryLabel");
  const notes = all("categoryNote");
  const molecules = all("categoryMolecules");
  const icons = all("categoryIcon");

  const categories = labels
    .map((label, index) => ({
      label,
      note: notes[index] ?? "",
      molecules: molecules[index] ?? "",
      iconName: icons[index] ?? "",
    }))
    .filter((row) => row.label.trim() !== "");

  const raw = {
    slug: text("slug"),
    title: text("title"),
    shortTitle: text("shortTitle"),
    description: text("description"),
    longDescription: text("longDescription"),
    iconName: text("iconName"),
    imageUrl: text("imageUrl"),
    sortOrder: text("sortOrder") || "0",
    // An unchecked box is absent from FormData entirely — not "off".
    isPublished: formData.get("isPublished") !== null,
    categories,
  };

  return { raw, parsed: rangeSchema.safeParse(raw) };
}

function echoOf(raw: ReturnType<typeof parseForm>["raw"]): RangeFormEcho {
  const { categories, ...fields } = raw;

  return {
    ...fields,
    categoryLabel: categories.map((row) => row.label),
    categoryNote: categories.map((row) => row.note),
    categoryMolecules: categories.map((row) => row.molecules),
    categoryIcon: categories.map((row) => row.iconName),
  };
}

export async function saveRange(
  rangeId: string | null,
  prev: RangeFormState,
  formData: FormData,
): Promise<RangeFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: echoOf(raw), attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: echoOf(raw), attempt };
}

export async function removeRange(rangeId: string): Promise<RangeDeleteRefusal | null> {
  void [rangeId];
  demoNotice();
  return null;
}

export async function restoreDeletedRange(rangeId: string) {
  void [rangeId];
  demoNotice();
}

export async function toggleRangePublished(rangeId: string, next: boolean) {
  void [rangeId, next];
  demoNotice();
}
