import ClientPage from "@/components/ClientPage";
import { defaultContent } from "@/lib/content-schema";
import { readContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await readContent().catch(() => defaultContent);

  return <ClientPage initialContent={content} />;
}
