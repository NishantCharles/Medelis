import { unreadEnquiryCount } from "@/lib/admin/dashboard";
import DemoToast from "@/demo/DemoToast";
import { requireAdmin } from "@/lib/auth-guard";
import AdminChrome from "@/components/admin/AdminChrome";

export const metadata = {
  robots: { index: false, follow: false },
};

/**
 * The gate in front of the panel.
 *
 * `(protected)` is a route group, so `/admin` is still `/admin` — the group
 * exists only so `/admin/login` can sit outside the guard without a redirect
 * loop.
 *
 * The guard here is a convenience, not the security boundary: a layout does not
 * run for a server action, so every page and mutation calls `requireAdmin()`
 * again.
 */
export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAdmin();

  // Drives the nav badge — one cheap count, and the number an operator opens
  // the panel to check.
  const unread = await unreadEnquiryCount();

  return (
    <AdminChrome
      userName={session.user.name}
      userEmail={session.user.email}
      enquiryCount={unread}
    >
      {children}
      <DemoToast />
    </AdminChrome>
  );
}
