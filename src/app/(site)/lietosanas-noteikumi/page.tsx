import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "lietosanas-noteikumi",
  title: "Lietošanas noteikumi — DriftaSkola.lv",
  description:
    "Izlasi DriftaSkola.lv lietošanas noteikumus, vietnes izmantošanas kārtību un lietotāja atbildību pirms pieteikuma veikšanas.",
});

export default function LietosanasNoteikumiPage() {
  return <LegalPage page="lietosanasNoteikumi" />;
}
