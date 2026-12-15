import React from "react";
import { Link } from "react-router-dom";

interface PageHeroProps {
  title: string;
  /** Texto da trilha "Início / ..." */
  crumb: string;
  image: string;
  /** Texto opcional abaixo do título */
  intro?: string;
}

// Capa escura das páginas internas, no mesmo estilo de O Escritório, áreas e soluções.
export default function PageHero({ title, crumb, image, intro }: PageHeroProps) {
  return (
    <section className="relative bg-gdr-dark text-white pt-28 sm:pt-32 lg:pt-40 pb-12 sm:pb-14 lg:pb-20 overflow-hidden">
      <img
        src={image}
        alt=""
        width={1920}
        height={1080}
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover grayscale"
      />
      <div
        className="absolute inset-0 bg-gdr-dark/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-gdr-dark lg:from-30% lg:via-gdr-dark/80 lg:to-gdr-dark/30"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <nav aria-label="Trilha de navegação" className="mb-6 sm:mb-8 text-[11px] uppercase tracking-widest text-white/60">
          <Link to="/" className="hover:text-white transition-colors">
            Início
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/90">{crumb}</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-light leading-tight max-w-3xl">{title}</h1>
        {intro && (
          <p className="mt-5 max-w-2xl text-sm sm:text-base text-white/80 font-light leading-relaxed">{intro}</p>
        )}
      </div>
    </section>
  );
}
