import React, { useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { CLIENT_SECTORS } from "../data";
import { getPortfolioCases } from "../lib/sanity";
import { ClientSector } from "../types";

// Foto de cada solução (Unsplash, uso livre). Uma solução nova no CMS sem foto aqui usa a padrão.
const SECTOR_IMAGES: Record<string, { photo: string; alt: string }> = {
  "pagamento-variavel": { photo: "1758691737492-48e8fdd336f7", alt: "Equipe comemorando resultados no escritório" },
  "reforma-tributaria": { photo: "1772588627342-5ec373e236d8", alt: "Mãos segurando formulários fiscais ao lado de uma calculadora" },
  "nr-1": { photo: "1777059017582-51fec9335d35", alt: "Trabalhador de capacete ajustando uma estrutura metálica" },
  "lgpd-compliance": { photo: "1633265486064-086b219458ec", alt: "Cadeado dourado sobre um teclado de computador" },
  "penal-empresarial": { photo: "1635859890085-ec8cb5466806", alt: "Pessoa analisando documentos sobre uma mesa escura" },
  "gestao-passivos": { photo: "1768055104895-e6185762f2a9", alt: "Mãos analisando gráficos e números financeiros" },
};
const DEFAULT_IMAGE = { photo: "1431540015161-0bf868a2d407", alt: "Mesa de reunião em escritório" };

const imageUrl = (photo: string) =>
  `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=700&h=900&q=70`;

function SectorCard({ sector, hidden }: { sector: ClientSector; hidden?: boolean }) {
  const img = SECTOR_IMAGES[sector.id] || DEFAULT_IMAGE;
  const content = (
    <>
      <img
        src={imageUrl(img.photo)}
        alt={hidden ? "" : img.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-gdr-dark/90 via-gdr-dark/30 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 p-6 lg:p-7 flex items-end justify-between gap-3">
        <h3 className="text-lg lg:text-xl font-sans font-light text-white leading-snug">{sector.name}</h3>
        {sector.buttonLink && (
          <ArrowUpRight
            className="w-5 h-5 shrink-0 text-gdr-beige opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
            aria-hidden="true"
          />
        )}
      </div>
    </>
  );

  const box = "group relative block h-full overflow-hidden bg-gdr-dark";
  return sector.buttonLink ? (
    <a
      href={sector.buttonLink}
      target="_blank"
      rel="noopener noreferrer"
      className={box}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `${sector.name}: abrir presskit em nova aba`}
    >
      {content}
    </a>
  ) : (
    <div className={box}>{content}</div>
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
    <section id="portfolio" aria-labelledby="portfolio-titulo" className="py-24 bg-gdr-gray border-y border-gdr-border relative scroll-mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-8 lg:px-12">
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
