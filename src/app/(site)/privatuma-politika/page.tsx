import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "privatuma-politika",
  title: "Privātuma politika — DriftaSkola.lv",
  description:
    "Uzzini, kā biedrība «Iespēju Sabiedrība» apstrādā personas datus DriftaSkola.lv vietnē, pieteikumos un saziņā.",
});

export default function PrivatumaPolitikaPage() {
  return <LegalPage page="privatumaPolitika" />;
}
