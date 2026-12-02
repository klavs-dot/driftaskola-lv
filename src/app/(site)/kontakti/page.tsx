import type { Metadata } from "next";
import Contact from "@/components/Contact";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  locale: "lv",
  slug: "kontakti",
  title: "Kontakti Liepājā — DriftaSkola.lv",
  description:
    "Sazinies ar biedrību «Iespēju Sabiedrība» Liepājā. Adrese: Ganību iela 197/205, e-pasts biedriba@driftaskola.lv.",
});

export default function KontaktiPage() {
  return <Contact />;
}
