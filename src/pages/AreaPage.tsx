import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, PlayCircle } from "lucide-react";
import { PRACTICE_AREAS } from "../data";
import { PracticeArea } from "../types";
import { getMaterials, getPracticeAreas, SanityMaterial } from "../lib/sanity";
import { FALLBACK_PROFESSIONALS, Professional, getProfessionals } from "../lib/team";
import {
  areaContent,
  areaHeading,
  areaImage,
  areaImageAlt,
  areaPath,
  areaSeoDescription,
  areaSeoTitle,
  findArea,
  matchesAreaTeam,
} from "../lib/areas";
import { applyPageSeo } from "../lib/seo";
import { AreaCard } from "../components/PracticeAreas";

function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function contentImage(item: SanityMaterial): string | undefined {
  if (item.imageUrl) return item.imageUrl;
  const id = youtubeId(item.videoEmbed);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}

function contentLink(item: SanityMaterial): string {
  if (item.category === "artigos" && item.slug) return `/artigo/${item.slug}`;
  return `/materiais/${item.slug || item.id}`;
}

// Página de uma área de atuação: o que fazemos, quem atua e conteúdos sobre o tema.
export default function AreaPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [areas, setAreas] = useState<PracticeArea[]>(PRACTICE_AREAS);
  const [team, setTeam] = useState<Professional[]>(FALLBACK_PROFESSIONALS);
  const [materials, setMaterials] = useState<SanityMaterial[]>([]);

  useEffect(() => {
    getPracticeAreas().then((data) => {
      if (data && data.length > 0) setAreas(data);
    });
    getProfessionals().then(setTeam);
    getMaterials().then((data) => setMaterials(data || []));
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const area = findArea(areas, slug);

  const lawyers = useMemo(
    () =>
      area
        ? team.filter((p) => (p.category === "juridico" || p.category === "conselho") && matchesAreaTeam(area, p))
        : [],
    [area, team]
  );
  const content = useMemo(() => (area ? areaContent(area, materials) : []), [area, materials]);

  const otherAreas = useMemo(() => {
    if (!area) return [];
    const i = areas.findIndex((a) => a.id === area.id);
    return [1, 2, 3, 4].map((n) => areas[(i + n) % areas.length]).filter((a) => a && a.id !== area.id);
  }, [area, areas]);

  useEffect(() => {
    if (!area) return applyPageSeo({ title: "Área não encontrada | Gouvêa dos Reis Advogados", noindex: true });
    const url = `${window.location.origin}${areaPath(area)}`;
    return applyPageSeo({
      title: areaSeoTitle(area),
      description: areaSeoDescription(area),
      url,
      image: areaImage(area, 1200),
      type: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${url}#service`,
          name: areaHeading(area),
          serviceType: areaHeading(area),
          description: area.extendedDescription || area.description,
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
  }, [area]);

  if (!area) {
    return (
      <main className="pt-36 pb-24 min-h-[70vh] bg-white">
        <div className="max-w-3xl mx-auto px-8 text-center space-y-6">
          <h1 className="text-2xl sm:text-3xl font-sans font-light text-gdr-dark">Área não encontrada</h1>
          <p className="text-sm text-gdr-dark/60">O endereço acessado não corresponde a uma área de atuação do escritório.</p>
          <Link
            to="/areas-de-atuacao"
            className="inline-flex items-center gap-2 bg-gdr-dark text-white px-6 py-3 text-xs uppercase tracking-widest font-semibold hover:bg-gdr-beige hover:text-gdr-dark transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ver áreas de atuação
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white">
      {/* Abertura com a imagem da área */}
      <section className="relative bg-gdr-dark text-white pt-32 lg:pt-40 pb-14 lg:pb-20 overflow-hidden">
        <img
          src={areaImage(area, 1920)}
          alt={areaImageAlt(area)}
          width={1920}
          height={1080}
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gdr-dark/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-gdr-dark lg:from-30% lg:via-gdr-dark/80 lg:to-gdr-dark/30" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-8 lg:px-12">
          <nav aria-label="Trilha de navegação" className="mb-8 text-[11px] uppercase tracking-widest text-white/60">
            <Link to="/areas-de-atuacao" className="hover:text-white transition-colors">
              Áreas de atuação
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/90">{area.title}</span>
          </nav>
          <div className="max-w-2xl space-y-5">
            <p className="text-[11px] uppercase tracking-[0.25em] text-gdr-beige font-medium">Área de atuação</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-light leading-tight">{areaHeading(area)}</h1>
            {area.description && (
              <p className="text-sm sm:text-base text-white/80 font-light leading-relaxed">{area.description}</p>
            )}
            <Link
              to="/contato"
              className="inline-flex items-center gap-2 bg-gdr-beige text-gdr-dark px-6 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-white transition-colors"
            >
              Fale com o escritório
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Como atuamos + profissionais */}
      <section className="max-w-7xl mx-auto px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-7 space-y-8">
            {area.extendedDescription && (
              <div className="space-y-4">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Sobre a área</h2>
                <p className="text-sm sm:text-[15px] text-gdr-dark/80 font-light leading-relaxed">
                  {area.extendedDescription}
                </p>
              </div>
            )}

            {area.howWeAct && area.howWeAct.length > 0 && (
              <div className="border-t border-gdr-border pt-8 space-y-5">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Como atuamos</h2>
                <ul className="space-y-3">
                  {area.howWeAct.map((item) => (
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
          </div>

          <aside className="lg:col-span-5 space-y-8">
            {lawyers.length > 0 && (
              <div className="space-y-5">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">
                  {lawyers.length === 1 ? "Profissional da área" : "Profissionais da área"}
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
              <p className="text-sm text-gdr-dark font-medium">Precisa de orientação sobre {areaHeading(area).toLowerCase()}?</p>
              <p className="text-xs text-gdr-dark/60 font-light leading-relaxed">
                Conte o seu caso pelo formulário de contato ou pelos canais oficiais do escritório.
              </p>
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 bg-gdr-dark text-white px-5 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-gdr-beige hover:text-gdr-dark transition-colors"
              >
                Fale com o escritório
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Conteúdos sobre o tema */}
      {content.length > 0 && (
        <section aria-labelledby="conteudos-area" className="bg-gdr-gray border-y border-gdr-border py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-8 lg:px-12">
            <div className="mb-8 border-l-2 border-gdr-beige pl-6">
              <h2 id="conteudos-area" className="text-lg sm:text-xl font-sans font-light text-gdr-dark">
                Conteúdos sobre {areaHeading(area)}
              </h2>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.map((item) => {
                const img = contentImage(item);
                const isVideo = item.category === "videos";
                return (
                  <li key={item.id}>
                    <Link
                      to={contentLink(item)}
                      className="group flex flex-col h-full bg-white border border-gdr-border hover:border-gdr-beige transition-colors"
                    >
                      <div className="relative aspect-video overflow-hidden bg-gdr-dark">
                        {img && (
                          <img
                            src={img}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        {isVideo && (
                          <div className="absolute inset-0 flex items-center justify-center bg-gdr-dark/25">
                            <PlayCircle className="w-12 h-12 text-white/90" />
                          </div>
                        )}
                      </div>
                      <div className="p-5 flex flex-col flex-grow gap-3">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-gdr-beige font-medium">
                          {item.categoryLabel || item.category}
                        </p>
                        <h3 className="text-sm sm:text-base font-sans font-medium text-gdr-dark leading-snug group-hover:text-gdr-beige transition-colors line-clamp-3">
                          {item.title}
                        </h3>
                        <span className="mt-auto inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-semibold text-gdr-dark/60 group-hover:text-gdr-dark">
                          {isVideo ? "Assistir" : item.category === "artigos" ? "Ler artigo" : "Acessar"}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Outras áreas */}
      <section aria-labelledby="outras-areas" className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-8 lg:px-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div className="border-l-2 border-gdr-beige pl-6">
              <h2 id="outras-areas" className="text-lg sm:text-xl font-sans font-light text-gdr-dark">
                Outras áreas
              </h2>
            </div>
            <Link
              to="/areas-de-atuacao"
              className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-widest font-semibold text-gdr-dark hover:text-gdr-beige transition-colors"
            >
              Ver todas
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {otherAreas.map((a) => (
              <li key={a.id}>
                <AreaCard area={a} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
