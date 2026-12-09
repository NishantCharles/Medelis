import { Suspense } from "react";
import InsightsView from "./View";

export const metadata = {
  title: "Insights",
  robots: { index: false, follow: false },
};

export default function InsightsPage() {
  return (
    <Suspense fallback={null}>
      <InsightsView />
    </Suspense>
  );
}
