import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DriftaSkola.lv — Biedrība «Iespēju Sabiedrība» | Drifta apmācība bērniem, jauniešiem un ikvienam",
  description:
    "Biedrība «Iespēju Sabiedrība» piedāvā drifta apmācību bērniem, jauniešiem un cilvēkiem ar invaliditāti. Drifta simulators, tricikli, teorētiskās nodarbības un iekļaujoša vide Liepājā. Drifts kā attīstības, iedvesmas un iespēju platforma.",
  keywords: [
    "drifts",
    "drifta skola",
    "drifta apmācība",
    "drifta simulators",
    "drifta tricikli",
    "bērnu drifts",
    "jauniešu drifts",
    "autosports bērniem",
    "iekļaušana",
    "Liepāja",
    "Iespēju Sabiedrība",
    "biedrība",
    "drifta nodarbības",
    "cilvēki ratiņkrēslos",
    "pieejamība",
  ],
  authors: [{ name: "Biedrība «Iespēju Sabiedrība»" }],
  openGraph: {
    title: "DriftaSkola.lv — Drifta apmācība bērniem, jauniešiem un ikvienam",
    description:
      "Apgūsti drifta mākslu drošā un iedvesmojošā vidē — neatkarīgi no vecuma vai iespējām. Biedrība «Iespēju Sabiedrība», Liepāja.",
    url: "https://www.driftaskola.lv",
    siteName: "DriftaSkola.lv",
    locale: "lv_LV",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DriftaSkola.lv — Drifta apmācība bērniem, jauniešiem un ikvienam",
    description:
      "Apgūsti drifta mākslu drošā un iedvesmojošā vidē. Biedrība «Iespēju Sabiedrība», Liepāja.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="lv" className={`scroll-smooth bg-vi-bg-deep ${sora.className}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
