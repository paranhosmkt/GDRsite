import React, { useEffect, useState } from "react";
import { ProfessionalGrid } from "../components/TeamGallery";
import PageHero from "../components/PageHero";
import { FALLBACK_PROFESSIONALS, Professional, TeamCategory, getProfessionals } from "../lib/team";

// Seções da página, na ordem em que aparecem.
const SECTIONS: { category: TeamCategory; title: string }[] = [
  { category: "founder", title: "Sócio fundador" },
  { category: "juridico", title: "Nossa equipe jurídica" },
  { category: "conselho", title: "Conselho consultivo" },
  { category: "administrativo", title: "Equipe administrativa" },
];

const PROFESSIONALS_IMAGE =
  "https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=1920&q=70";

// Página com todos os profissionais, no mesmo estilo da galeria da home.
export default function ProfessionalsPage() {
  const [team, setTeam] = useState<Professional[]>(FALLBACK_PROFESSIONALS);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Profissionais | Gouvêa dos Reis Advogados";
    getProfessionals().then(setTeam);
  }, []);

  return (
    <main className="bg-white">
      <PageHero title="Profissionais" crumb="Profissionais" image={PROFESSIONALS_IMAGE} />
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-14 lg:pt-20 pb-20 lg:pb-24">
        <div className="space-y-14 lg:space-y-20">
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
