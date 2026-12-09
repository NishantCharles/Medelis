import { demoNotice } from "@/demo/notice";

import {
  flattenIssues,
  testimonialSchema,
  type FieldErrors,
} from "@/lib/admin/testimonial-schema";

export interface TestimonialFormEcho {
  [field: string]: string | boolean;
}

export interface TestimonialFormState {
  errors: FieldErrors;
  values?: TestimonialFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  const raw = {
    authorName: text("authorName"),
    designation: text("designation"),
    company: text("company"),
    photoUrl: text("photoUrl"),
    quote: text("quote"),
    sortOrder: text("sortOrder"),
    // An unchecked box is absent from FormData entirely — not "off".
    isApproved: formData.get("isApproved") !== null,
  };

  return { raw, parsed: testimonialSchema.safeParse(raw) };
}

export async function saveTestimonial(
  testimonialId: string | null,
  prev: TestimonialFormState,
  formData: FormData,
): Promise<TestimonialFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}

export async function removeTestimonial(testimonialId: string) {
  void [testimonialId];
  demoNotice();
}

export async function restoreDeletedTestimonial(testimonialId: string) {
  void [testimonialId];
  demoNotice();
}

export async function toggleTestimonialApproved(testimonialId: string, next: boolean) {
  void [testimonialId, next];
  demoNotice();
}
