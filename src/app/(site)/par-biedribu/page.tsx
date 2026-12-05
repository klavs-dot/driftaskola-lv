import type { Metadata } from "next";
import About from "@/components/About";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "par-biedribu",
  title: "Iekļaujošs autosports — DriftaSkola.lv",
  description:
    "Biedrība «Iespēju Sabiedrība» veido pieejamu drifta un autosporta vidi Liepājā. Iepazīsti misiju, vērtības un stāstu.",
});

export default function ParBiedribuPage() {
  return <About />;
}
