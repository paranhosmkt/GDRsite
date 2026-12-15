// Configuração das páginas de cada área de atuação: título para SEO, imagem
// e regras para ligar profissionais e conteúdos à área.
// Módulo sem dependências do navegador: também é usado pelo prerender.

export interface AreaMeta {
  /** Título usado no H1 e nas buscas (ex.: "Direito Tributário"). */
  heading: string;
  /** Foto do Unsplash (somente o identificador depois de "photo-"). */
  photo: string;
  imageAlt: string;
  /** Termos procurados na área/cargo do profissional (texto sem acentos, minúsculo). */
  team: RegExp;
  /** Termos procurados no título e na descrição de artigos e vídeos. */
  content: RegExp;
}

export const AREA_META: Record<string, AreaMeta> = {
  administrativo: {
    heading: "Direito Administrativo",
    photo: "1784900020716-740cef2892ce",
    imageAlt: "Fachada de edifício público com colunas clássicas",
    team: /administrativ|licitac|poder publico|agencias reguladoras/,
    content: /administrativ|licitac|poder publico|improbidade/,
  },
  imobiliario: {
    heading: "Direito Imobiliário",
    photo: "1479839672679-a46483c0e7c8",
    imageAlt: "Edifício residencial moderno de linhas retas",
    team: /imobiliar|condomin/,
    content: /imobiliar|imove|condomin|corretor/,
  },
  tributario: {
    heading: "Direito Tributário",
    photo: "1554224154-22dec7ec8818",
    imageAlt: "Formulários fiscais e calculadora sobre a mesa",
    team: /tribut|\bfiscal\b|impost/,
    content: /tribut|\bfiscal\b|impost|itcmd/,
  },
  empresarial: {
    heading: "Direito Empresarial e Societário",
    photo: "1779700210487-a01758a3c55a",
    imageAlt: "Sala de reuniões corporativa com vista para a cidade",
    team: /societari|direito de empresa|governanca/,
    content: /societari|empresarial|governanca|socios/,
  },
  familia: {
    heading: "Direito de Família e Patrimonial",
    photo: "1588979355313-6711a095465f",
    imageAlt: "Família reunida ao ar livre",
    team: /famili/,
    content: /famili|divorcio|pensao|guarda|maria da penha/,
  },
  "criminal-empresarial": {
    heading: "Direito Penal Empresarial",
    photo: "1593115057322-e94b77572f20",
    imageAlt: "Martelo de juiz sobre fundo claro",
    team: /penal|criminal/,
    content: /penal|criminal|crime|compliance/,
  },
  "lgpd-dpo": {
    heading: "LGPD e Proteção de Dados",
    photo: "1757466762489-52fea38071ad",
    imageAlt: "Ilustração abstrata de rede de dados",
    team: /lgpd|dpo|protecao de dados|seguranca de dados/,
    content: /lgpd|dados pessoais|protecao de dados|privacidade/,
  },
  previdenciario: {
    heading: "Direito Previdenciário",
    photo: "1559234938-b60fff04894d",
    imageAlt: "Casal de idosos caminhando de mãos dadas",
    team: /previd/,
    content: /previd|aposentadoria|inss/,
  },
  "relacoes-gov": {
    heading: "Relações Governamentais",
    photo: "1640655367482-fa9797fe1258",
    imageAlt: "Congresso Nacional, em Brasília",
    team: /relgov|relacoes governamentais|relacoes institucionais/,
    content: /relacoes governamentais|relgov|legislativ|politicas publicas/,
  },
  "valuation-due-diligence": {
    heading: "Due Diligence e Valuation",
    photo: "1628348068343-c6a848d2b6dd",
    imageAlt: "Análise de relatórios financeiros sobre a mesa",
    team: /valuation|due diligence|mercado de capitais/,
    content: /valuation|due diligence|aquisic|fusoes/,
  },
  saude: {
    heading: "Direito da Saúde",
    photo: "1655313719493-16ebe4906441",
    imageAlt: "Estetoscópio sobre fundo azul claro",
    team: /saude/,
    content: /saude|plano de saude|medic|hospital/,
  },
  "responsabilidade-civil": {
    heading: "Responsabilidade Civil",
    photo: "1450101499163-c8848c66ca85",
    imageAlt: "Pessoa assinando um contrato",
    team: /responsabilidade civil|civel|direito civil/,
    content: /responsabilidade civil|indenizac|danos/,
  },
  "trabalhista-empresarial": {
    heading: "Direito do Trabalho Empresarial",
    photo: "1603201667141-5a2d4c673378",
    imageAlt: "Equipe reunida em mesa de trabalho no escritório",
    team: /trabalh/,
    content: /trabalh|escala 6x1|nr-?1|clt|empregad/,
  },
  "sucessao-familiar": {
    heading: "Sucessão Familiar e Holding",
    photo: "1523820843652-f6b30d535239",
    imageAlt: "Avô e neta caminhando juntos na praia",
    team: /sucess|holding|planejamento patrimonial/,
    content: /sucess|holding|heranca|inventario|itcmd/,
  },
};

export interface AreaLike {
  id: string;
  slug?: string;
  title: string;
  description?: string;
}

export function normalize(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function areaSlug(area: AreaLike): string {
  return area.slug || area.id;
}

export function areaPath(area: AreaLike): string {
  return `/areas-de-atuacao/${areaSlug(area)}`;
}

export function areaHeading(area: AreaLike): string {
  return AREA_META[area.id]?.heading || area.title;
}

const FALLBACK_PHOTO = "1431540015161-0bf868a2d407";

export function areaImage(area: AreaLike, width = 1200): string {
  const photo = AREA_META[area.id]?.photo || FALLBACK_PHOTO;
  return `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=${width}&q=70`;
}

export function areaImageAlt(area: AreaLike): string {
  return AREA_META[area.id]?.imageAlt || area.title;
}

export function areaSeoTitle(area: AreaLike): string {
  const base = `${areaHeading(area)} em Santa Catarina`;
  const full = `${base} | Gouvêa dos Reis Advogados`;
  return full.length <= 70 ? full : `${base} | GDR Advogados`;
}

export function areaSeoDescription(area: AreaLike): string {
  const text = `${areaHeading(area)} em Santa Catarina com o Gouvêa dos Reis Advogados. ${area.description || ""}`
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 158) return text;
  const cut = text.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Profissionais cuja área ou cargo citam esta área. */
export function matchesAreaTeam(area: AreaLike, member: { area?: string; role?: string }): boolean {
  const rule = AREA_META[area.id]?.team;
  return Boolean(rule && rule.test(normalize(`${member.area || ""} ${member.role || ""}`)));
}

/** Artigos e vídeos cujo título ou descrição tratam desta área. */
export function matchesAreaContent(
  area: AreaLike,
  item: { title?: string; description?: string; category?: string }
): boolean {
  if (item.category === "palestras") return false;
  const rule = AREA_META[area.id]?.content;
  return Boolean(rule && rule.test(normalize(`${item.title || ""} ${item.description || ""}`)));
}

const CONTENT_ORDER = ["artigos", "noticias", "videos", "ebooks"];

/** Conteúdos da área: artigos primeiro, depois notícias, vídeos e e-books. */
export function areaContent<T extends { title?: string; description?: string; category?: string }>(
  area: AreaLike,
  items: T[],
  limit = 6
): T[] {
  const rank = (c?: string) => {
    const i = CONTENT_ORDER.indexOf(c || "");
    return i === -1 ? CONTENT_ORDER.length : i;
  };
  return items
    .filter((m) => matchesAreaContent(area, m))
    .sort((a, b) => rank(a.category) - rank(b.category))
    .slice(0, limit);
}

export function findArea<T extends AreaLike>(areas: T[], slug: string): T | undefined {
  const clean = normalize(slug).replace(/\/+$/, "");
  return areas.find((a) => areaSlug(a) === clean || a.id === clean);
}

// Divisão das áreas por público, usada nas caixas "Para empresas" e
// "Para famílias e patrimônio" e na seção "Áreas de atuação" da home.
export const AREA_AUDIENCES = [
  {
    id: "empresas",
    label: "Para empresas",
    areaIds: [
      "trabalhista-empresarial",
      "tributario",
      "empresarial",
      "administrativo",
      "relacoes-gov",
      "lgpd-dpo",
      "criminal-empresarial",
      "valuation-due-diligence",
    ],
  },
  {
    id: "familias",
    label: "Para famílias e patrimônio",
    areaIds: ["sucessao-familiar", "familia", "imobiliario", "previdenciario", "saude", "responsabilidade-civil"],
  },
] as const;

export type AreaAudienceId = (typeof AREA_AUDIENCES)[number]["id"];

// Âncora do grupo de áreas de cada público na seção "Áreas de atuação".
export const audienceAnchor = (id: AreaAudienceId) => `atuacao-${id}`;
