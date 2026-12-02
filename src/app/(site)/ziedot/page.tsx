import type { Metadata } from "next";
import DonateForm from "@/components/DonateForm";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "ziedot",
  title: "Ziedot — DriftaSkola.lv",
  description:
    "Atbalsti biedrību «Iespēju Sabiedrība» ar ziedojumu. Palīdzi veidot iekļaujošu drifta un autosporta vidi Liepājā — cilvēkiem ar un bez invaliditātes.",
});

export default function ZiedotPage() {
  return <DonateForm />;
}
