import React, { useEffect, useState } from "react";
import { ProfessionalGrid } from "../components/TeamGallery";
import { FALLBACK_PROFESSIONALS, Professional, TeamCategory, getProfessionals } from "../lib/team";

// Seções da página, na ordem em que aparecem.
const SECTIONS: { category: TeamCategory; title: string }[] = [
  { category: "founder", title: "Sócio fundador" },
  { category: "juridico", title: "Corpo jurídico" },
  { category: "conselho", title: "Conselho consultivo" },
  { category: "administrativo", title: "Equipe administrativa" },
];

// Página com todos os profissionais, no mesmo estilo da galeria da home.
export default function ProfessionalsPage() {
  const [team, setTeam] = useState<Professional[]>(FALLBACK_PROFESSIONALS);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Profissionais | Gouvêa dos Reis Advogados";
    getProfessionals().then(setTeam);
  }, []);

  return (
    <main className="pt-28 lg:pt-36 pb-20 lg:pb-24 bg-white">
      <div className="max-w-7xl mx-auto px-8 lg:px-12">
        <div className="mb-12 lg:mb-16 border-l-2 border-gdr-beige pl-6">
          <h1 className="text-2xl sm:text-3xl font-sans font-light text-gdr-dark leading-tight">Profissionais</h1>
        </div>

        <div className="space-y-16 lg:space-y-20">
          {SECTIONS.map(({ category, title }) => {
            const people = team.filter((p) => p.category === category);
            if (people.length === 0) return null;
            return (
              <section key={category} aria-labelledby={`secao-${category}`}>
                <h2
                  id={`secao-${category}`}
                  className="mb-6 lg:mb-8 text-[11px] uppercase tracking-[0.25em] text-gdr-dark/60 font-medium"
                >
                  {title}
                </h2>
                <ProfessionalGrid professionals={people} />
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
