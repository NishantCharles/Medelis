import { Suspense } from "react";
import FaqsView from "./View";

export const metadata = {
  title: "FAQs",
  robots: { index: false, follow: false },
};

export default function FaqsPage() {
  return (
    <Suspense fallback={null}>
      <FaqsView />
    </Suspense>
  );
}
