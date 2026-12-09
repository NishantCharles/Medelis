import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getNews, getSeoOverride } from "@/lib/content";
import PillBadge from "@/components/ui/PillBadge";
import JsonLd from "@/components/seo/JsonLd";
import { articleSchema, breadcrumbSchema } from "@/lib/schema";
import { insightSeoDefaults, pageMetadata } from "@/lib/seo";

interface InsightPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * A slug outside `generateStaticParams()` renders on demand. See the note in
 * `src/app/(public)/[slug]/page.tsx`: this must stay `true`, or a record the
 * panel creates after the build is a permanent 404.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const news = await getNews();
  return news.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: InsightPageProps): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNews();
  const item = news.find((n) => n.slug === slug);

  if (!item) return { title: "Article not found" };

  // Derived in `src/lib/seo.ts` so the panel's SEO screen can quote it; the
  // override is this article's `seo_meta` row, absent until somebody writes
  // one.
  const defaults = insightSeoDefaults({
    title: item.title,
    excerpt: item.excerpt,
    firstParagraph: item.content?.[0],
  });
  const seo = await getSeoOverride("insight", item.slug);

  return pageMetadata({
    title: defaults.title,
    description: defaults.description,
    path: `/insights/${item.slug}`,
    image: item.imageUrl,
    type: "article",
    seo,
  });
}

export default async function InsightDetailPage({ params }: InsightPageProps) {
  const { slug } = await params;
  const news = await getNews();
  const item = news.find((n) => n.slug === slug);

  if (!item) {
    notFound();
  }

  // Same category first, then anything else, capped at three. Sorting this way
  // means a single-article category still fills the row instead of showing one
  // card and two gaps.
  const others = news.filter((n) => n.slug !== item.slug);
  const related = [
    ...others.filter((n) => n.category === item.category),
    ...others.filter((n) => n.category !== item.category),
  ].slice(0, 3);

  return (
    <div className="py-16 bg-[var(--canvas)] min-h-[80vh]">
      <JsonLd data={articleSchema(item)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights" },
          { name: item.title, path: `/insights/${item.slug}` },
        ])}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink600)] mb-8">
          <Link href="/" className="hover:text-[var(--b900)]">Home</Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <Link href="/insights" className="hover:text-[var(--b900)]">Insights</Link>
          <svg className="w-3 h-3 stroke-current stroke-2 fill-none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
          <span className="text-[var(--b900)] font-bold truncate">{item.title}</span>
        </div>

        <PillBadge>{item.category}</PillBadge>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--ink900)] leading-tight mt-4">
          {item.title}
        </h1>

        <div className="flex items-center gap-3 text-xs font-semibold text-[var(--ink400)] mt-3">
          <span className="font-mono">{item.date}</span>
          {/* Optional, so the separator goes with it — a dangling middot reads
              as a broken template rather than a missing field. */}
          {item.readTime && (
            <>
              <span>&middot;</span>
              <span>{item.readTime}</span>
            </>
          )}
        </div>

        <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[16/9] mt-8">
          <Image
            src={item.imageUrl}
            alt={item.imageAlt ?? item.title}
            fill
            className="object-cover"
          />
        </div>

        {item.content && (
          <div className="flex flex-col gap-5 mt-8">
            {item.content.map((paragraph, idx) => (
              <p key={idx} className="text-sm sm:text-base text-[var(--ink600)] leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        <Link
          href="/insights"
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-brand-accent)] mt-10"
        >
          <svg className="w-4 h-4 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Insights
        </Link>

        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-slate-200">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink900)] mb-6">
              Related <span className="text-[var(--b900)]">Insights</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/insights/${entry.slug}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl border border-slate-100 card-lift group flex flex-col"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-50">
                    <Image
                      src={entry.imageUrl}
                      alt={entry.imageAlt ?? entry.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex flex-col gap-3 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--b900)] bg-[var(--b50)] px-2.5 py-1 rounded-full self-start">
                      {entry.category}
                    </span>
                    <h3 className="text-base font-bold text-[var(--ink900)] group-hover:text-[var(--b900)] transition-colors leading-snug flex-1">
                      {entry.title}
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--ink400)]">
                      {entry.date}
                      {entry.readTime && ` · ${entry.readTime}`}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
