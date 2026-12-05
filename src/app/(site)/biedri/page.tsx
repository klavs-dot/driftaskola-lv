import type { Metadata } from "next";
import Members from "@/components/Members";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "biedri",
  title: "Komanda un biedri — DriftaSkola.lv",
  description:
    "Iepazīsti biedrības «Iespēju Sabiedrība» valdi, biedrus un atbalstītājus. Uzzini, kā pievienoties kopienai.",
});

export default function BiedriPage() {
  return <Members />;
}
