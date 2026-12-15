import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import OfficeVideo from "../components/OfficeVideo";
import { getPageAssets, getSanityImageUrl } from "../lib/sanity";
import { professionalSlug } from "../lib/team";
import { applyPageSeo } from "../lib/seo";
import {
  OFFICE_DESCRIPTION,
  OFFICE_HISTORY,
  OFFICE_IMAGE,
  OFFICE_INTRO,
  OFFICE_MISSION,
  OFFICE_PATH,
  OFFICE_PHILOSOPHY,
  OFFICE_TITLE,
  OFFICE_VALUES,
  OFFICE_VISION,
} from "../lib/office";

const FOUNDER_PATH = `/profissionais/${professionalSlug("Dr. Wilson Corrêa dos Reis")}`;

// Página "O Escritório": história, filosofia, missão, visão e valores.
export default function OfficePage() {
  const [image, setImage] = useState(OFFICE_IMAGE);

  useEffect(() => {
    window.scrollTo(0, 0);
    getPageAssets().then((assets) => {
      if (assets?.aboutImage) setImage(getSanityImageUrl(assets.aboutImage));
    });
  }, []);

  useEffect(() => {
    const url = `${window.location.origin}${OFFICE_PATH}`;
    return applyPageSeo({
      title: OFFICE_TITLE,
      description: OFFICE_DESCRIPTION,
      url,
      image: OFFICE_IMAGE,
      type: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${url}#webpage`,
          url,
          name: OFFICE_TITLE,
          description: OFFICE_DESCRIPTION,
          inLanguage: "pt-BR",
          about: {
            "@type": "LegalService",
            name: "Gouvêa dos Reis Advogados",
            url: `${window.location.origin}/`,
            foundingDate: "1967",
          },
        },
      ],
    });
  }, []);

  return (
    <main className="bg-white">
      {/* Abertura */}
      <section className="relative bg-gdr-dark text-white pt-32 lg:pt-40 pb-14 lg:pb-20 overflow-hidden">
        <img
          src={image}
          alt="Ambiente do escritório Gouvêa dos Reis Advogados"
          width={1920}
          height={1080}
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover grayscale"
        />
        <div className="absolute inset-0 bg-gdr-dark/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-gdr-dark lg:from-30% lg:via-gdr-dark/80 lg:to-gdr-dark/30" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <nav aria-label="Trilha de navegação" className="mb-8 text-[11px] uppercase tracking-widest text-white/60">
            <Link to="/" className="hover:text-white transition-colors">
              Início
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/90">O escritório</span>
          </nav>
          <span className="block text-[10px] tracking-[0.3em] uppercase text-gdr-beige font-semibold">O escritório</span>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-sans font-light leading-tight max-w-3xl">
            Gouvêa dos Reis Advogados
          </h1>
          <p className="mt-5 max-w-2xl text-sm sm:text-base text-white/80 font-light leading-relaxed">{OFFICE_INTRO}</p>
        </div>
      </section>

      {/* Vídeo do escritório, logo abaixo da capa */}
      <section aria-label="Vídeo do escritório" className="pt-16 lg:pt-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <OfficeVideo />
        </div>
      </section>

      {/* História */}
      <section aria-labelledby="historia" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="border-l-2 border-gdr-beige pl-6">
              <h2 id="historia" className="text-2xl sm:text-3xl font-sans font-light text-gdr-dark leading-tight">
                Nossa história
              </h2>
            </div>
            <div className="mt-8 border border-gdr-border p-6">
              <div className="font-cinzel text-4xl text-gdr-dark font-light">1967</div>
              <div className="mt-1 text-[10px] uppercase tracking-widest text-gdr-dark/60">Fundação, em Florianópolis</div>
              <Link
                to={FOUNDER_PATH}
                className="mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-widest font-semibold text-gdr-dark hover:text-gdr-beige transition-colors"
              >
                Conheça o fundador
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-8 space-y-5">
            {OFFICE_HISTORY.map((p, i) => (
              <p key={i} className={`leading-relaxed font-light text-gdr-dark/80 ${i === 0 ? "text-lg text-gdr-dark" : "text-base"}`}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Filosofia */}
      <section aria-labelledby="filosofia" className="py-16 lg:py-24 bg-gdr-gray border-y border-gdr-border">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 text-center">
          <span id="filosofia" className="block text-[11px] uppercase tracking-[0.25em] text-gdr-dark/60 font-medium">
            Filosofia
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl font-sans font-light text-gdr-dark leading-snug">
            {OFFICE_PHILOSOPHY.heading}
          </h2>
          <p className="mt-6 text-base text-gdr-dark/75 font-light leading-relaxed">{OFFICE_PHILOSOPHY.text}</p>
        </div>
      </section>

      {/* Missão, visão e valores */}
      <section aria-labelledby="missao-visao-valores" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <h2 id="missao-visao-valores" className="sr-only">
            Missão, visão e valores
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gdr-border p-8 lg:p-10">
              <h3 className="text-[11px] uppercase tracking-[0.25em] text-gdr-beige font-semibold">Missão</h3>
              <p className="mt-4 text-lg font-light text-gdr-dark leading-relaxed">{OFFICE_MISSION}</p>
            </div>
            <div className="border border-gdr-border p-8 lg:p-10">
              <h3 className="text-[11px] uppercase tracking-[0.25em] text-gdr-beige font-semibold">Visão</h3>
              <p className="mt-4 text-lg font-light text-gdr-dark leading-relaxed">{OFFICE_VISION}</p>
            </div>
          </div>

          <div className="mt-12 lg:mt-16">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-gdr-beige font-semibold">Valores</h3>
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gdr-border border border-gdr-border">
              {OFFICE_VALUES.map((v) => (
                <li key={v.title} className="bg-white p-6 lg:p-8">
                  <div className="text-base font-medium text-gdr-dark">{v.title}</div>
                  <p className="mt-2 text-sm text-gdr-dark/70 font-light leading-relaxed">{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Próximos passos */}
      <section className="pb-20 lg:pb-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="bg-gdr-dark text-white p-8 lg:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <p className="text-lg sm:text-xl font-light max-w-xl leading-snug">
              Conheça as pessoas que fazem o escritório e as áreas em que atuamos.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/profissionais"
                className="inline-flex items-center gap-2 border border-white/40 px-6 py-3 text-xs uppercase tracking-widest font-semibold hover:border-gdr-beige hover:text-gdr-beige transition-colors"
              >
                Profissionais
              </Link>
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 bg-gdr-beige text-gdr-dark px-6 py-3 text-xs uppercase tracking-widest font-semibold hover:bg-white transition-colors"
              >
                Fale com o escritório
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
