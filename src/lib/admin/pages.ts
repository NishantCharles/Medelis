import * as t from "@/demo/tables";
import { done } from "@/demo/result";
import { EDITABLE_PAGES, type EditablePageSlug } from "@/lib/content/rules";

export interface PageListRow {
  slug: EditablePageSlug;
  label: string;
  id: string | null;
  title: string | null;
  sectionCount: number;
  updatedAt: Date | null;
  problem: "missing" | "hidden" | null;
}

export interface PageForEdit {
  id: string;
  slug: EditablePageSlug;
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
  updatedAt: Date;
  hidden: boolean;
}

const sectionsOf = (pageId: string) => t.bySort(t.live(t.pageSections).filter((s) => s.pageId === pageId));

export function listEditablePages() {
  return done(
    EDITABLE_PAGES.map(({ slug, label }): PageListRow => {
      const row = t.pages.find((p) => p.slug === slug);
      if (!row) return { slug, label, id: null, title: null, sectionCount: 0, updatedAt: null, problem: "missing" };
      return {
        slug, label, id: row.id, title: row.title, sectionCount: sectionsOf(row.id).length, updatedAt: row.updatedAt,
        problem: row.isDeleted || !row.isPublished ? "hidden" : null,
      };
    }),
  );
}

export function getPageForEdit(id: string) {
  const page = t.pages.find((p) => p.id === id);
  if (!page || !EDITABLE_PAGES.some((entry) => entry.slug === page.slug)) return done(null);
  return done<PageForEdit>({
    id: page.id,
    slug: page.slug,
    title: page.title,
    intro: page.body ?? "",
    sections: sectionsOf(id).map((s) => ({ heading: s.heading ?? "", body: s.body ?? "" })),
    updatedAt: page.updatedAt,
    hidden: page.isDeleted || !page.isPublished,
  });
}
