import { demoNotice } from "@/demo/notice";

import { flattenIssues, pageSchema, type FieldErrors } from "@/lib/admin/page-schema";

export interface PageFormEcho {
  [field: string]: string | string[];
}

export interface PageFormState {
  errors: FieldErrors;
  values?: PageFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");
  const all = (name: string) => formData.getAll(name).map(String);

  const headings = all("sectionHeading");
  const bodies = all("sectionBody");

  const sections = headings
    .map((heading, index) => ({ heading, body: bodies[index] ?? "" }))
    .filter((row) => row.heading.trim() !== "" || row.body.trim() !== "");

  const raw = {
    title: text("title"),
    intro: text("intro"),
    sections,
  };

  return { raw, parsed: pageSchema.safeParse(raw) };
}

function echoOf(raw: ReturnType<typeof parseForm>["raw"]): PageFormEcho {
  const { sections, ...fields } = raw;

  return {
    ...fields,
    sectionHeading: sections.map((row) => row.heading),
    sectionBody: sections.map((row) => row.body),
  };
}

export async function savePage(
  pageId: string,
  prev: PageFormState,
  formData: FormData,
): Promise<PageFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: echoOf(raw), attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: echoOf(raw), attempt };
}
