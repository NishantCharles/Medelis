import "./admin.css";

/**
 * Wraps both the login screen and the panel, so the panel's design tokens load
 * for each. `.adm` scopes every token and component class in `admin.css`, which
 * is why none of it reaches the public site.
 */
export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="adm">{children}</div>;
}
