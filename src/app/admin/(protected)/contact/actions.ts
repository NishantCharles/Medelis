import { demoNotice } from "@/demo/notice";

import {
  CONTACT_FIELDS,
  contactSchema,
  flattenIssues,
  type FieldErrors,
} from "@/lib/admin/contact-schema";

export interface ContactFormEcho {
  [field: string]: string;
}

export interface ContactFormState {
  errors: FieldErrors;
  values?: ContactFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const raw = {} as Record<string, string>;
  for (const field of CONTACT_FIELDS) {
    raw[field] = String(formData.get(field) ?? "");
  }

  return { raw, parsed: contactSchema.safeParse(raw) };
}

export async function saveContactDetails(
  prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}
