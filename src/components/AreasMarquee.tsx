import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PRACTICE_AREAS } from "../data";
import { PracticeArea } from "../types";
import { getPracticeAreas } from "../lib/sanity";
import { areaPath } from "../lib/areas";

// Mantido por compatibilidade com componentes antigos; as áreas agora têm página própria.
export const SELECT_AREA_EVENT = "gdr:select-area";

export default function AreasMarquee() {
  const [areas, setAreas] = useState<PracticeArea[]>(PRACTICE_AREAS);

  useEffect(() => {
    getPracticeAreas().then((data) => {
      if (data && data.length > 0) setAreas(data);
    });
  }, []);

  // A lista é repetida para a faixa rolar sem emenda; a cópia fica oculta para leitores de tela.
  const renderList = (copy: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
      {areas.map((area) => (
        <li key={`${copy ? "b" : "a"}-${area.id}`} className="flex items-center">
          <Link
            to={areaPath(area)}
            tabIndex={copy ? -1 : undefined}
            className="px-6 sm:px-8 py-5 text-[11px] sm:text-xs uppercase tracking-[0.25em] font-medium text-gdr-dark/70 hover:text-gdr-dark whitespace-nowrap transition-colors cursor-pointer"
          >
            {area.title}
          </Link>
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
