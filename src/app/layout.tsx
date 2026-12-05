import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { isLocale, defaultLocale } from "@/i18n/config";
import { OG_IMAGE, SITE_URL } from "@/lib/seoRoutes";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Drifta skola Liepājā — DriftaSkola.lv",
  description:
    "Iekļaujoša drifta skola Liepājā bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti. Uzzini, kā pieteikties.",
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
    title: "Drifta skola Liepājā — DriftaSkola.lv",
    description:
      "Iekļaujoša drifta skola Liepājā bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti.",
    url: SITE_URL,
    siteName: "DriftaSkola.lv",
    locale: "lv_LV",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "DriftaSkola.lv — iekļaujoša drifta skola Liepājā",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Drifta skola Liepājā — DriftaSkola.lv",
    description:
      "Iekļaujoša drifta skola Liepājā bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti.",
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#ff6b00",
};

// LV is served at the root; EN/LT/ET are URL-prefixed. The active locale comes
// from the request pathname (exposed by middleware as x-pathname) so each
// language page declares the correct <html lang>.
function langFromPath(pathname: string) {
  const seg = pathname.split("/")[1];
  return isLocale(seg) && seg !== defaultLocale ? seg : defaultLocale;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const lang = langFromPath(headerList.get("x-pathname") || "/");

  return (
    <html lang={lang} className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <JsonLd type="sitewide" />
        {children}
      </body>
    </html>
  );
}
