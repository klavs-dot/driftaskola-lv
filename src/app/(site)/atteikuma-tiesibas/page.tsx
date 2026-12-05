import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "atteikuma-tiesibas",
  title: "Atteikuma tiesības — DriftaSkola.lv",
  description:
    "Iepazīsties ar atteikuma tiesībām un atmaksas kārtību biedrībā «Iespēju Sabiedrība». Pārskatāma informācija lietotājiem.",
});

export default function AtteikumaTiesibasPage() {
  return <LegalPage page="atteikumaTiesibas" />;
}
