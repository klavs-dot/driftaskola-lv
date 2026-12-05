import type { Metadata } from "next";
import Programs from "@/components/Programs";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "programmas",
  title: "Drifta programmas Liepājā — DriftaSkola.lv",
  description:
    "Wolftrike treniņi, drifta simulators, mehāniķu nodarbības un drifta treniņi ar savu auto Kurzemē. Apskati programmas.",
});

export default function ProgrammasPage() {
  return <Programs />;
}
