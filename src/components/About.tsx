"use client";

import { useEffect, useRef, useState } from "react";
import { useContent } from "@/components/ContentProvider";

export default function About() {
  const { content } = useContent();
  const c = content?.about;
  const sectionRef = useRef<HTMLElement>(null);
  const [visibleItems, setVisibleItems] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute("data-index") || "0");
            setVisibleItems((prev) => {
              const newState = [...prev];
              newState[index] = true;
              return newState;
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    const items = sectionRef.current?.querySelectorAll("[data-reveal]");
    items?.forEach((item) => observer.observe(item));

    return () => items?.forEach((item) => observer.unobserve(item));
  }, []);

  return (
    <section
      ref={sectionRef}
      id="par-mums"
      className="relative py-20 px-4 sm:px-6 lg:px-8 section-gradient"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Section Heading */}
        <div
          data-reveal
          data-index="0"
          className={`mb-16 transition-all duration-1000 ${
            visibleItems[0]
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-10"
          }`}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {c?.sectionTitle || "Par biedrību «Iespēju Sabiedrība»"}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#ff6b00] to-transparent rounded-full"></div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Left Column - Main Text */}
          <div
            data-reveal
            data-index="1"
            className={`transition-all duration-1000 delay-200 ${
              visibleItems[1]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10">
              <h3 className="text-2xl font-bold text-[#ff6b00] mb-6">
                {c?.whoWeAre?.title || "Kas mēs esam"}
              </h3>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                {c?.whoWeAre?.text1 || "Mēs esam biedrība, kas veltīta aktīvas atpūtas, sporta un tehniskas domāšanas popularizēšanai. Mūsu mērķis ir veicināt jauniešu iesaisti un personīgo izaugsmi autosporta un drifta virzienā. Caur inovatīviem mācību programmu un praksi ar reāliem simulatoriem, mēs atveram durvis pasaulei, kurā kombinējas vienkārši sākotnējie principi ar augstu tehnisko prasmi."}
              </p>
              <p className="text-gray-300 text-lg leading-relaxed">
                {c?.whoWeAre?.text2 || "Biedrības darbību spēkpilnā komanda organizē un īsteno visus mūsu projektus, nodrošinot drošu, vērtīgu un iedvesmojošu vidi katram dalībniekam. Mēs ticam, ka autosports var mainīt dzīves un veidot nākotnes līderus."}
              </p>
            </div>
          </div>

          {/* Right Column - Purpose & Audience */}
          <div
            data-reveal
            data-index="2"
            className={`transition-all duration-1000 delay-300 ${
              visibleItems[2]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10">
              <h3 className="text-2xl font-bold text-[#ff6b00] mb-6">
                {c?.whyCreated?.title || "Kāpēc mēs izveidoti"}
              </h3>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                {c?.whyCreated?.text || "Biedrība «Iespēju Sabiedrība» tika dibināta ar skaidru mērķi — dotu iespēju bērniem, jauniešiem un cilvēkiem ar invaliditāti piedzīvot autosporta pasauli vienlīdzīgi. Mēs ticam, ka talants un skaistums nav atkarīgs no vecuma vai fiziskajām iespējām."}
              </p>
              <div className="space-y-4">
                <div>
                  <h4 className="text-[#ff6b00] font-semibold mb-2">
                    {c?.whyCreated?.audienceTitle || "Kam mēs strādājam:"}
                  </h4>
                  <ul className="text-gray-300 space-y-2 text-base">
                    {(c?.whyCreated?.audiences || ["Bērniem no 1. klases", "Jauniešiem un jauniem pieaugušajiem", "Cilvēkiem ratiņkrēslos un ar invaliditāti", "Visiem interesentiem, kas meklē jaunas izaicinājumus"]).map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-[#ff6b00] mr-3 mt-1">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Values & Why Drifting */}
        <div className="grid lg:grid-cols-2 gap-8">
          <div
            data-reveal
            data-index="3"
            className={`transition-all duration-1000 delay-400 ${
              visibleItems[3]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10">
              <h3 className="text-2xl font-bold text-[#ff6b00] mb-6">
                {c?.whatWeGive?.title || "Ko mēs vēlamies dot"}
              </h3>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                {c?.whatWeGive?.text || "Driftošana un autosports nav tikai par braukšanu. Tas ir par attīstību, pašatklāšanu un iespēju gūšanu. Mēs cenšamies dot mūsu dalībniekiem:"}
              </p>
              <ul className="space-y-3">
                {(c?.whatWeGive?.items || [
                  { title: "Pārliecību par sevi", text: "katrs dalībnieks ir vērtīgs un spējīgs" },
                  { title: "Disciplīnu un atbildību", text: "pamatīgas un nepieciešamas rīcības prasmes" },
                  { title: "Koordināciju un prasmes", text: "reālas, nozīmīgas tehniskās iemaņas" },
                  { title: "Prieku un motivāciju", text: "to, kas padara dzīvi jēgpilnu" }
                ]).map((item: any, idx: number) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-[#ff6b00] font-bold mr-4 text-xl">✓</span>
                    <span className="text-gray-300">
                      <strong className="text-white">{item.title}</strong> — {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            data-reveal
            data-index="4"
            className={`transition-all duration-1000 delay-500 ${
              visibleItems[4]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10">
              <h3 className="text-2xl font-bold text-[#ff6b00] mb-6">
                {c?.whyDrift?.title || "Kāpēc drifts"}
              </h3>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                {c?.whyDrift?.text1 || "Drifts un autosporta simulācijas ir ne tikai pievilcīgs izaicinājums — tās ir mērķtiecīgs instruments personīgai un intelektuālai izaugsmei. Simulators nodrošina drošu, kontrolētu vidi, kur katrs var mācīties bez riska, eksperimentēt bez bailēm un attīstīties ar katru sesiju."}
              </p>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                {c?.whyDrift?.text2 || "Caur tehniskajām prasībām, stratēģiskajām lēmuma pieņemšanas prasmēm un disciplīnētajiem vingrinājumiem, drifts kļūst par skolu dzīvei. Tas iemāca saskaņu starp prātu, ķermeni un aprīkojumu — principus, kas pārnēsājas uz jebkuru dzīves aspektu."}
              </p>
              <div className="bg-gradient-to-r from-[#ff6b00]/20 to-transparent rounded-lg p-4 border border-[#ff6b00]/20">
                <p className="text-gray-300 text-sm">
                  <strong className="text-[#ff6b00]">Reģistrācijas dati:</strong><br />
                  Reģ. Nr. 40008341122<br />
                  Liepāja, Latvija
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
