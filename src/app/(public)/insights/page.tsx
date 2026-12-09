import { getNews } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import InsightsClient from "./InsightsClient";

export const metadata = pageMetadata({
  title: "Insights — Molecule & Range Knowledge Base",
  description:
    "Range explainers, molecule notes and distribution guidance for stockists and PCD partners building a therapeutic range.",
  path: "/insights",
});

export default async function InsightsPage() {
  const news = await getNews();

  // Strip the article bodies and summaries before they cross into the client
  // component: the index renders neither, and both would be serialised into
  // the page payload once per card.
  const cards = news.map(({ content, excerpt, ...card }) => {
    void content;
    void excerpt;
    return card;
  });

  return <InsightsClient news={cards} />;
}
