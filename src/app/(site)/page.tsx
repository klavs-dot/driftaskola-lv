import type { Metadata } from "next";
import Hero from "@/components/Hero";
import HomeOverview from "@/components/HomeOverview";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "",
  title: "Drifta skola Liepājā — DriftaSkola.lv",
  description:
    "Iekļaujoša drifta skola Liepājā bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti. Uzzini, kā pieteikties.",
});

export default function Home() {
  return (
    <>
      <Hero />
      <HomeOverview />
    </>
  );
}
