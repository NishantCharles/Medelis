import { Suspense } from "react";
import LogosView from "./View";

export const metadata = {
  title: "Client logos",
  robots: { index: false, follow: false },
};

export default function LogosPage() {
  return (
    <Suspense fallback={null}>
      <LogosView />
    </Suspense>
  );
}
