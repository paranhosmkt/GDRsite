import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PRACTICE_AREAS } from "../data";
import { PracticeArea } from "../types";
import { getPracticeAreas } from "../lib/sanity";
import { AREA_AUDIENCES, areaImage, areaImageAlt, areaPath, audienceAnchor } from "../lib/areas";

// Caixa de uma área: imagem e nome, com link para a página da área.
export function AreaCard({ area }: { area: PracticeArea }) {
  return (
    <Link
      to={areaPath(area)}
      className="group relative block aspect-[4/3] sm:aspect-[8/3] overflow-hidden bg-gdr-dark"
    >
      <img
        src={areaImage(area, 800)}
        alt={areaImageAlt(area)}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-gdr-dark/90 via-gdr-dark/40 to-gdr-dark/10 transition-colors duration-500 group-hover:from-gdr-dark"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5 flex items-end justify-between gap-3">
        <h3 className="text-sm sm:text-base lg:text-lg font-sans font-light text-white leading-snug">{area.title}</h3>
        <ArrowRight className="w-4 h-4 shrink-0 text-gdr-beige opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
      </div>
    </Link>
  );
}

// Seção da home com todas as áreas de atuação em caixas.
export default function PracticeAreas() {
  const [areas, setAreas] = useState<PracticeArea[]>(PRACTICE_AREAS);

  useEffect(() => {
    getPracticeAreas().then((data) => {
      if (data && data.length > 0) setAreas(data);
    });
  }, []);

  // Áreas separadas por público ("Para empresas" e "Para famílias e patrimônio").
  // Uma área nova no CMS que ainda não esteja em nenhum grupo aparece em "Outras áreas".
  const grouped = new Set<string>(AREA_AUDIENCES.flatMap((g) => [...g.areaIds]));
  const groups = [
    ...AREA_AUDIENCES.map((g) => ({
      id: g.id as string,
      label: g.label as string,
      anchor: audienceAnchor(g.id),
      areas: g.areaIds
        .map((id) => areas.find((a) => a.id === id))
        .filter((a): a is PracticeArea => Boolean(a)),
    })),
    {
      id: "outras",
      label: "Outras áreas",
      anchor: "atuacao-outras",
      areas: areas.filter((a) => !grouped.has(a.id)),
    },
  ].filter((g) => g.areas.length > 0);

  return (
    <section id="atuacao" aria-labelledby="atuacao-titulo" className="py-14 sm:py-20 lg:py-24 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-8 lg:mb-10 border-l-2 border-gdr-beige pl-6">
          <h2 id="atuacao-titulo" className="text-lg sm:text-xl font-sans font-light text-gdr-dark leading-tight">
            Áreas de atuação
          </h2>
        </div>

        <div className="space-y-12 lg:space-y-14">
          {groups.map((group) => (
            <div key={group.id} id={group.anchor} className="scroll-mt-24">
              <h3 className="mb-5 text-[11px] uppercase tracking-[0.25em] text-gdr-dark/60 font-semibold">
                {group.label}
              </h3>
              <ul className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {group.areas.map((area) => (
                  <li key={area.id}>
                    <AreaCard area={area} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
