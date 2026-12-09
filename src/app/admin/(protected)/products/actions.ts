import { demoNotice } from "@/demo/notice";

import {
  flattenIssues,
  productSchemaWithRefinements,
  type FieldErrors,
} from "@/lib/admin/product-schema";

export interface ProductFormEcho {
  [field: string]: string | string[] | boolean;
}

export interface ProductFormState {
  errors: FieldErrors;
  values?: ProductFormEcho;
  attempt: number;
}

function parseForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");

  const raw = {
    slug: text("slug"),
    brandName: text("brandName"),
    composition: text("composition"),
    dosageForm: text("dosageForm"),
    packing: text("packing"),
    productCode: text("productCode"),
    strength: text("strength"),
    prescriptionType: text("prescriptionType"),
    shortDescription: text("shortDescription"),
    introduction: text("introduction"),
    uses: text("uses"),
    howItWorks: text("howItWorks"),
    dosage: text("dosage"),
    sideEffects: text("sideEffects"),
    precautions: text("precautions"),
    storage: text("storage"),
    indications: text("indications"),
    benefits: text("benefits"),
    rangeIds: formData.getAll("rangeIds").map(String),
    primaryRangeId: text("primaryRangeId"),
    imageUrl: text("imageUrl"),
    imageAlt: text("imageAlt"),
    // An unchecked box is absent from FormData entirely — not "off".
    isFeatured: formData.get("isFeatured") !== null,
    isNew: formData.get("isNew") !== null,
    isPublished: formData.get("isPublished") !== null,
    sortOrder: text("sortOrder") || "0",
  };

  return { raw, parsed: productSchemaWithRefinements.safeParse(raw) };
}

export async function saveProduct(
  productId: string | null,
  prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const { raw, parsed } = parseForm(formData);
  const attempt = prev.attempt + 1;

  if (!parsed.success) {
    return { errors: flattenIssues(parsed.error), values: raw, attempt };
  }
  demoNotice("Demo only: the form checks out, but nothing is saved.");
  return { errors: {}, values: raw, attempt };
}

export async function removeProduct(productId: string) {
  void [productId];
  demoNotice();
}

export async function restoreDeletedProduct(productId: string) {
  void [productId];
  demoNotice();
}

export async function toggleProductPublished(productId: string, next: boolean) {
  void [productId, next];
  demoNotice();
}
