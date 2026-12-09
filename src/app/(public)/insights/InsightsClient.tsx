"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import PillBadge from "@/components/ui/PillBadge";
import CircularArrow from "@/components/ui/CircularArrow";
import { NewsItem } from "@/lib/content/types";

/**
 * Card fields only. Passing the full `NewsItem` serialised every article's
 * complete body into this page's payload — the index needs none of it, and
 * the detail page loads its own copy anyway.
 */
export type InsightCard = Omit<NewsItem, "content" | "excerpt">;

interface InsightsClientProps {
  news: InsightCard[];
}

/** Pagination appears only past this many articles. Dormant at launch. */
const PAGE_SIZE = 9;

export default function InsightsClient({ news }: InsightsClientProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => [...new Set(news.map((item) => item.category))].sort(),
    [news],
  );

  const filtered =
    activeCategory === "all" ? news : news.filter((item) => item.category === activeCategory);

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const selectCategory = (category: string) => {
    setActiveCategory(category);
    setPage(1);
  };

  return (
    <div className="py-12 bg-[var(--canvas)] min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink600)] mb-3">
            <Link href="/" className="hover:text-[var(--b900)]">Home</Link>
            <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
            <span className="text-[var(--b900)] font-bold">Insights</span>
          </div>
          <PillBadge>Insights</PillBadge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--ink900)] mt-2">
            Molecule &amp; Range <span className="text-[var(--b900)]">Knowledge Base</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink600)] max-w-2xl mt-3">
            Practical notes on molecules, therapeutic ranges and district distribution — written
            for the people who stock and sell them, not for patients.
          </p>
        </div>

        {/* Category chips. Only worth showing once there is more than one. */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
            <button
              onClick={() => selectCategory("all")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === "all"
                  ? "bg-[var(--b900)] text-white shadow-md"
                  : "bg-white text-[var(--ink700)] hover:bg-[var(--b50)] border border-slate-100"
              }`}
            >
              All Topics ({news.length})
            </button>
            {categories.map((category) => {
              const count = news.filter((item) => item.category === category).length;
              return (
                <button
                  key={category}
                  onClick={() => selectCategory(category)}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    activeCategory === category
                      ? "bg-[var(--b900)] text-white shadow-md"
                      : "bg-white text-[var(--ink700)] hover:bg-[var(--b50)] border border-slate-100"
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
            <h2 className="text-xl font-bold text-[var(--ink900)] mb-1">Nothing published here yet</h2>
            <p className="text-xs text-[var(--ink600)] max-w-sm mx-auto">
              There are no articles in this topic. Try another topic, or browse the catalogue by
              composition.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visible.map((item) => (
              <Link
                key={item.slug}
                href={`/insights/${item.slug}`}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl border border-slate-100 card-lift group flex flex-col"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-50">
                  <Image
                    src={item.imageUrl}
                    alt={item.imageAlt ?? item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex flex-col gap-3 flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--b900)] bg-[var(--b50)] px-2.5 py-1 rounded-full self-start">
                    {item.category}
                  </span>
                  <h2 className="text-base font-bold text-[var(--ink900)] group-hover:text-[var(--b900)] transition-colors leading-snug flex-1">
                    {item.title}
                  </h2>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-[11px] text-[var(--ink400)]">
                      {/* The reading time is optional, so the separator is
                          conditional — "10 AUG 2026 · " reads as a broken
                          template rather than a missing field. */}
                      {item.date}
                      {item.readTime && ` · ${item.readTime}`}
                    </span>
                    <CircularArrow variant="alt" size="sm" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Dormant at three articles; built so it does not need retrofitting. */}
        {pageCount > 1 && (
          <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-12">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white border border-slate-200 text-[var(--ink700)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--b50)] transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                aria-current={page === n ? "page" : undefined}
                className={`w-9 h-9 rounded-full text-xs font-bold transition-colors ${
                  page === n
                    ? "bg-[var(--b900)] text-white"
                    : "bg-white border border-slate-200 text-[var(--ink700)] hover:bg-[var(--b50)]"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={page === pageCount}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white border border-slate-200 text-[var(--ink700)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--b50)] transition-colors"
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
