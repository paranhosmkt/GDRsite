// Atualiza título, descrição, canonical, Open Graph e JSON-LD de uma página da SPA.
// Devolve uma função que desfaz as mudanças quando a página sai da tela.

interface PageSeo {
  title: string;
  description?: string;
  url?: string;
  image?: string;
  type?: string;
  jsonLd?: object[];
  noindex?: boolean;
}

function setHeadTag(selector: string, create: () => HTMLElement, attr: string, value: string): () => void {
  let el = document.head.querySelector<HTMLElement>(selector);
  const existed = Boolean(el);
  const previous = el?.getAttribute(attr) ?? null;
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
  return () => {
    if (!existed) el?.remove();
    else if (previous !== null) el?.setAttribute(attr, previous);
  };
}

function meta(key: "name" | "property", id: string) {
  return () => {
    const m = document.createElement("meta");
    m.setAttribute(key, id);
    return m;
  };
}

export function absoluteUrl(src: string): string {
  if (src.startsWith("http")) return src;
  return `${window.location.origin}${src.startsWith("/") ? "" : "/"}${src}`;
}

export function applyPageSeo(seo: PageSeo): () => void {
  const undo: (() => void)[] = [];
  const previousTitle = document.title;
  document.title = seo.title;

  if (seo.noindex) undo.push(setHeadTag('meta[name="robots"]', meta("name", "robots"), "content", "noindex"));
  if (seo.description) {
    undo.push(setHeadTag('meta[name="description"]', meta("name", "description"), "content", seo.description));
    undo.push(setHeadTag('meta[property="og:description"]', meta("property", "og:description"), "content", seo.description));
  }
  undo.push(setHeadTag('meta[property="og:title"]', meta("property", "og:title"), "content", seo.title));
  if (seo.type) undo.push(setHeadTag('meta[property="og:type"]', meta("property", "og:type"), "content", seo.type));
  if (seo.image) undo.push(setHeadTag('meta[property="og:image"]', meta("property", "og:image"), "content", absoluteUrl(seo.image)));
  if (seo.url) {
    undo.push(
      setHeadTag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", seo.url)
    );
    undo.push(setHeadTag('meta[property="og:url"]', meta("property", "og:url"), "content", seo.url));
  }

  // O HTML pré-renderizado já traz o mesmo JSON-LD na primeira carga: só acrescenta o que faltar.
  const existing = Array.from(document.head.querySelectorAll('script[type="application/ld+json"]')).map(
    (el) => el.textContent || ""
  );
  for (const data of seo.jsonLd || []) {
    const id = (data as { "@id"?: string })["@id"];
    if (id && existing.some((text) => text.includes(`"${id}"`))) continue;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
    undo.push(() => script.remove());
  }

  return () => {
    document.title = previousTitle;
    undo.reverse().forEach((u) => u());
  };
}

// ---------- Títulos e descrições para o Google ----------
// O Google mostra cerca de 60 caracteres do título: o assunto vem primeiro e a marca
// ("Gouvêa dos Reis") só entra no fim quando cabe. Textos informativos, sem promessas (Provimento 205/2021).
export const SEO_BRAND = "Gouvêa dos Reis";

export function withBrand(base: string, max = 70): string {
  const full = `${base} | ${SEO_BRAND}`;
  return full.length <= max ? full : base;
}

export const HOME_SEO_TITLE = "Gouvêa dos Reis Advogados (GDR) | Advocacia em Florianópolis desde 1967";
export const HOME_SEO_DESCRIPTION =
  "Advocacia em Florianópolis (SC) desde 1967: empresarial, tributário, trabalhista, previdenciário, imobiliário, família e sucessões. Telefone: (48) 3222-9696.";

export const CONTACT_SEO_TITLE = "Contato | Gouvêa dos Reis Advogados em Florianópolis";
export const CONTACT_SEO_DESCRIPTION =
  "Fale com o Gouvêa dos Reis Advogados pelo WhatsApp ou telefone (48) 3222-9696 e pelo e-mail secretaria@gdr.adv.br. Av. Rio Branco, 691, Centro, Florianópolis (SC).";

// Títulos curtos dos artigos (o título completo continua na página).
const ARTICLE_SEO_TITLES: Record<string, string> = {
  "fim-da-escala-6x1-impacto-emenda-constitucional-141-empresas": "Fim da escala 6x1: impactos da EC 141 nas empresas",
  "corretor-associado-na-pratica-seguranca-juridica-e-gestao-preventiva-para-imobiliarias":
    "Corretor associado: segurança jurídica para imobiliárias",
  "crimes-tributarios-o-limite-entre-a-inadimplencia-fiscal-e-a-responsabilidade-criminal-do-empresario":
    "Crimes tributários: inadimplência fiscal ou crime?",
  "20-anos-da-lei-maria-da-penha-avancos-legislativos-desafios-praticos-e-novos-paradigmas-de-protecao":
    "20 anos da Lei Maria da Penha: avanços e desafios",
  "reforma-tributaria-por-que-2026-nao-e-ano-de-espera-para-as-empresas":
    "Reforma Tributária: por que 2026 não é ano de espera",
  "holding-familiar-e-imobiliaria-quando-vale-a-pena-e-os-riscos-das-solucoes-de-prateleira":
    "Holding familiar e imobiliária: quando vale a pena",
  "nr-1-e-riscos-psicossociais-a-saude-mental-como-obrigacao-juridica-e-estrategica-na-empresa":
    "NR-1 e riscos psicossociais: saúde mental na empresa",
  "cotas-de-pcd-em-hospitais-o-desafio-juridico-de-conciliar-a-inclusao-com-a-seguranca-assistencial":
    "Cotas de PCD em hospitais: inclusão e segurança",
  "os-limites-constitucionais-da-reforma-da-tributacao-sobre-o-consumo":
    "Tributação sobre o consumo: limites constitucionais da reforma",
};

function tidyTitle(title: string): string {
  const t = title.replace(/\s+/g, " ").trim();
  // Título todo em maiúsculas vira frase normal.
  return t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t;
}

export function articleSeoTitle(article: { slug?: string; title: string }): string {
  const base = (article.slug && ARTICLE_SEO_TITLES[article.slug]) || tidyTitle(article.title);
  return withBrand(base);
}
