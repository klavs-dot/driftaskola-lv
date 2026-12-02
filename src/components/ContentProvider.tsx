"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { defaultLocale, type Locale } from "@/i18n/config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ContentData = Record<string, any>;

interface ContentContextType {
  content: ContentData | null;
  loading: boolean;
  locale: Locale;
}

const ContentContext = createContext<ContentContextType>({
  content: null,
  loading: true,
  locale: defaultLocale,
});

export function useContent() {
  return useContext(ContentContext);
}

export function ContentProvider({
  children,
  initialContent,
  locale = defaultLocale,
}: {
  children: ReactNode;
  initialContent: ContentData;
  locale?: Locale;
}) {
  const [content, setContent] = useState<ContentData>(initialContent);
  const [loading, setLoading] = useState(false);

  // Keep SSR content if a fresh locale's file arrives (e.g. navigation).
  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  useEffect(() => {
    // The /api/content endpoint only serves the LV (base) file and is used to
    // pick up local admin edits. For translated locales we keep the SSR content.
    if (locale !== defaultLocale) {
      setLoading(false);
      return;
    }
    fetch("/api/content")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setContent(data);
        }
      })
      .catch(() => {
        // Use initial content on error
      })
      .finally(() => setLoading(false));
  }, [locale]);

  return (
    <ContentContext.Provider value={{ content, loading, locale }}>
      {children}
    </ContentContext.Provider>
  );
}
