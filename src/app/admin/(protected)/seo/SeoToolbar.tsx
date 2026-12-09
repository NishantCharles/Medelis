"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ENTITY_TYPE_OPTIONS } from "@/lib/admin/seo-schema";
import { IconClose, IconSearchGlass, IconSpinner } from "@/components/admin/icons";

/**
 * Search and filters for the SEO list.
 *
 * State lives in the URL, not in this component, so a filtered list stays
 * shareable and survives a save-and-return. The same shape as the other
 * toolbars, with one difference worth naming: where every other module's
 * second filter is a publication state, this one is **whether the record has
 * an override at all** — that is the only state a row here can be in, because
 * the records themselves are published or not somewhere else.
 */
export default function SeoToolbar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [pending, startTransition] = useTransition();
  const [term, setTerm] = useState(params.get("q") ?? "");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Keep the box in step when the URL changes from elsewhere — the Reset link,
   * or the back button. Guarded on inequality so it never fights typing.
   */
  const urlTerm = params.get("q") ?? "";
  useEffect(() => {
    setTerm((current) => (current === urlTerm ? current : urlTerm));
  }, [urlTerm]);

  const push = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    // Any change to the filters invalidates the page number.
    next.delete("page");
    const query = next.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  const onSearch = (value: string) => {
    setTerm(value);
    if (debounce.current) clearTimeout(debounce.current);
    // 300ms: long enough that a typed word is one request, short enough that
    // the list feels attached to the keyboard.
    debounce.current = setTimeout(() => {
      push((next) => {
        if (value.trim()) next.set("q", value.trim());
        else next.delete("q");
      });
    }, 300);
  };

  const setParam = (key: string, value: string) =>
    push((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });

  const hasFilters = Boolean(params.get("q") || params.get("type") || params.get("state"));

  return (
    <div className="adm-toolbar">
      <div className="adm-toolbar-grow adm-search">
        <span className="adm-search-icon">
          <IconSearchGlass className="w-4 h-4" />
        </span>
        <input
          type="search"
          value={term}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search a record, address or title"
          aria-label="Search records"
          className="adm-input"
        />
        {term && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Clear search"
            className="adm-search-clear"
          >
            <IconClose className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <select
        value={params.get("type") ?? ""}
        onChange={(event) => setParam("type", event.target.value)}
        aria-label="Filter by kind of record"
        className="adm-select adm-select-sm"
      >
        <option value="">All records</option>
        {ENTITY_TYPE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <select
        value={params.get("state") ?? ""}
        onChange={(event) => setParam("state", event.target.value)}
        aria-label="Filter by wording"
        className="adm-select adm-select-sm"
      >
        {/* Named after the Wording column it filters, as every other
            toolbar names its filter after the thing it narrows. */}
        <option value="">All wording</option>
        <option value="custom">Written here</option>
        <option value="derived">Automatic</option>
        {/* The one filter that is an opinion rather than a fact, so it says
            what it is measuring rather than calling the rows wrong. */}
        <option value="attention">Outside the usual lengths</option>
      </select>

      {hasFilters && (
        <button
          type="button"
          onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))}
          className="adm-btn adm-btn-ghost adm-btn-sm"
        >
          Reset
        </button>
      )}

      {pending && (
        <span className="text-[var(--adm-fg-4)]" role="status" aria-label="Loading">
          <IconSpinner className="w-4 h-4" />
        </span>
      )}
    </div>
  );
}
