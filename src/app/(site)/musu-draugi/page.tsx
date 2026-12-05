import type { Metadata } from "next";
import MusuDraugi from "@/components/MusuDraugi";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "musu-draugi",
  title: "Drifta skolas partneri — DriftaSkola.lv",
  description:
    "Iepazīsti partnerus un domubiedrus, kas palīdz biedrībai «Iespēju Sabiedrība» veidot drošu, pieejamu drifta vidi.",
});

export default function MusuDraugiPage() {
  return <MusuDraugi />;
}
