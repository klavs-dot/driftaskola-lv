"use client";

import { ContentProvider } from "@/components/ContentProvider";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Programs from "@/components/Programs";
import InclusiveSpotlight from "@/components/InclusiveSpotlight";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ClientPage({ initialContent }: { initialContent: Record<string, any> }) {
  return (
    <ContentProvider initialContent={initialContent}>
      <main>
        <Navbar />
        <Hero />
        <Programs />
        <InclusiveSpotlight />
        <Contact />
        <Footer />
      </main>
    </ContentProvider>
  );
}
