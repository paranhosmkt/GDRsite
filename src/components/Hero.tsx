import React, { useState, useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { getPageTexts, getPageAssets, getSanityImageUrl } from "../lib/sanity";

interface HeroProps {
  onLearnMore: () => void;
  onContact: () => void;
}

// Vídeo de fundo do hero. Coloque o arquivo em public/videos/ com este nome
// (MP4 H.264, sem áudio, 10 a 20 s, idealmente abaixo de 4 MB).
const HERO_VIDEO = "/videos/hero-ate-10MB.mp4";

export default function Hero({ onLearnMore, onContact }: HeroProps) {
  const [heroTitle, setHeroTitle] = useState("Advocacia empresarial em Santa Catarina desde 1967");
  const [btn1Label, setBtn1Label] = useState("Nossa Atuação");
  const [btn1Link, setBtn1Link] = useState("");
  const [btn2Label, setBtn2Label] = useState("Contato");
  const [btn2Link, setBtn2Link] = useState("");
  const [heroVideo, setHeroVideo] = useState(HERO_VIDEO);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    getPageTexts().then((texts) => {
      if (texts) {
        if (texts.hero_title) setHeroTitle(texts.hero_title);
        if (texts.hero_button_1_label) setBtn1Label(texts.hero_button_1_label);
        if (texts.hero_button_1_link) setBtn1Link(texts.hero_button_1_link);
        if (texts.hero_button_2_label) setBtn2Label(texts.hero_button_2_label);
        if (texts.hero_button_2_link) setBtn2Link(texts.hero_button_2_link);
      }
    });
    getPageAssets().then((assets) => {
      const customVideo = (assets as { heroVideo?: string } | null)?.heroVideo;
      if (customVideo) {
        setHeroVideo(getSanityImageUrl(customVideo));
      }
    });
  }, []);

  // Respeita quem pediu menos movimento no sistema: o vídeo fica parado.
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const video = videoRef.current;
      if (!video) return;
      if (media.matches) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [heroVideo]);

  // Destaque em itálico dourado no trecho "Santa Catarina", se ele estiver no título.
  const HIGHLIGHT = "Santa Catarina";
  const titleParts = heroTitle.split(HIGHLIGHT);

  const handleBtn1Click = () => btn1Link ? window.open(btn1Link, "_self") : onLearnMore();
  const handleBtn2Click = () => btn2Link ? window.open(btn2Link, "_self") : onContact();

  return (
    <section
      id="hero"
      className="relative min-h-[calc(100svh-130px)] bg-gdr-dark text-white pt-28 sm:pt-32 pb-10 flex flex-col justify-center overflow-hidden"
    >
      {/* Vídeo de fundo, mais visível à direita */}
      {!videoFailed && (
        <video
          ref={videoRef}
          className="absolute inset-y-0 right-0 h-full w-full lg:w-[78%] object-cover pointer-events-none"
          src={heroVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onError={() => setVideoFailed(true)}
        />
      )}

      {/* Fade do preto: sólido à esquerda, abrindo para o vídeo à direita */}
      <div className="absolute inset-0 pointer-events-none bg-gdr-dark/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-gdr-dark lg:from-35% lg:via-gdr-dark/80 lg:via-60% lg:to-gdr-dark/25" />
      <div className="absolute inset-x-0 bottom-0 h-40 pointer-events-none bg-gradient-to-t from-gdr-dark/80 to-transparent" />

      {/* Matriz de quadrados minúsculos e transparentes sobre o vídeo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.14]"
        style={{
          backgroundImage: "linear-gradient(to right, rgba(216, 206, 188, 0.9) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          WebkitMaskImage: "linear-gradient(to bottom, #000 1px, transparent 1px)",
          WebkitMaskSize: "18px 18px",
          maskImage: "linear-gradient(to bottom, #000 1px, transparent 1px)",
          maskSize: "18px 18px",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10 w-full flex-grow flex flex-col justify-center pb-2 lg:pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Main Copy Area */}
          <div className="lg:col-span-6 flex flex-col space-y-6 text-left">
            <div>
              {/* Título principal (H1): serviço + região, para busca */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans text-white font-light leading-[1.2] tracking-tight max-w-xl text-balance">
                {titleParts.map((part, idx) => (
                  <React.Fragment key={idx}>
                    {/* espaço fixo antes do ano: "desde 1967" nunca se separa */}
                    {part.replace(/ (?=\d{4}\s*$)/, "\u00A0")}
                    {idx < titleParts.length - 1 && (
                      <span className="font-baskerville-italic text-gdr-beige">{HIGHLIGHT}</span>
                    )}
                  </React.Fragment>
                ))}
              </h1>
            </div>

            {/* Hero CTA buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
              <button
                id="hero-cta-atuacao"
                onClick={handleBtn1Click}
                className="bg-gdr-beige hover:bg-white text-gdr-dark text-[10px] sm:text-xs uppercase tracking-widest font-semibold py-3.5 px-6 border border-gdr-beige hover:border-white flex items-center justify-center space-x-2 transition-all duration-300 transition-colors cursor-pointer"
              >
                <span>{btn1Label}</span>
              </button>
              <button
                id="hero-cta-reuniao"
                onClick={handleBtn2Click}
                className="bg-transparent hover:bg-white hover:text-gdr-dark text-white text-[10px] sm:text-xs uppercase tracking-widest font-semibold py-3.5 px-6 border border-white/50 hover:border-white flex items-center justify-center space-x-2 transition-all duration-300 transition-colors cursor-pointer"
              >
                <span>{btn2Label}</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Down indicators */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full flex justify-end items-center text-xs tracking-widest uppercase relative z-10">
        <button
          onClick={onLearnMore}
          className="flex items-center space-x-2 text-white/80 hover:text-gdr-beige transition-colors group cursor-pointer"
        >
          <span>Role para Explorar</span>
          <ArrowDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-1" />
        </button>
      </div>
    </section>
  );
}
