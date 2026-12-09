import { Suspense } from "react";
import SeoView from "./View";

export const metadata = {
  title: "SEO",
  robots: { index: false, follow: false },
};

export default function SeoPage() {
  return (
    <Suspense fallback={null}>
      <SeoView />
    </Suspense>
  );
}
