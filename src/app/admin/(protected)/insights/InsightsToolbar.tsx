"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IconClose, IconSearchGlass, IconSpinner } from "@/components/admin/icons";

interface CategoryOption {
  id: string;
  name: string;
}

/**
 * Search and filters for the insights list.
 *
 * State lives in the URL, not in this component, so a filtered list stays
 * shareable and survives a save-and-return. The same shape as the other two
 * toolbars; the topic picker is this module's equivalent of the range picker
 * on products.
 */
export default function InsightsToolbar({ categories }: { categories: CategoryOption[] }) {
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

  const hasFilters = Boolean(
    params.get("q") || params.get("status") || params.get("category"),
  );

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
          placeholder="Search title, address or article text"
          aria-label="Search insights"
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
        value={params.get("category") ?? ""}
        onChange={(event) => setParam("category", event.target.value)}
        aria-label="Filter by topic"
        className="adm-select adm-select-sm"
      >
        <option value="">All topics</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
        {/* Filed under nothing is a real state — the public badge falls back to
            the word "Insight" — so it needs a way to be found. */}
        <option value="none">No topic</option>
      </select>

      <select
        value={params.get("status") ?? ""}
        onChange={(event) => setParam("status", event.target.value)}
        aria-label="Filter by status"
        className="adm-select adm-select-sm"
      >
        <option value="">All statuses</option>
        <option value="published">Published</option>
        <option value="draft">Draft</option>
        {/* The only route to a soft-deleted article, and to restoring one. */}
        <option value="deleted">Deleted</option>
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
