import { Suspense } from "react";
import ProductsView from "./View";

export const metadata = {
  title: "Products",
  robots: { index: false, follow: false },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsView />
    </Suspense>
  );
}
