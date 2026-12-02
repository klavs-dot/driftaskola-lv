import { notFound } from "next/navigation";
import { ContentProvider } from "@/components/ContentProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getContent } from "@/lib/content";
import { isLocale, defaultLocale, type Locale } from "@/i18n/config";

// Content is read per-request (parity with the LV root tree); translated
// content.<locale>.json files are static, but force-dynamic keeps behavior
// identical and avoids stale caching surprises.
export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // LV (the base locale) lives at the root "/" — only en/lt/et are valid here.
  if (!isLocale(locale) || locale === defaultLocale) {
    notFound();
  }

  const content = await getContent(locale);

  return (
    <ContentProvider initialContent={content} locale={locale as Locale}>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </ContentProvider>
  );
}
