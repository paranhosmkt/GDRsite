import React, { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { PRACTICE_AREAS } from "../data";
import { PracticeArea } from "../types";
import { getPracticeAreas } from "../lib/sanity";
import { SELECT_AREA_EVENT } from "./AreasMarquee";

// Duas entradas logo abaixo do hero: quem chega entende em segundos
// se o escritório atende uma empresa ou uma família.
const ENTRIES = [
  {
    id: "empresas",
    title: "Para empresas",
    description:
      "Consultivo e contencioso nas questões do dia a dia e nas decisões estratégicas do negócio.",
    image:
      "https://images.unsplash.com/photo-1778594802738-afd08c515d0e?auto=format&fit=crop&w=1200&q=70",
    imagePosition: "object-[center_75%]",
    imageAlt: "Empresário de terno, de costas, olhando a cidade pela janela de vidro do escritório",
    cta: "Ver áreas para empresas",
    areaIds: [
      "trabalhista-empresarial",
      "tributario",
      "empresarial",
      "administrativo",
      "relacoes-gov",
      "lgpd-dpo",
      "criminal-empresarial",
      "valuation-due-diligence",
    ],
  },
  {
    id: "familias",
    title: "Para famílias e patrimônio",
    description:
      "Planejamento sucessório, organização do patrimônio e questões de família, tratados com discrição.",
    image:
      "https://images.unsplash.com/photo-1629885342406-2c8bc2bd7e8b?auto=format&fit=crop&crop=focalpoint&fp-x=0.42&fp-y=0.6&fp-z=1.6&w=1100&h=1220&q=70",
    imagePosition: "object-center",
    imageAlt: "Família abraçada ao ar livre no fim de tarde, com um bebê sorrindo no colo do pai",
    cta: "Ver áreas para famílias",
    areaIds: [
      "sucessao-familiar",
      "familia",
      "imobiliario",
      "previdenciario",
      "saude",
      "responsabilidade-civil",
    ],
  },
];

export default function AudienceEntries() {
  const [areas, setAreas] = useState<PracticeArea[]>(PRACTICE_AREAS);

  useEffect(() => {
    getPracticeAreas().then((data) => {
      if (data && data.length > 0) setAreas(data);
    });
  }, []);

  const titleOf = (id: string) => areas.find((a) => a.id === id)?.title;

  const openArea = (id: string) => {
    window.dispatchEvent(new CustomEvent(SELECT_AREA_EVENT, { detail: id }));
    const target = document.getElementById("atuacao");
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 85; // altura do cabeçalho
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  return (
    <section id="para-quem" aria-labelledby="para-quem-titulo" className="bg-white py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-8 lg:px-12">
        <div className="mb-8 lg:mb-10 border-l-2 border-gdr-beige pl-6">
          <h2
            id="para-quem-titulo"
            className="text-lg sm:text-xl font-sans font-light text-gdr-dark leading-tight"
          >
            Atuação para empresas e famílias
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {ENTRIES.map((entry) => {
            const entryAreas = entry.areaIds
              .map((id) => ({ id, title: titleOf(id) }))
              .filter((a): a is { id: string; title: string } => Boolean(a.title));

            return (
              <article
                key={entry.id}
                className="group relative min-h-[480px] lg:min-h-[560px] overflow-hidden bg-gdr-dark text-white flex flex-col justify-end"
              >
                <img
                  src={entry.image}
                  alt={entry.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 w-full h-full object-cover ${entry.imagePosition} transition-transform duration-[1200ms] ease-out group-hover:scale-105`}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-gdr-dark from-10% via-gdr-dark/85 via-50% to-gdr-dark/30"
                  aria-hidden="true"
                />

                <div className="relative z-10 p-8 lg:p-10 space-y-5">
                  <div className="space-y-3">
                    <h3 className="text-2xl lg:text-3xl font-sans font-light leading-tight">
                      {entry.title}
                    </h3>
                    <p className="text-sm text-white/75 leading-relaxed max-w-md">{entry.description}</p>
                  </div>

                  <ul className="flex flex-wrap gap-x-4 gap-y-2 max-w-lg">
                    {entryAreas.map((area) => (
                      <li key={area.id}>
                        <button
                          type="button"
                          onClick={() => openArea(area.id)}
                          className="text-xs text-white/80 hover:text-gdr-beige underline-offset-4 hover:underline transition-colors cursor-pointer"
                        >
                          {area.title}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => openArea(entry.areaIds[0])}
                    className="inline-flex items-center gap-2 border border-white/50 hover:border-white hover:bg-white hover:text-gdr-dark px-5 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer"
                  >
                    {entry.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
