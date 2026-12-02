import type { Metadata } from "next";
import MembershipForm from "@/components/MembershipForm";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "klut-par-biedru",
  title: "Kļūt par biedru — DriftaSkola.lv",
  description:
    "Pievienojies biedrībai «Iespēju Sabiedrība» kā biedrs vai atbalsta biedrs un palīdzi attīstīt iekļaujošu drifta skolu.",
});

export default function KlutParBiedruPage() {
  return <MembershipForm />;
}
