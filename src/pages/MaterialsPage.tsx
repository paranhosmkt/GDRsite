import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import Blog from "../components/Blog";
import { MATERIALS_IMAGE, MATERIALS_TITLE } from "../lib/materials";

interface MaterialsPageProps {
  targetMaterialId?: string;
}

export default function MaterialsPage({ targetMaterialId }: MaterialsPageProps = {}) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [targetMaterialId]);

  return (
    <main className="bg-white">
      {/* Capa escura, no mesmo estilo de O Escritório, áreas e soluções */}
      <section className="relative bg-gdr-dark text-white pt-32 lg:pt-40 pb-14 lg:pb-20 overflow-hidden">
        <img
          src={MATERIALS_IMAGE}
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
        <div className="relative z-10 max-w-7xl mx-auto px-8 lg:px-12">
          <nav aria-label="Trilha de navegação" className="mb-8 text-[11px] uppercase tracking-widest text-white/60">
            <Link to="/" className="hover:text-white transition-colors">
              Início
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/90">Materiais</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-light leading-tight max-w-3xl">
            {MATERIALS_TITLE}
          </h1>
        </div>
      </section>

      <Blog targetMaterialId={targetMaterialId} />
    </main>
  );
}
