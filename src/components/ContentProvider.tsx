"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ContentData = Record<string, any>;

interface ContentContextType {
  content: ContentData | null;
  loading: boolean;
}

const ContentContext = createContext<ContentContextType>({
  content: null,
  loading: true,
});

export function useContent() {
  return useContext(ContentContext);
}

export function ContentProvider({ children, initialContent }: { children: ReactNode; initialContent: ContentData }) {
  const [content, setContent] = useState<ContentData>(initialContent);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Optionally refresh from API on client side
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
  }, []);

  return (
    <ContentContext.Provider value={{ content, loading }}>
      {children}
    </ContentContext.Provider>
  );
}
