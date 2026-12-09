import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";
import { EnquiryCartProvider } from "@/context/EnquiryCartContext";
import EnquiryModal from "@/components/modals/EnquiryModal";
import CartDrawer from "@/components/modals/CartDrawer";
import { formatLocality, getContact, getProducts, getRanges, toDialable } from "@/lib/content";
import { organizationSchema } from "@/lib/schema";
import DashboardButton from "@/demo/DashboardButton";

/**
 * The public site's shell: header, footer, enquiry cart and the two modals.
 *
 * `(public)` is a route group, so it adds nothing to any URL — `/`, `/products`
 * and `/cardiology` are all still exactly where they were. It exists so the
 * admin panel can have a different shell instead of rendering inside the
 * marketing chrome.
 */
export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [contact, ranges, products] = await Promise.all([
    getContact(),
    getRanges(),
    getProducts(),
  ]);

  return (
    <>
      <JsonLd data={organizationSchema(contact)} />
      <EnquiryCartProvider>
        <Header
          contact={contact}
          locality={formatLocality(contact)}
          phoneHref={toDialable(contact.phone)}
          segments={ranges.map((r) => ({ slug: r.slug, title: r.title }))}
          searchIndex={products.map((p) => ({
            id: p.id,
            slug: p.slug,
            brandName: p.brandName,
            composition: p.composition,
            rangeName: p.rangeName,
            imageUrl: p.imageUrl,
            molecules: p.molecules,
          }))}
        />
        <main id="top" className="flex-1">
          {children}
        </main>
        <Footer />
        <EnquiryModal />
        <CartDrawer />
        <DashboardButton />
      </EnquiryCartProvider>
    </>
  );
}
