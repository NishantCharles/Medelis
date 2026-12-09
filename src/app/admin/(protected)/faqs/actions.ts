import { demoNotice } from "@/demo/notice";

import {
  faqSchema,
  flattenIssues,
  type FieldErrors,
} from "@/lib/admin/faq-schema";

export interface FaqFormEcho {
  [field: string]: string | boolean;
}

export interface FaqFormState {
  errors: FieldErrors;
  values?: FaqFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  const raw = {
    question: text("question"),
    answer: text("answer"),
    groupName: text("groupName"),
    sortOrder: text("sortOrder"),
    // An unchecked box is absent from FormData entirely — not "off".
    isPublished: formData.get("isPublished") !== null,
  };

  return { raw, parsed: faqSchema.safeParse(raw) };
}

export async function saveFaq(
  faqId: string | null,
  prev: FaqFormState,
  formData: FormData,
): Promise<FaqFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}

export async function removeFaq(faqId: string) {
  void [faqId];
  demoNotice();
}

export async function restoreDeletedFaq(faqId: string) {
  void [faqId];
  demoNotice();
}

export async function toggleFaqPublished(faqId: string, next: boolean) {
  void [faqId, next];
  demoNotice();
}
