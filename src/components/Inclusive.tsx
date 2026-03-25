"use client";

import { useEffect, useRef, useState } from "react";
import { Accessibility } from "lucide-react";
import { useContent } from "@/components/ContentProvider";

export default function Inclusive() {
  const { content } = useContent();
  const c = content?.inclusive;
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="ieklausana"
      ref={sectionRef}
      className="relative py-32 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 -z-10" />

      {/* Accent overlay with special glow */}
      <div className="absolute inset-0 opacity-10 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-500/20 to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Accessibility Icon */}
        <div
          className={`flex justify-center mb-8 transition-all duration-700 ${
            isVisible
              ? "opacity-100 scale-100"
              : "opacity-0 scale-75"
          }`}
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-2xl shadow-orange-500/50">
            <Accessibility className="w-10 h-10" />
          </div>
        </div>

        {/* Main Heading */}
        <h2
          className={`text-4xl md:text-5xl lg:text-6xl font-bold text-center mb-6 transition-all duration-700 ${
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-orange-400">
            {c?.heading || "Drifts ir pieejams ikvienam"}
          </span>
        </h2>

        {/* Subheading */}
        <p
          className={`text-xl md:text-2xl text-center text-cyan-300 font-light mb-12 transition-all duration-700 delay-100 ${
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          {c?.subheading || "Iekļaušana un pieejamība ir mūsu pamatvērtības"}
        </p>

        {/* Accent Border */}
        <div className="mb-12">
          <div className="w-full h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent rounded-full opacity-50" />
        </div>

        {/* Rich Content Block */}
        <div
          className={`border-l-4 border-orange-500 pl-8 py-8 transition-all duration-700 delay-200 ${
            isVisible
              ? "opacity-100 translate-x-0"
              : "opacity-0 -translate-x-8"
          }`}
        >
          <div className="space-y-6 text-slate-100">
            {(c?.paragraphs || [
              "Biedrība \"Iespēju Sabiedrība\" ir radījusi iespēju piedzīvot drifta emocijas arī cilvēkiem ratiņkrēslos. Tas nav tikai sapnis — tas ir realitāte, kas mēs izveidojam katru dienu.",
              "Mēs ticam, ka fiziskas barjeras nedrīkst liegt iespēju sajust ātrumu, adrenalīnu un autosporta prieku. Katra persona ir vērta tāda pieredzes, neatkarīgi no tā, kāds viņu ķermenis ir vai kas tas var darīt.",
              "Ar pielāgotu aprīkojumu un individuālu pieeju mēs nodrošinām, ka ikviens var kļūt par daļu no drifta pasaules. Mūsu komanda darbojas, lai katram atrastu viņa ceļu uz šo neparasto sporta nozari.",
              "Tas nav tikai par braukšanu — tas ir par brīvību, drosmi, pašpārliecinātību un piederību. Tas ir par sajūtu \"es varu\" un \"es esmu daļa no kaut kā lielāka\".",
              "Mēs veidojam vidi, kurā katrs cilvēks tiek novērtēts un atbalstīts. Šeit tu nesi tikai drifti — tu esi apsveikts, tu esi svarīgs, tu esi mūsu komandas daļa.",
            ]).map((text: string, idx: number) => (
              <p key={idx} className="text-lg leading-relaxed font-light">{text}</p>
            ))}
          </div>
        </div>

        {/* Visual Accent Footer */}
        <div className="mt-12 pt-12 border-t border-orange-500/20">
          <div className="h-1 w-32 mx-auto bg-gradient-to-r from-orange-500 via-orange-400 to-cyan-400 rounded-full opacity-60" />
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-2 h-2 bg-orange-500 rounded-full opacity-20" />
      <div className="absolute bottom-20 right-12 w-3 h-3 bg-cyan-400 rounded-full opacity-20" />
    </section>
  );
}
