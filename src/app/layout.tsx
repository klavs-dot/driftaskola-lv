import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="lv" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
