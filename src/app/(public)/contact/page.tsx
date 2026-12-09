import { getContact } from "@/lib/content";
import EnquirySection from "@/components/sections/EnquirySection";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact the Distribution Desk",
  description:
    "Send a commercial enquiry to Medelis Healthcare. List the molecules, strengths or therapeutic ranges you need and our regional distribution desk replies within one working day.",
  path: "/contact",
});

export default async function ContactPage() {
  const contact = await getContact();

  return <EnquirySection contact={contact} showMap headingLevel="h1" />;
}
