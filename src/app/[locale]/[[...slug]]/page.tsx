import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import Hero from "@/components/Hero";
import HomeOverview from "@/components/HomeOverview";
import Programs from "@/components/Programs";
import About from "@/components/About";
import Members from "@/components/Members";
import MembershipForm from "@/components/MembershipForm";
import MusuDraugi from "@/components/MusuDraugi";
import Contact from "@/components/Contact";
import DonateForm from "@/components/DonateForm";
import TrainingSignup from "@/components/TrainingSignup";
import LegalPage from "@/components/LegalPage";

import { getContent } from "@/lib/content";
import { isLocale, defaultLocale } from "@/i18n/config";
import { buildSeoMetadata } from "@/lib/seo";
import { NOINDEX_SLUGS, type Locale } from "@/lib/seoRoutes";

export const dynamic = "force-dynamic";

type RouteDef = {
  // Key into content.ui.meta for this page's <title>/<description>.
  metaKey: string;
  render: () => ReactNode;
  // Held out of search indexes (mirrors the LV /pieteikties-treninam page).
  noindex?: boolean;
};

// Single source of truth for the localized page slugs. Slugs stay identical
// across locales (only locale-prefixed), mirroring the LV (site) route tree.
const ROUTES: Record<string, RouteDef> = {
  "": { metaKey: "home", render: () => (<><Hero /><HomeOverview /></>) },
  programmas: { metaKey: "programmas", render: () => <Programs /> },
  "par-biedribu": { metaKey: "parBiedribu", render: () => <About /> },
  biedri: { metaKey: "biedri", render: () => <Members /> },
  "klut-par-biedru": { metaKey: "klutParBiedru", render: () => <MembershipForm /> },
  "musu-draugi": { metaKey: "musuDraugi", render: () => <MusuDraugi /> },
  ziedot: { metaKey: "ziedot", render: () => <DonateForm /> },
  kontakti: { metaKey: "kontakti", render: () => <Contact /> },
  "pieteikties-treninam": {
    metaKey: "pieteiktiesTreninam",
    render: () => <TrainingSignup />,
  },
  "norekinu-kartiba": {
    metaKey: "norekinuKartiba",
    render: () => <LegalPage page="norekinuKartiba" />,
  },
  "atteikuma-tiesibas": {
    metaKey: "atteikumaTiesibas",
    render: () => <LegalPage page="atteikumaTiesibas" />,
  },
  "lietosanas-noteikumi": {
    metaKey: "lietosanasNoteikumi",
    render: () => <LegalPage page="lietosanasNoteikumi" />,
  },
  "privatuma-politika": {
    metaKey: "privatumaPolitika",
    render: () => <LegalPage page="privatumaPolitika" />,
  },
};

type PageParams = { locale: string; slug?: string[] };

function routeKey(slug?: string[]): string {
  return (slug ?? []).join("/");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || locale === defaultLocale) return {};

  const key = routeKey(slug);
  const def = ROUTES[key];
  if (!def) return {};

  const content = await getContent(locale);
  const ui = (content.ui ?? {}) as {
    meta?: Record<string, { title?: string; description?: string }>;
  };
  const meta = ui.meta?.[def.metaKey] ?? {};

  return buildSeoMetadata({
    locale: locale as Locale,
    slug: key,
    title: meta.title ?? "",
    description: meta.description ?? "",
    noindex: def.noindex || (NOINDEX_SLUGS as readonly string[]).includes(key),
  });
}

export default async function LocalePage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || locale === defaultLocale) notFound();

  const def = ROUTES[routeKey(slug)];
  if (!def) notFound();

  return def.render();
}
