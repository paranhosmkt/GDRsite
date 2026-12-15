import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FALLBACK_PROFESSIONALS, Professional, getProfessionals } from "../lib/team";

// Linha de apoio do cartão: área para advogados, cargo para a equipe administrativa.
function cardSubtitle(p: Professional): string {
  if (p.category === "founder") return "Sócio fundador · In memoriam";
  if (p.category === "administrativo") return p.role;
  return p.area;
}

// Cartão usado na home e na página de profissionais: foto, nome e área.
export function ProfessionalCard({ professional: p }: { professional: Professional }) {
  // Fotos com as cores originais; só o fundador (in memoriam) segue em preto e branco.
  const alwaysGray = p.category === "founder";
  return (
    <Link to={`/profissionais/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-gdr-gray">
        <img
          src={p.imageUrl}
          alt={p.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.03] ${
            alwaysGray ? "grayscale" : ""
          }`}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-gdr-dark/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          aria-hidden="true"
        />
      </div>
      <div className="pt-4 space-y-1">
        <h3 className="text-sm sm:text-base font-sans font-medium text-gdr-dark group-hover:text-gdr-beige transition-colors">
          {p.name}
        </h3>
        <p className="text-[11px] sm:text-xs text-gdr-dark/60 leading-snug line-clamp-2">{cardSubtitle(p)}</p>
      </div>
    </Link>
  );
}

// Grade de cartões com o mesmo espaçamento da home.
export function ProfessionalGrid({ professionals }: { professionals: Professional[] }) {
  return (
    <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 lg:gap-y-10">
      {professionals.map((p) => (
        <li key={p.slug}>
          <ProfessionalCard professional={p} />
        </li>
      ))}
    </ul>
  );
}

// Galeria da home: somente o corpo jurídico, com link para a página de cada advogado.
export default function TeamGallery() {
  const [team, setTeam] = useState<Professional[]>(FALLBACK_PROFESSIONALS);

  useEffect(() => {
    getProfessionals().then(setTeam);
  }, []);

  const lawyers = team.filter((p) => p.category === "juridico");

  return (
    <section id="equipe" aria-labelledby="equipe-titulo" className="bg-white pb-14 sm:pb-20 lg:pb-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-8 lg:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="border-l-2 border-gdr-beige pl-6">
            <h2
              id="equipe-titulo"
              className="text-lg sm:text-xl font-sans font-light text-gdr-dark leading-tight"
            >
              Nossa equipe jurídica
            </h2>
          </div>
          <Link
            to="/profissionais"
            className="inline-flex items-center gap-2 self-start sm:self-auto text-[10px] sm:text-xs uppercase tracking-widest font-semibold text-gdr-dark hover:text-gdr-beige transition-colors"
          >
            Ver todos os profissionais
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <ProfessionalGrid professionals={lawyers} />
      </div>
    </section>
  );
}
