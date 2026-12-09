import * as t from "@/demo/tables";
import { done } from "@/demo/result";
import { CONTACT_FIELDS, CONTACT_SETTING_KEYS, type ContactField } from "./contact-schema";

export type ContactValues = Record<ContactField, string>;

export interface ContactRecord {
  values: ContactValues;
  updatedAt: Date | null;
  missingKeys: ContactField[];
  deletedKeys: ContactField[];
}

export function getContactForEdit() {
  const values = {} as ContactValues;
  const missingKeys: ContactField[] = [];
  let updatedAt: Date | null = null;
  for (const field of CONTACT_FIELDS) {
    const row = t.siteSettings.find((s) => s.settingKey === CONTACT_SETTING_KEYS[field]);
    values[field] = row?.settingValue ?? "";
    if (!row) missingKeys.push(field);
    else if (!updatedAt || row.updatedAt > updatedAt) updatedAt = row.updatedAt;
  }
  return done<ContactRecord>({ values, updatedAt, missingKeys, deletedKeys: [] });
}
