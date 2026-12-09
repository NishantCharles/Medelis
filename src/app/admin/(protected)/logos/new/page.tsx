import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { nextLogoSortOrder, publishedLogoCount } from "@/lib/admin/logos";
import { IconChevronLeft } from "@/components/admin/icons";
import LogoForm, { type LogoFormValues } from "../LogoForm";

export const metadata = {
  title: "New logo",
  robots: { index: false, follow: false },
};

export default async function NewLogoPage() {
  await requireAdmin();

  const [published, sortOrder] = await Promise.all([
    publishedLogoCount(),
    nextLogoSortOrder(),
  ]);

  /**
   * A blank logo, filed after every existing one and published.
   *
   * The sort order is filled in rather than left at the column's default of 0,
   * which would put every newly added mark at the head of the wall and quietly
   * demote whatever the client had arranged to lead it.
   */
  const blank: LogoFormValues = {
    name: "",
    logoUrl: "",
    linkUrl: "",
    sortOrder: String(sortOrder),
    isPublished: true,
  };

  return (
    <>
      <Link
        href="/admin/logos"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--adm-fg-3)] hover:text-[var(--adm-fg)] mb-3"
      >
        <IconChevronLeft className="w-3.5 h-3.5" />
        All client logos
      </Link>

      <h1 className="adm-page-title">New logo</h1>
      <p className="adm-page-lede mb-5">
        A file and the name of the firm are all that is required. It is saved published, so
        the mark is on the homepage and the about page as soon as this form is — clear the
        publish box if the permission to display it is not yet in hand.
      </p>

      <LogoForm logoId={null} initial={blank} otherPublished={published} />
    </>
  );
}
