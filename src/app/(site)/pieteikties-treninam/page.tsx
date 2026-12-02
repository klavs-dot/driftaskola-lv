import type { Metadata } from "next";
import TrainingSignup from "@/components/TrainingSignup";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "pieteikties-treninam",
  title: "Pieteikties drifta treniņam — DriftaSkola.lv",
  description:
    "Piesakies drifta treniņam ar savu automašīnu vai kā līdzbraucējs Liepājā. Aizpildi pieteikumu, un mēs sazināsimies.",
});

export default function PieteiktiesTreninamPage() {
  return <TrainingSignup />;
}
