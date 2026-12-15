import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CLIENT_SECTORS } from "../data";
import { getPortfolioCases } from "../lib/sanity";
import { ClientSector } from "../types";
import { portfolioImage, portfolioImageAlt, portfolioPath } from "../lib/portfolio";

// Caixa de uma solução: imagem, nome e o botão "Ver presskit", que abre a página da solução.
export function SectorCard({ sector, hidden }: { sector: ClientSector; hidden?: boolean }) {
  return (
    <Link
      to={portfolioPath(sector)}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `${sector.name}: ver presskit`}
      className="group relative block h-full overflow-hidden bg-gdr-dark"
    >
      <img
        src={portfolioImage(sector, 700, 900)}
        alt={hidden ? "" : portfolioImageAlt(sector)}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-gdr-dark/90 via-gdr-dark/40 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 p-6 lg:p-7 space-y-4">
        <h3 className="text-lg lg:text-xl font-sans font-light text-white leading-snug">{sector.name}</h3>
        <span className="inline-flex items-center gap-2 whitespace-nowrap border border-white/50 group-hover:border-white group-hover:bg-white group-hover:text-gdr-dark text-white px-4 py-2.5 text-[10px] uppercase tracking-widest font-semibold transition-colors">
          Ver presskit
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
}

// Portfólio: carrossel que passa devagar com uma caixa (imagem e nome) por solução.
// Para ao passar o mouse; quem pede menos movimento no sistema rola com o dedo ou a barra.
export default function Portfolio() {
  const [portfolioCases, setPortfolioCases] = useState<ClientSector[]>(CLIENT_SECTORS);

  useEffect(() => {
    getPortfolioCases().then((data) => {
      if (data && data.length > 0) setPortfolioCases(data);
    });
  }, []);

  // A lista vai duas vezes na faixa para o giro não ter emenda.
  const loop = [...portfolioCases, ...portfolioCases];

  return (
    <section id="portfolio" aria-labelledby="portfolio-titulo" className="py-16 sm:py-24 bg-gdr-gray border-y border-gdr-border relative scroll-mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-8 lg:mb-10 border-l-2 border-gdr-beige pl-6">
          <h2 id="portfolio-titulo" className="text-lg sm:text-xl font-sans font-light text-gdr-dark leading-tight">
            Portfólio
          </h2>
        </div>

        <div className="gdr-marquee overflow-hidden" aria-label="Soluções do portfólio">
          <ul
            className="gdr-marquee-track flex w-max gap-6 pr-6"
            style={{ animationDuration: `${portfolioCases.length * 9}s` }}
          >
            {loop.map((sector, i) => {
              const copy = i >= portfolioCases.length;
              return (
                <li
                  key={`${sector.id}-${i}`}
                  aria-hidden={copy || undefined}
                  id={copy ? undefined : `portfolio-sector-${sector.id}`}
                  className="shrink-0 w-[72vw] sm:w-[42vw] lg:w-[calc((min(100vw,80rem)-6rem-4.5rem)/4)] aspect-[3/4]"
                >
                  <SectorCard sector={sector} hidden={copy} />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
