// Soluções do portfólio: endereço (/solucoes/<nome>), foto e área relacionada de cada uma.
// Não usa /portfolio/<nome> porque o vercel.json redireciona esses endereços antigos do site anterior.
// Módulo sem dependências do navegador: também é usado pelo prerender (SEO).

export interface PortfolioLike {
  id: string;
  name: string;
  description?: string;
  representativeness?: string;
}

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

// Área de atuação ligada a cada solução (para mostrar a área e os profissionais).
const SECTOR_AREA: Record<string, string> = {
  "pagamento-variavel": "trabalhista-empresarial",
  "reforma-tributaria": "tributario",
  "nr-1": "trabalhista-empresarial",
  "lgpd-compliance": "lgpd-dpo",
  "penal-empresarial": "criminal-empresarial",
  "gestao-passivos": "trabalhista-empresarial",
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

// "Sistema de Pagamento Variável (SPV)" -> "sistema-de-pagamento-variavel-spv"
export function portfolioSlug(sector: PortfolioLike): string {
  const slug = normalize(sector.name || sector.id)
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || sector.id;
}

export function portfolioPath(sector: PortfolioLike): string {
  return `/solucoes/${portfolioSlug(sector)}`;
}

export function portfolioImage(sector: PortfolioLike, width = 700, height?: number): string {
  const { photo } = SECTOR_IMAGES[sector.id] || DEFAULT_IMAGE;
  const size = height ? `&w=${width}&h=${height}` : `&w=${width}`;
  return `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop${size}&q=70`;
}

export function portfolioImageAlt(sector: PortfolioLike): string {
  return (SECTOR_IMAGES[sector.id] || DEFAULT_IMAGE).alt;
}

export function portfolioAreaId(sector: PortfolioLike): string | undefined {
  return SECTOR_AREA[sector.id];
}

export function findSector<T extends PortfolioLike>(sectors: T[], slug: string): T | undefined {
  const clean = normalize(slug).replace(/\/+$/, "");
  return sectors.find((s) => portfolioSlug(s) === clean || s.id === clean);
}

export function portfolioSeoTitle(sector: PortfolioLike): string {
  const full = `${sector.name} | Gouvêa dos Reis Advogados`;
  return full.length <= 70 ? full : `${sector.name} | Gouvêa dos Reis`.length <= 70 ? `${sector.name} | Gouvêa dos Reis` : sector.name;
}

export function portfolioSeoDescription(sector: PortfolioLike): string {
  const base = (sector.description || sector.representativeness || sector.name).replace(/\s+/g, " ").trim();
  return base.length <= 158 ? base : `${base.slice(0, 155).replace(/\s+\S*$/, "")}...`;
}
