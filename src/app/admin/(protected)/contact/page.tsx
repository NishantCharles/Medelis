import { Suspense } from "react";
import ContactView from "./View";

export const metadata = {
  title: "Contact details",
  robots: { index: false, follow: false },
};

export default function ContactPage() {
  return (
    <Suspense fallback={null}>
      <ContactView />
    </Suspense>
  );
}
