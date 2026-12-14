import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Download } from "lucide-react";
import { CLIENT_SECTORS, PRACTICE_AREAS } from "../data";
import { ClientSector, PracticeArea } from "../types";
import { getPortfolioCases, getPracticeAreas } from "../lib/sanity";
import { FALLBACK_PROFESSIONALS, Professional, getProfessionals } from "../lib/team";
import { areaHeading, matchesAreaTeam } from "../lib/areas";
import {
  findSector,
  portfolioAreaId,
  portfolioImage,
  portfolioImageAlt,
  portfolioPath,
  portfolioSeoDescription,
  portfolioSeoTitle,
} from "../lib/portfolio";
import { applyPageSeo } from "../lib/seo";
import { AreaCard } from "../components/PracticeAreas";
import { SectorCard } from "../components/Portfolio";

// Página de uma solução do portfólio: o que é, como o escritório atua e o presskit para baixar.
export default function PortfolioPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [sectors, setSectors] = useState<ClientSector[]>(CLIENT_SECTORS);
  const [areas, setAreas] = useState<PracticeArea[]>(PRACTICE_AREAS);
  const [team, setTeam] = useState<Professional[]>(FALLBACK_PROFESSIONALS);

  useEffect(() => {
    getPortfolioCases().then((data) => {
      if (data && data.length > 0) setSectors(data);
    });
    getPracticeAreas().then((data) => {
      if (data && data.length > 0) setAreas(data);
    });
    getProfessionals().then(setTeam);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const sector = findSector(sectors, slug);
  const area = useMemo(() => {
    const id = sector && portfolioAreaId(sector);
    return id ? areas.find((a) => a.id === id) : undefined;
  }, [sector, areas]);
  const lawyers = useMemo(
    () =>
      area
        ? team.filter((p) => (p.category === "juridico" || p.category === "conselho") && matchesAreaTeam(area, p))
        : [],
    [area, team]
  );
  const others = useMemo(() => (sector ? sectors.filter((s) => s.id !== sector.id) : []), [sector, sectors]);

  useEffect(() => {
    if (!sector) return applyPageSeo({ title: "Solução não encontrada | Gouvêa dos Reis Advogados", noindex: true });
    const url = `${window.location.origin}${portfolioPath(sector)}`;
    return applyPageSeo({
      title: portfolioSeoTitle(sector),
      description: portfolioSeoDescription(sector),
      url,
      image: portfolioImage(sector, 1200, 630),
      type: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${url}#service`,
          name: sector.name,
          serviceType: sector.name,
          description: sector.description,
          url,
          areaServed: { "@type": "State", name: "Santa Catarina" },
          provider: {
            "@type": "LegalService",
            name: "Gouvêa dos Reis Advogados",
            url: `${window.location.origin}/`,
          },
        },
      ],
    });
  }, [sector]);

  if (!sector) {
    return (
      <main className="pt-36 pb-24 min-h-[70vh] bg-white">
        <div className="max-w-3xl mx-auto px-8 text-center space-y-6">
          <h1 className="text-2xl sm:text-3xl font-sans font-light text-gdr-dark">Solução não encontrada</h1>
          <p className="text-sm text-gdr-dark/60">O endereço acessado não corresponde a uma solução do portfólio.</p>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 bg-gdr-dark text-white px-6 py-3 text-xs uppercase tracking-widest font-semibold hover:bg-gdr-beige hover:text-gdr-dark transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ver portfólio
          </Link>
        </div>
      </main>
    );
  }

  const presskit = sector.buttonLink ? (
    <a
      href={sector.buttonLink}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-gdr-beige text-gdr-dark px-6 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-white transition-colors"
    >
      <Download className="w-3.5 h-3.5" />
      Baixar presskit
    </a>
  ) : null;

  return (
    <main className="bg-white">
      {/* Abertura com a imagem da solução */}
      <section className="relative bg-gdr-dark text-white pt-32 lg:pt-40 pb-14 lg:pb-20 overflow-hidden">
        <img
          src={portfolioImage(sector, 1920)}
          alt={portfolioImageAlt(sector)}
          width={1920}
          height={1080}
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gdr-dark/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-gdr-dark lg:from-30% lg:via-gdr-dark/80 lg:to-gdr-dark/30" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-8 lg:px-12">
          <nav aria-label="Trilha de navegação" className="mb-8 text-[11px] uppercase tracking-widest text-white/60">
            <Link to="/portfolio" className="hover:text-white transition-colors">
              Portfólio
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/90">{sector.name}</span>
          </nav>
          <div className="max-w-2xl space-y-5">
            <p className="text-[11px] uppercase tracking-[0.25em] text-gdr-beige font-medium">Portfólio</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-light leading-tight">{sector.name}</h1>
            {sector.representativeness && (
              <p className="text-sm sm:text-base text-white/80 font-light leading-relaxed">{sector.representativeness}</p>
            )}
            <div className="flex flex-wrap gap-3">
              {presskit}
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 border border-white/50 hover:border-white hover:bg-white hover:text-gdr-dark px-6 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold transition-colors"
              >
                Fale com o escritório
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sobre a solução + profissionais */}
      <section className="max-w-7xl mx-auto px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-7 space-y-8">
            {sector.description && (
              <div className="space-y-4">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Sobre a solução</h2>
                <p className="text-sm sm:text-[15px] text-gdr-dark/80 font-light leading-relaxed">{sector.description}</p>
              </div>
            )}

            {sector.highlights && sector.highlights.length > 0 && (
              <div className="border-t border-gdr-border pt-8 space-y-5">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Como atuamos</h2>
                <ul className="space-y-3">
                  {sector.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 p-1 border border-gdr-beige text-gdr-dark shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span className="text-sm text-gdr-dark/80 font-light leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {area && (
              <div className="border-t border-gdr-border pt-8 space-y-5">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Área de atuação</h2>
                <div className="max-w-sm">
                  <AreaCard area={area} />
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-8">
            {lawyers.length > 0 && (
              <div className="space-y-5">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">
                  {lawyers.length === 1 ? "Profissional responsável" : "Profissionais responsáveis"}
                </h2>
                <ul className="space-y-3">
                  {lawyers.map((p) => (
                    <li key={p.slug}>
                      <Link
                        to={`/profissionais/${p.slug}`}
                        className="group flex items-center gap-4 border border-gdr-border hover:border-gdr-beige p-3 transition-colors"
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-16 h-20 object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-500"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gdr-dark group-hover:text-gdr-beige transition-colors">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-gdr-dark/60 leading-snug line-clamp-2">{p.area}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-gdr-gray border border-gdr-border p-6 space-y-4">
              <p className="text-sm text-gdr-dark font-medium">Quer conhecer a solução em detalhes?</p>
              <p className="text-xs text-gdr-dark/60 font-light leading-relaxed">
                {sector.buttonLink
                  ? "Baixe o presskit ou fale com o escritório pelo formulário de contato."
                  : "Fale com o escritório pelo formulário de contato ou pelos canais oficiais."}
                {area ? ` Saiba mais em ${areaHeading(area)}.` : ""}
              </p>
              <div className="flex flex-wrap gap-3">
                {sector.buttonLink && (
                  <a
                    href={sector.buttonLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-gdr-dark text-white px-5 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-gdr-beige hover:text-gdr-dark transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar presskit
                  </a>
                )}
                <Link
                  to="/contato"
                  className="inline-flex items-center gap-2 border border-gdr-dark text-gdr-dark px-5 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-gdr-dark hover:text-white transition-colors"
                >
                  Fale com o escritório
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Outras soluções */}
      {others.length > 0 && (
        <section aria-labelledby="outras-solucoes" className="bg-gdr-gray border-t border-gdr-border py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-8 lg:px-12">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div className="border-l-2 border-gdr-beige pl-6">
                <h2 id="outras-solucoes" className="text-lg sm:text-xl font-sans font-light text-gdr-dark">
                  Outras soluções
                </h2>
              </div>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-widest font-semibold text-gdr-dark hover:text-gdr-beige transition-colors"
              >
                Ver portfólio
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {others.map((s) => (
                <li key={s.id} className="aspect-[4/3]">
                  <SectorCard sector={s} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
