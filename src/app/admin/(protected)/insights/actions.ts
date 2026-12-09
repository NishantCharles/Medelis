import { demoNotice } from "@/demo/notice";

import { flattenIssues, insightSchema, type FieldErrors } from "@/lib/admin/insight-schema";

export interface InsightFormEcho {
  [field: string]: string | boolean;
}

export interface InsightFormState {
  errors: FieldErrors;
  values?: InsightFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  const raw = {
    slug: text("slug"),
    title: text("title"),
    categoryId: text("categoryId"),
    newCategory: text("newCategory"),
    excerpt: text("excerpt"),
    body: text("body"),
    imageUrl: text("imageUrl"),
    imageAlt: text("imageAlt"),
    readTimeMinutes: text("readTimeMinutes"),
    publishedAt: text("publishedAt"),
    // An unchecked box is absent from FormData entirely — not "off".
    isPublished: formData.get("isPublished") !== null,
  };

  return { raw, parsed: insightSchema.safeParse(raw) };
}

export async function saveInsight(
  insightId: string | null,
  prev: InsightFormState,
  formData: FormData,
): Promise<InsightFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}

export async function removeInsight(insightId: string) {
  void [insightId];
  demoNotice();
}

export async function restoreDeletedInsight(insightId: string) {
  void [insightId];
  demoNotice();
}

export async function toggleInsightPublished(insightId: string, next: boolean) {
  void [insightId, next];
  demoNotice();
}
