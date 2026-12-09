import { Suspense } from "react";
import TestimonialsView from "./View";

export const metadata = {
  title: "Testimonials",
  robots: { index: false, follow: false },
};

export default function TestimonialsPage() {
  return (
    <Suspense fallback={null}>
      <TestimonialsView />
    </Suspense>
  );
}
