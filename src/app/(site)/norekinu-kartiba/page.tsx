import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "norekinu-kartiba",
  title: "Norēķinu kārtība — DriftaSkola.lv",
  description:
    "Uzzini biedrības «Iespēju Sabiedrība» norēķinu kārtību dalībai, pieteikumiem un pakalpojumiem. Informācija biedriem.",
});

export default function NorekinuKartibaPage() {
  return <LegalPage page="norekinuKartiba" />;
}
