/*
 * Helpers for the demo's data functions. `done` returns a promise that is
 * already marked fulfilled, so server pages can `await` it and client views
 * can read it with React's `use()` without suspending.
 */
import type { Row } from "./tables";

export type Done<T> = Promise<T> & { status: "fulfilled"; value: T };

export function done<T>(value: T): Done<T> {
  return Object.assign(Promise.resolve(value), { status: "fulfilled" as const, value });
}

export const includes = (term: string | undefined, ...fields: unknown[]) =>
  !term || fields.some((f) => typeof f === "string" && f.toLowerCase().includes(term.toLowerCase()));

/** The panel's paging contract: perPage clamped to 5–100, page from 1. */
export function paginate<T>(rows: T[], query: { page?: number; perPage?: number }) {
  const perPage = Math.min(Math.max(query.perPage ?? 20, 5), 100);
  const page = Math.max(query.page ?? 1, 1);
  const total = rows.length;
  return {
    rows: rows.slice((page - 1) * perPage, page * perPage),
    total,
    page,
    perPage,
    pageCount: Math.max(1, Math.ceil(total / perPage)),
  };
}

/** Live rows, or only the deleted ones for the "deleted" view. */
export const byDeleted = <T extends Row>(rows: T[], deleted: boolean) =>
  rows.filter((r) => Boolean(r.isDeleted) === deleted);

export const byId = <T extends Row>(rows: T[], id: string) =>
  rows.find((r) => r.id === id && !r.isDeleted) ?? null;

export const nextSort = (rows: Row[]) =>
  Math.min(Math.max(-1, ...rows.filter((r) => !r.isDeleted).map((r) => r.sortOrder ?? 0)) + 1, 9999);
