
import {
  batchEnquirySchema,
  flattenIssues,
  franchiseEnquirySchema,
  generalEnquirySchema,
  productEnquirySchema,
  type EnquiryFormState,
} from "./schema";

function echo(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== "productIds") values[key] = value;
  }
  return values;
}

function baseFields(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  return {
    fullName: text("fullName"),
    firmName: text("firmName"),
    mobile: text("mobile"),
    email: text("email"),
    sourceUrl: text("sourceUrl"),
  };
}

export async function sendProductEnquiry(
  prev: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  const attempt = prev.attempt + 1;
  const raw = {
    ...baseFields(formData),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  const parsed = productEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: flattenIssues(parsed.error), values: echo(formData), attempt };
  }
  return {
    ok: false,
    errors: {
      form: "This is a design demo, so enquiries are not sent anywhere. Nothing you typed was stored.",
    },
    values: echo(formData),
    attempt,
  };
}

export async function sendBatchEnquiry(
  prev: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  const attempt = prev.attempt + 1;
  const raw = { ...baseFields(formData), message: String(formData.get("message") ?? "") };

  const parsed = batchEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: flattenIssues(parsed.error), values: echo(formData), attempt };
  }
  return {
    ok: false,
    errors: {
      form: "This is a design demo, so enquiries are not sent anywhere. Nothing you typed was stored.",
    },
    values: echo(formData),
    attempt,
  };
}

export async function sendGeneralEnquiry(
  prev: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  const attempt = prev.attempt + 1;
  const raw = {
    ...baseFields(formData),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  const parsed = generalEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: flattenIssues(parsed.error), values: echo(formData), attempt };
  }
  return {
    ok: false,
    errors: {
      form: "This is a design demo, so enquiries are not sent anywhere. Nothing you typed was stored.",
    },
    values: echo(formData),
    attempt,
  };
}

export async function sendFranchiseApplication(
  prev: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  const attempt = prev.attempt + 1;
  const raw = {
    ...baseFields(formData),
    district: String(formData.get("district") ?? ""),
    state: String(formData.get("state") ?? ""),
    currentBusiness: String(formData.get("currentBusiness") ?? ""),
    experience: String(formData.get("experience") ?? ""),
    rangesOfInterest: formData
      .getAll("rangesOfInterest")
      .filter((value): value is string => typeof value === "string"),
    message: String(formData.get("message") ?? ""),
  };

  const parsed = franchiseEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: flattenIssues(parsed.error), values: echo(formData), attempt };
  }
  return {
    ok: false,
    errors: {
      form: "This is a design demo, so enquiries are not sent anywhere. Nothing you typed was stored.",
    },
    values: echo(formData),
    attempt,
  };
}
