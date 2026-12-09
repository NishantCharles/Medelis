import { Suspense } from "react";
import EnquiriesView from "./View";

export const metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};

export default function EnquiriesPage() {
  return (
    <Suspense fallback={null}>
      <EnquiriesView />
    </Suspense>
  );
}
