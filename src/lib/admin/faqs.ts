import * as t from "@/demo/tables";
import { HOMEPAGE_FAQ_LIMIT } from "@/lib/content/rules";
import { byDeleted, byId, done, includes, nextSort, paginate } from "@/demo/result";

export interface FaqListRow {
  id: string;
  question: string;
  answer: string;
  groupName: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
  onHomepage: boolean;
}

export interface FaqListQuery {
  search?: string;
  status?: "published" | "draft" | "deleted";
  group?: string;
  page?: number;
  perPage?: number;
}

/** The filter value for questions with no group. */
export const UNGROUPED = "none";

const homepageFaqIds = () =>
  new Set(t.bySort(t.live(t.faqs).filter((f) => f.isPublished)).slice(0, HOMEPAGE_FAQ_LIMIT).map((f) => f.id));

export function listFaqs(query: FaqListQuery) {
  const home = homepageFaqIds();
  const rows = t
    .bySort(byDeleted(t.faqs, query.status === "deleted"))
    .filter((f) => includes(query.search, f.question, f.answer, f.groupName))
    .filter((f) => (query.status === "published" || query.status === "draft" ? f.isPublished === (query.status === "published") : true))
    .filter((f) => (query.group === UNGROUPED ? !f.groupName : query.group ? f.groupName === query.group : true))
    .map((f) => ({ ...f, onHomepage: home.has(f.id) }) as FaqListRow);
  return done(paginate(rows, query));
}

export const getFaqForEdit = (id: string) => done(byId(t.faqs, id));
export const isFaqOnHomepage = (id: string) => done(homepageFaqIds().has(id));
export const listGroupOptions = (exceptId?: string) =>
  done(
    [...new Set(t.live(t.faqs).filter((f) => f.id !== exceptId).map((f) => (f.groupName as string | null)?.trim()))]
      .filter((name): name is string => Boolean(name))
      .sort(),
  );
export const nextFaqSortOrder = () => done(nextSort(t.faqs));
