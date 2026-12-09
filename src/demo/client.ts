"use client";

import { use } from "react";
import { useSearchParams } from "next/navigation";

/*
 * A static export has no server to read the query string, so the panel's list
 * pages filter in the browser: these read the URL and the demo's already-
 * resolved data the same way the server pages did.
 */
export function useQueryParams(): Record<string, string | undefined> {
  const params = useSearchParams();
  return Object.fromEntries(params.entries());
}

export function useAll<T extends readonly unknown[]>(promises: readonly [...T]): { [K in keyof T]: Awaited<T[K]> } {
  return promises.map((p) => use(p as Promise<unknown>)) as { [K in keyof T]: Awaited<T[K]> };
}
