"use client";

import { ContentProvider } from "@/components/ContentProvider";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Mission from "@/components/Mission";
import Activities from "@/components/Activities";
import WhyMatters from "@/components/WhyMatters";
import Inclusive from "@/components/Inclusive";
import Youth from "@/components/Youth";
import Simulator from "@/components/Simulator";
import Tricycles from "@/components/Tricycles";
import CallToAction from "@/components/CallToAction";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ClientPage({ initialContent }: { initialContent: Record<string, any> }) {
  return (
    <ContentProvider initialContent={initialContent}>
      <main>
        <Navbar />
        <Hero />
        <About />
        <Mission />
        <Activities />
        <WhyMatters />
        <Inclusive />
        <Youth />
        <Simulator />
        <Tricycles />
        <CallToAction />
        <Contact />
        <Footer />
      </main>
    </ContentProvider>
  );
}
