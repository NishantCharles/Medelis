import { demoNotice } from "@/demo/notice";

import {
  flattenIssues,
  seoSchema,
  type FieldErrors,
  type SeoEntityType,
} from "@/lib/admin/seo-schema";

export interface SeoFormState {
  errors: FieldErrors;
  values?: Record<string, string>;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  const raw = {
    metaTitle: text("metaTitle"),
    metaDescription: text("metaDescription"),
    ogImageUrl: text("ogImageUrl"),
    canonicalUrl: text("canonicalUrl"),
    robotsDirective: text("robotsDirective"),
  };

  return { raw, parsed: seoSchema.safeParse(raw) };
}


export async function saveSeo(
  entityType: SeoEntityType,
  entityId: string,
  prev: SeoFormState,
  formData: FormData,
): Promise<SeoFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}

export async function clearSeo(entityType: SeoEntityType, entityId: string): Promise<boolean> {
  void [entityType, entityId];
  demoNotice();
  return true;
}
