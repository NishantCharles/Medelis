import { Suspense } from "react";
import PagesView from "./View";

export const metadata = {
  title: "Pages",
  robots: { index: false, follow: false },
};

export default function PagesPage() {
  return (
    <Suspense fallback={null}>
      <PagesView />
    </Suspense>
  );
}
