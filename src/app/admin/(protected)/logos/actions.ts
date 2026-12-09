import { demoNotice } from "@/demo/notice";

import { flattenIssues, logoSchema, type FieldErrors } from "@/lib/admin/logo-schema";

export interface LogoFormEcho {
  [field: string]: string | boolean;
}

export interface LogoFormState {
  errors: FieldErrors;
  values?: LogoFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  const raw = {
    name: text("name"),
    logoUrl: text("logoUrl"),
    linkUrl: text("linkUrl"),
    sortOrder: text("sortOrder"),
    // An unchecked box is absent from FormData entirely — not "off".
    isPublished: formData.get("isPublished") !== null,
  };

  return { raw, parsed: logoSchema.safeParse(raw) };
}

export async function saveLogo(
  logoId: string | null,
  prev: LogoFormState,
  formData: FormData,
): Promise<LogoFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}

export async function removeLogo(logoId: string) {
  void [logoId];
  demoNotice();
}

export async function restoreDeletedLogo(logoId: string) {
  void [logoId];
  demoNotice();
}

export async function toggleLogoPublished(logoId: string, next: boolean) {
  void [logoId, next];
  demoNotice();
}
