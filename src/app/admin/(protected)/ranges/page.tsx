import { Suspense } from "react";
import RangesView from "./View";

export const metadata = {
  title: "Therapeutic ranges",
  robots: { index: false, follow: false },
};

export default function RangesPage() {
  return (
    <Suspense fallback={null}>
      <RangesView />
    </Suspense>
  );
}
