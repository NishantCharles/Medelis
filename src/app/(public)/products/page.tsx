import { getRanges, getProducts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import ProductsCatalogueClient from "./ProductsCatalogueClient";

export const metadata = pageMetadata({
  title: "Product Catalogue — Molecules & SKUs",
  description:
    "Browse the full Medelis Healthcare catalogue by composition. Filter by therapeutic segment, review dosage form and packing, and send a distributor enquiry.",
  path: "/products",
});

export default async function ProductsPage() {
  const ranges = await getRanges();
  const products = await getProducts();

  return <ProductsCatalogueClient ranges={ranges} products={products} />;
}
