import React from "react";
import { ShieldAlert, Cpu, HeartHandshake } from "lucide-react";

// Rede sutil: pontos ligados por linhas finas, repetida como fundo.
const NETWORK_TEXTURE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">' +
    '<g fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1">' +
    '<path d="M10 20 L70 45 L130 15 L170 60 M70 45 L55 110 L120 95 L130 15 M120 95 L165 140 L100 170 L55 110 L15 150 L10 20 M165 140 L170 60 M15 150 L100 170"/>' +
    "</g>" +
    '<g fill="#ffffff" fill-opacity="0.12">' +
    '<circle cx="10" cy="20" r="1.6"/><circle cx="70" cy="45" r="1.6"/><circle cx="130" cy="15" r="1.6"/>' +
    '<circle cx="170" cy="60" r="1.6"/><circle cx="55" cy="110" r="1.6"/><circle cx="120" cy="95" r="1.6"/>' +
    '<circle cx="165" cy="140" r="1.6"/><circle cx="100" cy="170" r="1.6"/><circle cx="15" cy="150" r="1.6"/>' +
    "</g></svg>"
)}")`;

export default function KeyFeatures() {
  const highlights = [
    {
      title: "Conselheiros Executivos",
      icon: <HeartHandshake className="w-5 h-5 text-gdr-beige" />,
      tagline: "Proximidade Real",
      description: "Nosso atendimento é realizado diretamente pelos sócios seniores. Cada conta corporativa conta com um comitê fixo de tomadores de decisão jurídicos dedicados, evitando burocracias hierárquicas."
    },
    {
      title: "Combate & Prontidão 24/7",
      icon: <ShieldAlert className="w-5 h-5 text-gdr-beige" />,
      tagline: "Resposta Imediata",
      description: "Sistemas complexos, fiscalizações fiscais surpresa ou mandados urgentes não esperam pelo horário comercial. Dispomos de um canal de atuação emergencial ininterrupto para mitigar riscos extremos."
    },
    {
      title: "Pragmática Multidisciplinar",
      icon: <Cpu className="w-5 h-5 text-gdr-beige" />,
      tagline: "Foco no Resultado",
      description: "Não geramos laudos ambíguos. Nossas avaliações são claras, assertivas e quantificadas em probabilidades matemáticas de ganho técnico ou impacto financeiro direto para o balanço de sua empresa."
    }
  ];

  return (
    <section id="diferenciais" className="relative py-24 lg:py-28 bg-[#232323] text-white overflow-hidden">
      {/* Textura de rede sutil no fundo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: NETWORK_TEXTURE, backgroundSize: "180px 180px" }}
      />

      <div className="relative max-w-7xl mx-auto px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-8">
            <span className="text-[10px] tracking-[0.3em] uppercase text-gdr-beige/80 font-semibold block font-sans">
              Atributos de distinção
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-light leading-[1.1] text-white">
              Existe uma grande diferença entre representar e{" "}
              <span className="font-baskerville-italic text-gdr-beige">gerar valor estratégico.</span>
            </h2>
            <p className="text-sm sm:text-base text-white/70 font-light leading-relaxed max-w-xl">
              Nosso escritório entende que no nível de alta diretoria corporativa, segurança jurídica é premissa, não diferencial. Nos distinguimos pela velocidade, sensibilidade aos objetivos de negócios e capacidade única de estruturar saídas seguras para desafios com aparente impasse insolúvel.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden border border-white/10">
              <img
                src="https://images.unsplash.com/photo-1560174038-da43ac74f01b?auto=format&fit=crop&w=900&h=1125&q=70"
                alt="Peça de xadrez de cavalo sobre o tabuleiro, em preto e branco"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover grayscale"
              />
            </div>
          </div>
        </div>

        {/* Caixas menores dentro da área escura */}
        <div className="mt-16 lg:mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              id={`highlight-block-${idx}`}
              className="relative bg-white/[0.04] border border-white/10 hover:border-gdr-beige/60 p-6 transition-colors duration-300"
            >
              <span className="absolute top-5 right-6 font-cinzel text-xs text-gdr-beige/70">0{idx + 1}</span>
              <div className="flex items-center gap-3">
                <div className="p-2 border border-gdr-beige/40">{item.icon}</div>
                <span className="text-[10px] text-gdr-beige tracking-[0.25em] font-semibold uppercase">
                  {item.tagline}
                </span>
              </div>
              <h3 className="mt-5 text-sm font-semibold tracking-wide text-white font-sans">{item.title}</h3>
              <p className="mt-2 text-xs text-white/65 font-light leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
