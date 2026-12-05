import { ContentProvider } from "@/components/ContentProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getContent();

  return (
    <ContentProvider initialContent={content}>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </ContentProvider>
  );
}
