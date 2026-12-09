import React, { useEffect, useState } from "react";
import { PRACTICE_AREAS } from "../data";
import { PracticeArea } from "../types";
import { getPracticeAreas } from "../lib/sanity";

// Evento ouvido pela seção de Áreas de Atuação para abrir a área clicada.
export const SELECT_AREA_EVENT = "gdr:select-area";

export default function AreasMarquee() {
  const [areas, setAreas] = useState<PracticeArea[]>(PRACTICE_AREAS);

  useEffect(() => {
    getPracticeAreas().then((data) => {
      if (data && data.length > 0) setAreas(data);
    });
  }, []);

  const openArea = (id: string) => {
    window.dispatchEvent(new CustomEvent(SELECT_AREA_EVENT, { detail: id }));
    const target = document.getElementById("atuacao");
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 85; // altura do cabeçalho
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  // A lista é repetida para a faixa rolar sem emenda; a cópia fica oculta para leitores de tela.
  const renderList = (copy: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
      {areas.map((area) => (
        <li key={`${copy ? "b" : "a"}-${area.id}`} className="flex items-center">
          <button
            type="button"
            onClick={() => openArea(area.id)}
            tabIndex={copy ? -1 : undefined}
            className="px-6 sm:px-8 py-5 text-[11px] sm:text-xs uppercase tracking-[0.25em] font-medium text-gdr-dark/70 hover:text-gdr-dark whitespace-nowrap transition-colors cursor-pointer"
          >
            {area.title}
          </button>
          <span className="w-1 h-1 rotate-45 bg-gdr-beige shrink-0" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <nav
      aria-label="Áreas de atuação"
      className="gdr-marquee relative bg-white border-b border-gdr-border overflow-hidden"
    >
      <div className="gdr-marquee-track flex w-max">
        {renderList(false)}
        {renderList(true)}
      </div>
      {/* Bordas suavizadas nas laterais */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent" />
    </nav>
  );
}
