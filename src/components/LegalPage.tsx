"use client";

import React from "react";
import Link from "next/link";
import { useContent } from "@/components/ContentProvider";
import { localizedHref, type Locale } from "@/i18n/config";

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  paragraphsAfter?: string[];
};

type LegalContent = {
  title: string;
  effectiveDate?: string;
  sections: LegalSection[];
};

/**
 * Render inline markup inside legal text:
 *   **bold**        → highlighted span
 *   [label](url)    → internal next/link (locale-aware) or external/mailto <a>
 */
function renderInline(text: string, locale: Locale): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    if (!part) return null;

    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) {
      return (
        <span key={i} className="text-white font-semibold">
          {bold[1]}
        </span>
      );
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, url] = link;
      if (url.startsWith("/")) {
        return (
          <Link
            key={i}
            href={localizedHref(url, locale)}
            className="text-[#00d4ff] hover:underline"
          >
            {label}
          </Link>
        );
      }
      const external = url.startsWith("http");
      return (
        <a
          key={i}
          href={url}
          className="text-[#00d4ff] hover:underline"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export default function LegalPage({ page }: { page: string }) {
  const { content, locale } = useContent();
  const legal = content?.ui?.legal?.[page] as LegalContent | undefined;

  if (!legal) return null;

  const { title, effectiveDate, sections } = legal;

  return (
    <section className="relative py-16 md:py-24 section-gradient overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 -right-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-24 -left-24 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        <div className={`text-center ${effectiveDate ? "mb-10" : "mb-12"}`}>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 gradient-text inline-block">
            {title}
          </h1>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
          {effectiveDate && (
            <p className="mt-6 text-gray-500 text-sm">{effectiveDate}</p>
          )}
        </div>

        <div className="glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-6 md:p-10 space-y-10">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-xl md:text-2xl font-bold text-white mb-3">
                {s.heading}
              </h2>
              <div className="text-gray-300 leading-relaxed">
                {s.paragraphs?.map((p, i) => (
                  <p key={`p-${i}`} className={i > 0 ? "mt-3" : undefined}>
                    {renderInline(p, locale)}
                  </p>
                ))}
                {s.list && (
                  <ul
                    className={`space-y-2${
                      s.paragraphs?.length ? " mt-3" : ""
                    }`}
                  >
                    {s.list.map((t, i) => (
                      <li key={`l-${i}`} className="flex gap-2">
                        <span className="text-[#ff6b00] flex-shrink-0">•</span>
                        <span>{renderInline(t, locale)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.paragraphsAfter?.map((p, i) => (
                  <p key={`pa-${i}`} className="mt-3">
                    {renderInline(p, locale)}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
