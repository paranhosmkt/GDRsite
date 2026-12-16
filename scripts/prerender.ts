import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ARTICLES_DATA, getArticleBySlug } from "../src/data/articlesData";
import { YOUTUBE_VIDEOS } from "../src/data/youtubeVideos";
import { CONTACT_SEO_DESCRIPTION, CONTACT_SEO_TITLE, articleSeoTitle, withBrand } from "../src/lib/seo";
import {
  areaContent,
  areaHeading,
  areaImage,
  areaPath,
  areaSeoDescription,
  areaSeoTitle,
  matchesAreaTeam,
} from "../src/lib/areas";
import {
  OFFICE_ALIASES,
  OFFICE_DESCRIPTION,
  OFFICE_HISTORY,
  OFFICE_INTRO,
  OFFICE_MISSION,
  OFFICE_PATH,
  OFFICE_PHILOSOPHY,
  OFFICE_TITLE,
  OFFICE_VALUES,
  OFFICE_VISION,
} from "../src/lib/office";
import {
  portfolioAreaId,
  portfolioImage,
  portfolioPath,
  portfolioSeoDescription,
  portfolioSeoTitle,
} from "../src/lib/portfolio";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.resolve(rootDir, "dist");
const templatePath = path.resolve(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("Dist index.html not found. Run 'npm run build' first.");
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, "utf-8");

interface MetaData {
  title: string;
  description: string;
  imageUrl: string;
  url: string;
  type?: string;
  author?: string;
  publishDate?: string;
  canonicalUrl?: string;
  /** Substitui o JSON-LD padrão (Article/WebPage). */
  jsonLd?: object[];
  /** HTML estático colocado dentro de #root, lido pelos buscadores antes do React montar. */
  bodyHtml?: string;
  /** Título completo, sem o sufixo da marca. */
  rawTitle?: boolean;
  /** Título só da aba/Google (o og:title continua com `title`). */
  seoTitle?: string;
  /** Pede ao Google para não mostrar a página nas buscas. */
  noindex?: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}


// ---------- Profissionais (páginas individuais) ----------
const SITE_URL = "https://www.gdr.adv.br";
const DEFAULT_SHARE_IMAGE =
  "https://res.cloudinary.com/sejeqnlu/image/upload/f_auto/q_auto/Gemini_Generated_Image_mj9hm9mj9hm9mj9h.jpg";

interface TeamEntry {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  imageRef?: any;
  area?: string;
  bio?: string;
  credentials?: string[];
  category?: string;
  isHonorary?: boolean;
}

function normalizeText(value: string): string {
  return (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function nameWords(name: string): string[] {
  return normalizeText(name)
    .split(/\s+/)
    .filter((w) => w && !["dr", "dra", "dr.", "dra."].includes(w));
}

// Mesma regra de src/lib/team.ts: "Dra. Marja Severo" -> "marja-severo"
function professionalSlug(name: string): string {
  return nameWords(name)
    .join(" ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function loadTeam(): TeamEntry[] {
  const teamPath = path.resolve(rootDir, "public/admin/data/team_members.json");
  if (!fs.existsSync(teamPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(teamPath, "utf-8"));
    return Array.isArray(parsed) ? parsed : parsed.team || [];
  } catch (e) {
    console.warn("Could not parse team_members.json for prerendering:", e);
    return [];
  }
}

const TEAM = loadTeam();

function containsWord(text: string, word: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`).test(text);
}

// Mesma regra de isAuthoredBy em src/lib/team.ts.
function isAuthoredBy(author: string, member: TeamEntry): boolean {
  const text = normalizeText(author);
  const words = nameWords(member.name);
  if (!text || words.length === 0) return false;
  const first = words[0];
  const last = words[words.length - 1];
  if (!containsWord(text, first)) return false;
  const shares = TEAM.some((o) => o.name !== member.name && nameWords(o.name)[0] === first);
  return !shares || containsWord(text, last);
}

function authorProfileUrl(author: string): string | null {
  const matches = TEAM.filter((m) => isAuthoredBy(author, m));
  return matches.length === 1 ? `${SITE_URL}/profissionais/${professionalSlug(matches[0].name)}` : null;
}

// "Dr. Murilo Gouvêa dos Reis e Dr. Mauro de Moraes" -> uma Person por autor, com link para o perfil quando for da equipe.
function authorsJsonLd(author: string): object {
  const names = author
    .split(/,|\s+e\s+/)
    .map((n) => n.trim())
    .filter(Boolean);
  const people = names.map((name) => {
    const url = authorProfileUrl(name);
    return url ? { "@type": "Person", name, url } : { "@type": "Person", name };
  });
  return people.length === 1 ? people[0] : people;
}

// JSON-LD padrão de artigos e páginas, montado como objeto (texto com quebra de linha não invalida o JSON).
function defaultJsonLd(meta: MetaData): object {
  const isArticle = (meta.type || "article") === "article";
  const description = (meta.description || "Gouvêa dos Reis Advogados — Advocacia Estratégica").replace(/\s+/g, " ").trim();
  const data: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": isArticle ? "Article" : "WebPage",
    headline: meta.title.replace(/\s+/g, " ").trim(),
    description,
    image: [meta.imageUrl.trim()],
    url: meta.url.trim(),
    publisher: {
      "@type": "Organization",
      name: "Gouvêa dos Reis Advogados",
      url: "https://www.gdr.adv.br",
      logo: {
        "@type": "ImageObject",
        url: "https://res.cloudinary.com/sejeqnlu/image/upload/f_auto/q_auto/Gemini_Generated_Image_mj9hm9mj9hm9mj9h.jpg",
      },
    },
  };
  if (meta.author) data.author = authorsJsonLd(meta.author);
  return data;
}

function teamImageUrl(ref: any): string {
  const value = typeof ref === "string" ? ref : ref?.asset?._ref || ref?._ref || "";
  if (!value) return DEFAULT_SHARE_IMAGE;
  if (value.startsWith("http")) return value;
  if (value.startsWith("/")) return `${SITE_URL}${value}`;
  if (value.includes(".") && !value.startsWith("image-")) return `${SITE_URL}/${value}`;
  const clean = value.replace(/^image-/, "");
  const i = clean.lastIndexOf("-");
  return i === -1 ? DEFAULT_SHARE_IMAGE : `https://cdn.sanity.io/images/xkc900rm/production/${clean.substring(0, i)}.${clean.substring(i + 1)}`;
}

// "Advogada Imobiliária • OAB/SC 31.120" -> "Advogada Imobiliária"
function cleanRole(role?: string): string {
  return (role || "")
    .split("•")[0]
    .replace(/\s*OAB\/[A-Z]{2}\s*[\d.]+/gi, "")
    .trim();
}

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

// Áreas citadas no perfil, para o campo knowsAbout do schema.
function areaTopics(area?: string): string[] {
  return (area || "")
    .split(/,|\s+e\s+|\||;/)
    .map((t) => t.replace(/\(.*?\)/g, "").trim())
    .filter((t) => t.length > 2);
}

const ORGANIZATION_REF = {
  "@type": "LegalService",
  "@id": `${SITE_URL}/#organization`,
  name: "Gouvêa dos Reis Advogados",
  url: `${SITE_URL}/`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Florianópolis",
    addressRegion: "SC",
    addressCountry: "BR",
  },
};

// ---------- SEO de conteúdos: artigos, notícias, vídeos e e-books ----------
const ORG_PUBLISHER = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Gouvêa dos Reis Advogados",
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo/gdr-logo-cinza-escuro.svg` },
};

// Datas no formato ISO (2026, 2026-05 ou 2026-05-12); outras são ignoradas no schema.
function isoDate(d?: string): string | undefined {
  const v = (d || "").trim();
  return /^\d{4}(-\d{2}(-\d{2})?)?$/.test(v) ? v : undefined;
}

// 2057 -> "PT34M17S"
function isoDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const sec = seconds % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${sec || (!h && !m) ? `${sec}S` : ""}`;
}

// ID do vídeo em links do YouTube (watch?v=, youtu.be/, embed/, shorts/).
function youtubeId(url?: string): string | undefined {
  const m = (url || "").match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : undefined;
}

function breadcrumbLd(items: { name: string; url: string }[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}

function articleLd(opts: {
  type?: "Article" | "NewsArticle";
  title: string;
  description: string;
  image: string;
  url: string;
  date?: string;
  author?: string;
  section?: string;
  video?: object;
}): object {
  const date = isoDate(opts.date);
  const data: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": opts.type || "Article",
    headline: truncate(opts.title, 110),
    description: truncate(opts.description, 300),
    image: [opts.image.trim()],
    url: opts.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": opts.url },
    inLanguage: "pt-BR",
    publisher: ORG_PUBLISHER,
    isAccessibleForFree: true,
  };
  if (date) {
    data.datePublished = date;
    data.dateModified = date;
  }
  if (opts.author) data.author = authorsJsonLd(opts.author);
  else data.author = { "@type": "Organization", name: "Gouvêa dos Reis Advogados", url: `${SITE_URL}/` };
  if (opts.section) data.articleSection = opts.section;
  if (opts.video) data.video = opts.video;
  return data;
}

function videoLd(opts: { name: string; description: string; id: string; url?: string; date?: string }): Record<string, any> {
  const data: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: truncate(opts.name, 100),
    description: truncate(opts.description || opts.name, 300),
    thumbnailUrl: [`https://i.ytimg.com/vi/${opts.id}/hqdefault.jpg`],
    embedUrl: `https://www.youtube.com/embed/${opts.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${opts.id}`,
    inLanguage: "pt-BR",
    publisher: ORG_PUBLISHER,
  };
  // Data e duração reais do YouTube, quando conhecidas; senão o ano informado no material.
  const yt = YOUTUBE_VIDEOS[opts.id];
  const date = yt?.publishedAt || isoDate(opts.date);
  if (date) data.uploadDate = date;
  if (yt?.duration) data.duration = isoDuration(yt.duration);
  if (opts.url) data.url = opts.url;
  return data;
}

// Texto do artigo em HTML simples, lido pelos buscadores antes do React montar.
function articleBodyHtml(article: any, url: string): string {
  const p = (t: string) => `<p>${escapeHtml(t)}</p>`;
  const parts: string[] = [];
  parts.push(`<nav><a href="/">Início</a> / <a href="/materiais">Materiais</a> / ${escapeHtml(article.title)}</nav>`);
  parts.push(`<h1>${escapeHtml(article.title)}</h1>`);
  if (article.author) parts.push(`<p>Por ${escapeHtml(article.author)}</p>`);
  if (article.lead) parts.push(p(article.lead));
  for (const sec of article.sections || []) {
    if (sec.heading) parts.push(`<h2>${escapeHtml(sec.heading)}</h2>`);
    (sec.content || []).forEach((c: string) => parts.push(p(c)));
    if (sec.bullets?.length)
      parts.push(`<ul>${sec.bullets.map((b: any) => `<li>${b.title ? `<strong>${escapeHtml(b.title)}</strong>: ` : ""}${escapeHtml(b.text)}</li>`).join("")}</ul>`);
    if (sec.numberedList?.length)
      parts.push(`<ol>${sec.numberedList.map((b: any) => `<li>${b.title ? `<strong>${escapeHtml(b.title)}</strong>: ` : ""}${escapeHtml(b.text)}</li>`).join("")}</ol>`);
    if (sec.callout) parts.push(p(`${sec.callout.title ? sec.callout.title + ": " : ""}${sec.callout.text}`));
  }
  if (article.conclusion) {
    parts.push(`<h2>${escapeHtml(article.conclusionTitle || "Conclusão")}</h2>`);
    parts.push(p(article.conclusion));
  }
  const vid = youtubeId(article.youtubeVideoUrl);
  if (vid) parts.push(`<p><a href="https://www.youtube.com/watch?v=${vid}">${escapeHtml(article.youtubeVideoTitle || "Assista ao vídeo")}</a></p>`);
  return `<article class="max-w-3xl mx-auto px-6 pt-36 pb-16" itemscope itemtype="https://schema.org/Article"><link itemprop="mainEntityOfPage" href="${url}" />${parts.join("")}</article>`;
}

function generateHtmlWithMeta(template: string, meta: MetaData): string {
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description || "Gouvêa dos Reis Advogados — Advocacia Estratégica");
  const safeImg = meta.imageUrl.trim();
  const safeUrl = meta.url.trim();
  const safeCanonical = (meta.canonicalUrl || meta.url).trim();
  const safeType = meta.type || "article";
  const fullTitle = meta.seoTitle ? escapeHtml(meta.seoTitle) : meta.rawTitle ? safeTitle : escapeHtml(withBrand(meta.title));

  let html = template;

  // Replace <title>
  html = html.replace(/<title>.*?<\/title>/i, `<title>${fullTitle}</title>`);

  // Meta tags to inject or replace
  const ogTags = `
    <!-- Primary SEO & Social Meta (Prerendered for WhatsApp & Crawlers) -->
    <meta name="title" content="${safeTitle}" />${meta.noindex ? '\n    <meta name="robots" content="noindex, follow" />' : ""}
    <meta name="description" content="${safeDesc}" />

    <!-- Open Graph / Facebook / WhatsApp -->
    <meta property="og:site_name" content="Gouvêa dos Reis Advogados" />
    <meta property="og:type" content="${safeType}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:url" content="${safeUrl}" />
    <meta property="og:image" content="${safeImg}" />
    <meta property="og:image:secure_url" content="${safeImg}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:alt" content="${safeTitle}" />
    <meta property="og:locale" content="pt_BR" />
${safeType === "article" && isoDate(meta.publishDate) ? `    <meta property="article:published_time" content="${isoDate(meta.publishDate)}" />\n` : ""}
    <!-- WhatsApp / Microdata Fallback -->
    <meta itemprop="name" content="${safeTitle}" />
    <meta itemprop="description" content="${safeDesc}" />
    <meta itemprop="image" content="${safeImg}" />
    <link rel="image_src" href="${safeImg}" />
    <link rel="canonical" href="${safeCanonical}" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeImg}" />

    <!-- Schema.org JSON-LD Structured Data for Rich Snippets -->
    ${(meta.jsonLd || [defaultJsonLd(meta)]).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n    ")}
  `;

  // Remove existing static OG and Twitter meta tags to prevent duplicates
  html = html
    .replace(/<meta\s+name="title"[^>]*>\s*/gi, "")
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, "")
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, "")
    .replace(/<meta\s+property="(?:og|article):[^"]+"[^>]*>\s*/gi, "")
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>\s*/gi, "")
    .replace(/<meta\s+itemprop="[^"]+"[^>]*>\s*/gi, "")
    .replace(/<link\s+rel="image_src"[^>]*>\s*/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, "");

  // Insert before </head>
  html = html.replace("</head>", `${ogTags}\n  </head>`);

  if (meta.bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${meta.bodyHtml}</div>`);
  }

  return html;
}

function ensureDirAndWriteFile(filePath: string, content: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content, "utf-8");
}

console.log("Starting static prerender of article and material pages for WhatsApp/OpenGraph...");

let count = 0;
const sitemapArticleUrls: string[] = [];
// Vídeos, e-books e outros materiais com página própria em /materiais/<id>.
const sitemapMaterialEntries: { loc: string; video?: { id: string; title: string; description: string } }[] = [];
// Lista de todos os conteúdos, usada na página /materiais.
const materialsListing: { title: string; url: string; label: string }[] = [];

// 1. Process all hardcoded articles in ARTICLES_DATA
for (const article of ARTICLES_DATA) {
  const meta: MetaData = {
    title: article.title,
    seoTitle: articleSeoTitle(article),
    description: article.description || article.lead,
    imageUrl: article.imageUrl,
    url: `https://www.gdr.adv.br/artigo/${article.slug}`,
    type: "article",
    author: article.author,
    publishDate: article.date,
  };
  const articleVideoId = youtubeId(article.youtubeVideoUrl);
  const articleVideo = articleVideoId
    ? videoLd({ name: article.youtubeVideoTitle || article.title, description: article.description || article.lead, id: articleVideoId, date: article.date })
    : undefined;
  if (articleVideo) delete (articleVideo as any)["@context"];
  meta.jsonLd = [
    articleLd({
      title: article.title,
      description: article.description || article.lead,
      image: article.imageUrl,
      url: meta.url,
      date: article.date,
      author: article.author,
      section: article.subcategory,
      video: articleVideo,
    }),
    breadcrumbLd([
      { name: "Início", url: `${SITE_URL}/` },
      { name: "Materiais", url: `${SITE_URL}/materiais` },
      { name: article.title, url: meta.url },
    ]),
  ];
  meta.bodyHtml = articleBodyHtml(article, meta.url);

  const renderedHtml = generateHtmlWithMeta(templateHtml, meta);
  sitemapArticleUrls.push(meta.url);
  materialsListing.push({ title: article.title, url: meta.url, label: "Artigo" });

  // Write to /artigo/[slug]/index.html and /artigo/[slug].html
  ensureDirAndWriteFile(path.join(distDir, "artigo", article.slug, "index.html"), renderedHtml);
  ensureDirAndWriteFile(path.join(distDir, "artigo", `${article.slug}.html`), renderedHtml);

  // Also write for article.id if different from slug (e.g. a-fim-escala-6x1)
  if (article.id && article.id !== article.slug) {
    ensureDirAndWriteFile(path.join(distDir, "artigo", article.id, "index.html"), renderedHtml);
    ensureDirAndWriteFile(path.join(distDir, "artigo", `${article.id}.html`), renderedHtml);
  }

  // Also write to /materiais/[slug]
  ensureDirAndWriteFile(path.join(distDir, "materiais", article.slug, "index.html"), renderedHtml);
  ensureDirAndWriteFile(path.join(distDir, "materiais", `${article.slug}.html`), renderedHtml);
  if (article.id && article.id !== article.slug) {
    ensureDirAndWriteFile(path.join(distDir, "materiais", article.id, "index.html"), renderedHtml);
    ensureDirAndWriteFile(path.join(distDir, "materiais", `${article.id}.html`), renderedHtml);
  }

  count++;
}

// 2. Process materials from public/admin/data/materials.json if present
const materialsJsonPath = path.resolve(rootDir, "public/admin/data/materials.json");
if (fs.existsSync(materialsJsonPath)) {
  try {
    const raw = fs.readFileSync(materialsJsonPath, "utf-8");
    const parsed = JSON.parse(raw);
    const materials = Array.isArray(parsed) ? parsed : parsed.materials || [];
    for (const item of materials) {
      if (!item.slug && !item.id) continue;
      const targetSlug = item.slug || item.id;
      const alreadyHandled = ARTICLES_DATA.some(
        (a) => a.slug === targetSlug || a.id === targetSlug
      );
      if (alreadyHandled) continue;

      const isArticleItem = item.category === "artigos" && !!item.slug;
      const isNews = item.category === "noticias";
      const vid = youtubeId(item.videoEmbed);
      const isVideo = item.category === "videos" && !!vid;
      const description = item.description || item.lead || "Material do Gouvêa dos Reis Advogados";
      const itemUrl = isArticleItem ? `${SITE_URL}/artigo/${targetSlug}` : `${SITE_URL}/materiais/${targetSlug}`;
      const image = item.imageUrl || (vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : DEFAULT_SHARE_IMAGE);
      const crumbs = breadcrumbLd([
        { name: "Início", url: `${SITE_URL}/` },
        { name: "Materiais", url: `${SITE_URL}/materiais` },
        { name: item.title, url: itemUrl },
      ]);

      let jsonLd: object[];
      if (isVideo) {
        jsonLd = [videoLd({ name: item.title, description, id: vid!, url: itemUrl, date: item.date }), crumbs];
      } else if (isArticleItem || isNews) {
        jsonLd = [
          articleLd({
            type: isNews ? "NewsArticle" : "Article",
            title: item.title,
            description,
            image,
            url: itemUrl,
            date: item.date,
            author: item.author,
            section: item.subcategory,
          }),
          crumbs,
        ];
      } else {
        jsonLd = [
          {
            "@context": "https://schema.org",
            "@type": item.category === "ebooks" ? "DigitalDocument" : "CreativeWork",
            name: item.title,
            description: truncate(description, 300),
            image,
            url: itemUrl,
            inLanguage: "pt-BR",
            publisher: ORG_PUBLISHER,
          },
          crumbs,
        ];
      }

      const bodyHtml =
        `<main class="max-w-3xl mx-auto px-6 pt-36 pb-16">` +
        `<nav><a href="/">Início</a> / <a href="/materiais">Materiais</a> / ${escapeHtml(item.title)}</nav>` +
        `<p>${escapeHtml(item.categoryLabel || "")}</p><h1>${escapeHtml(item.title)}</h1>` +
        `<p>${escapeHtml(description)}</p>` +
        (isVideo
          ? `<iframe src="https://www.youtube.com/embed/${vid}" title="${escapeHtml(item.title)}" loading="lazy" width="560" height="315" allowfullscreen></iframe>`
          : "") +
        `</main>`;

      const meta: MetaData = {
        title: item.title,
        seoTitle: isArticleItem ? articleSeoTitle({ slug: targetSlug, title: item.title }) : undefined,
        description,
        imageUrl: image,
        url: itemUrl,
        type: isArticleItem || isNews ? "article" : isVideo ? "video.other" : "website",
        author: item.author,
        publishDate: item.date,
        jsonLd,
        bodyHtml,
      };

      const renderedHtml = generateHtmlWithMeta(templateHtml, meta);
      if (isArticleItem) {
        sitemapArticleUrls.push(itemUrl);
        ensureDirAndWriteFile(path.join(distDir, "artigo", targetSlug, "index.html"), renderedHtml);
        ensureDirAndWriteFile(path.join(distDir, "artigo", `${targetSlug}.html`), renderedHtml);
      } else {
        sitemapMaterialEntries.push({ loc: itemUrl, video: isVideo ? { id: vid!, title: item.title, description } : undefined });
      }
      ensureDirAndWriteFile(path.join(distDir, "materiais", targetSlug, "index.html"), renderedHtml);
      ensureDirAndWriteFile(path.join(distDir, "materiais", `${targetSlug}.html`), renderedHtml);
      materialsListing.push({ title: item.title, url: itemUrl, label: item.categoryLabel || "" });

      count++;
    }
  } catch (e) {
    console.warn("Could not parse materials.json for prerendering:", e);
  }
}

// 2b. Página de cada profissional: meta, schema Person e conteúdo estático para os buscadores
const sitemapProfessionalUrls: string[] = [];
const allMaterials: any[] = (() => {
  if (!fs.existsSync(materialsJsonPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(materialsJsonPath, "utf-8"));
    return Array.isArray(parsed) ? parsed : parsed.materials || [];
  } catch {
    return [];
  }
})();

for (const member of TEAM) {
  if (!member?.name) continue;
  const slug = professionalSlug(member.name);
  const url = `${SITE_URL}/profissionais/${slug}`;
  const role = cleanRole(member.role);
  const image = teamImageUrl(member.imageRef);
  const honorary = member.isHonorary || member.category === "founder";

  const title = truncate(role ? `${member.name} – ${role}` : member.name, 58);
  const description = truncate(
    honorary
      ? `${member.name}, sócio fundador do Gouvêa dos Reis Advogados em Florianópolis/SC. ${member.bio || ""}`
      : `${member.name}${role ? `, ${role.toLowerCase()}` : ""} no Gouvêa dos Reis Advogados, em Florianópolis/SC.${member.area ? ` Atuação: ${member.area}.` : ""}`,
    158
  );

  const content = allMaterials.filter((m) => m?.author && isAuthoredBy(m.author, member));
  const contentLinks = content
    .map((m) => {
      const href = m.category === "artigos" && m.slug ? `/artigo/${m.slug}` : `/materiais/${m.slug || m.id}`;
      return `<li><a href="${href}">${escapeHtml(m.title || "")}</a></li>`;
    })
    .join("");

  const person: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${url}#person`,
    name: member.name,
    url,
    image,
    jobTitle: role || undefined,
    description: member.bio ? truncate(member.bio, 300) : undefined,
    email: member.email && !honorary ? `mailto:${member.email}` : undefined,
    telephone: member.phone && !honorary ? member.phone : undefined,
    worksFor: ORGANIZATION_REF,
    knowsAbout: areaTopics(member.area).length ? areaTopics(member.area) : undefined,
    hasCredential: member.credentials?.length
      ? member.credentials.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c }))
      : undefined,
  };
  const profilePage = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": url,
    url,
    name: `${member.name} | Gouvêa dos Reis Advogados`,
    inLanguage: "pt-BR",
    mainEntity: { "@id": `${url}#person` },
    isPartOf: { "@type": "WebSite", name: "Gouvêa dos Reis Advogados", url: `${SITE_URL}/` },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Profissionais", item: `${SITE_URL}/profissionais` },
      { "@type": "ListItem", position: 3, name: member.name, item: url },
    ],
  };

  const bodyHtml =
    `<main class="max-w-7xl mx-auto px-8 pt-36 pb-16">` +
    `<nav><a href="/profissionais">Profissionais</a> / ${escapeHtml(member.name)}</nav>` +
    `<img src="${image}" alt="${escapeHtml(member.name)}" width="400" height="500" />` +
    (role ? `<p>${escapeHtml(role)}</p>` : "") +
    `<h1>${escapeHtml(member.name)}</h1>` +
    (member.area ? `<p>${escapeHtml(member.area)}</p>` : "") +
    (member.bio ? `<h2>Trajetória</h2><p>${escapeHtml(member.bio)}</p>` : "") +
    (member.credentials?.length
      ? `<h2>Formação</h2><ul>${member.credentials.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>`
      : "") +
    (contentLinks ? `<h2>Conteúdos</h2><ul>${contentLinks}</ul>` : "") +
    `</main>`;

  const html = generateHtmlWithMeta(templateHtml, {
    title: `${title} | Gouvêa dos Reis Advogados`.length <= 70 ? `${title} | Gouvêa dos Reis Advogados` : withBrand(title),
    rawTitle: true,
    description,
    imageUrl: image,
    url,
    type: "profile",
    jsonLd: [JSON.parse(JSON.stringify(person)), profilePage, breadcrumbs],
    bodyHtml,
  });

  ensureDirAndWriteFile(path.join(distDir, "profissionais", slug, "index.html"), html);
  ensureDirAndWriteFile(path.join(distDir, "profissionais", `${slug}.html`), html);
  sitemapProfessionalUrls.push(url);
}

// Página com todos os profissionais, com links rastreáveis para cada perfil
if (TEAM.length > 0) {
  const listHtml =
    `<main class="max-w-7xl mx-auto px-8 pt-36 pb-16"><h1>Profissionais</h1><ul>` +
    TEAM.filter((m) => m?.name)
      .map(
        (m) =>
          `<li><a href="/profissionais/${professionalSlug(m.name)}">${escapeHtml(m.name)}</a>${m.area ? ` – ${escapeHtml(m.area)}` : ""}</li>`
      )
      .join("") +
    `</ul></main>`;
  const listUrl = `${SITE_URL}/profissionais`;
  const listPage = generateHtmlWithMeta(templateHtml, {
    title: "Profissionais | Gouvêa dos Reis Advogados",
    rawTitle: true,
    description:
      "Conheça os advogados e a equipe do Gouvêa dos Reis Advogados, escritório de advocacia empresarial em Santa Catarina desde 1967.",
    imageUrl: DEFAULT_SHARE_IMAGE,
    url: listUrl,
    type: "website",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": listUrl,
        url: listUrl,
        name: "Profissionais | Gouvêa dos Reis Advogados",
        inLanguage: "pt-BR",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: TEAM.filter((m) => m?.name).map((m, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/profissionais/${professionalSlug(m.name)}`,
            name: m.name,
          })),
        },
      },
    ],
    bodyHtml: listHtml,
  });
  ensureDirAndWriteFile(path.join(distDir, "profissionais", "index.html"), listPage);
  ensureDirAndWriteFile(path.join(distDir, "profissionais.html"), listPage);
}
console.log(`Prerendered ${sitemapProfessionalUrls.length} professional profile pages.`);

// 2c. Página de cada área de atuação: meta, schema Service e conteúdo estático para os buscadores
const sitemapAreaUrls: string[] = [];
const practiceAreas: any[] = (() => {
  const areasPath = path.resolve(rootDir, "public/admin/data/practice_areas.json");
  if (!fs.existsSync(areasPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(areasPath, "utf-8"));
    return Array.isArray(parsed) ? parsed : parsed.areas || [];
  } catch {
    return [];
  }
})();

practiceAreas.forEach((area, index) => {
  if (!area?.id || !area?.title) return;
  const url = `${SITE_URL}${areaPath(area)}`;
  const heading = areaHeading(area);
  const lawyers = TEAM.filter(
    (m) => (m.category === "juridico" || m.category === "conselho") && matchesAreaTeam(area, m)
  );
  const related = areaContent(area, allMaterials);
  const others = [1, 2, 3, 4]
    .map((n) => practiceAreas[(index + n) % practiceAreas.length])
    .filter((a) => a && a.id !== area.id);

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: heading,
    serviceType: heading,
    description: area.extendedDescription || area.description,
    url,
    image: areaImage(area, 1200),
    areaServed: { "@type": "State", name: "Santa Catarina" },
    provider: ORGANIZATION_REF,
    hasOfferCatalog: area.howWeAct?.length
      ? {
          "@type": "OfferCatalog",
          name: `Como atuamos em ${heading}`,
          itemListElement: area.howWeAct.map((item: string) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item },
          })),
        }
      : undefined,
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Áreas de atuação", item: `${SITE_URL}/areas-de-atuacao` },
      { "@type": "ListItem", position: 3, name: area.title, item: url },
    ],
  };

  const linkList = (items: string[]) => (items.length ? `<ul>${items.join("")}</ul>` : "");
  const bodyHtml =
    `<main class="max-w-7xl mx-auto px-8 pt-36 pb-16">` +
    `<nav><a href="/areas-de-atuacao">Áreas de atuação</a> / ${escapeHtml(area.title)}</nav>` +
    `<p>Área de atuação</p><h1>${escapeHtml(heading)}</h1>` +
    (area.description ? `<p>${escapeHtml(area.description)}</p>` : "") +
    (area.extendedDescription ? `<h2>Sobre a área</h2><p>${escapeHtml(area.extendedDescription)}</p>` : "") +
    (area.howWeAct?.length
      ? `<h2>Como atuamos</h2>${linkList(area.howWeAct.map((i: string) => `<li>${escapeHtml(i)}</li>`))}`
      : "") +
    (lawyers.length
      ? `<h2>Profissionais da área</h2>${linkList(
          lawyers.map((m) => `<li><a href="/profissionais/${professionalSlug(m.name)}">${escapeHtml(m.name)}</a></li>`)
        )}`
      : "") +
    (related.length
      ? `<h2>Conteúdos sobre ${escapeHtml(heading)}</h2>${linkList(
          related.map((m: any) => {
            const href = m.category === "artigos" && m.slug ? `/artigo/${m.slug}` : `/materiais/${m.slug || m.id}`;
            return `<li><a href="${href}">${escapeHtml(m.title || "")}</a></li>`;
          })
        )}`
      : "") +
    `<h2>Outras áreas</h2>${linkList(others.map((a) => `<li><a href="${areaPath(a)}">${escapeHtml(a.title)}</a></li>`))}` +
    `</main>`;

  const html = generateHtmlWithMeta(templateHtml, {
    title: areaSeoTitle(area),
    rawTitle: true,
    description: areaSeoDescription(area),
    imageUrl: areaImage(area, 1200),
    url,
    type: "website",
    jsonLd: [JSON.parse(JSON.stringify(service)), breadcrumbs],
    bodyHtml,
  });

  ensureDirAndWriteFile(path.join(distDir, "areas-de-atuacao", areaPath(area).split("/").pop()!, "index.html"), html);
  ensureDirAndWriteFile(path.join(distDir, "areas-de-atuacao", `${areaPath(area).split("/").pop()}.html`), html);
  sitemapAreaUrls.push(url);
});

// /areas-de-atuacao mostra a home na grade de áreas; o HTML estático lista os links para cada área.
if (practiceAreas.length > 0) {
  const areasIndex = generateHtmlWithMeta(templateHtml, {
    title: "Áreas de Atuação",
    description:
      "Áreas de atuação do Gouvêa dos Reis Advogados em Santa Catarina: empresarial, tributário, trabalhista, imobiliário, administrativo, família e sucessões, LGPD e penal empresarial.",
    imageUrl: DEFAULT_SHARE_IMAGE,
    url: `${SITE_URL}/areas-de-atuacao`,
    canonicalUrl: `${SITE_URL}/`,
    type: "website",
    bodyHtml:
      `<main class="max-w-7xl mx-auto px-8 pt-36 pb-16"><h1>Áreas de atuação</h1><ul>` +
      practiceAreas
        .filter((a) => a?.id && a?.title)
        .map((a) => `<li><a href="${areaPath(a)}">${escapeHtml(areaHeading(a))}</a></li>`)
        .join("") +
      `</ul></main>`,
  });
  ensureDirAndWriteFile(path.join(distDir, "areas-de-atuacao", "index.html"), areasIndex);
  ensureDirAndWriteFile(path.join(distDir, "areas-de-atuacao.html"), areasIndex);
}
console.log(`Prerendered ${sitemapAreaUrls.length} practice area pages.`);

// 2c2. Página de cada solução do portfólio
const sitemapPortfolioUrls: string[] = [];
const portfolioCases: any[] = (() => {
  const casesPath = path.resolve(rootDir, "public/admin/data/portfolio_cases.json");
  if (!fs.existsSync(casesPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(casesPath, "utf-8"));
    return Array.isArray(parsed) ? parsed : parsed.cases || [];
  } catch {
    return [];
  }
})();

portfolioCases.forEach((sector) => {
  if (!sector?.id || !sector?.name) return;
  const url = `${SITE_URL}${portfolioPath(sector)}`;
  const area = practiceAreas.find((a) => a.id === portfolioAreaId(sector));
  const lawyers = area
    ? TEAM.filter((m) => (m.category === "juridico" || m.category === "conselho") && matchesAreaTeam(area, m))
    : [];
  const others = portfolioCases.filter((o) => o?.id && o.id !== sector.id && o.name);
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: sector.name,
    serviceType: sector.name,
    description: sector.description,
    url,
    image: portfolioImage(sector, 1200, 630),
    areaServed: { "@type": "State", name: "Santa Catarina" },
    provider: ORGANIZATION_REF,
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Portfólio", item: `${SITE_URL}/portfolio` },
      { "@type": "ListItem", position: 3, name: sector.name, item: url },
    ],
  };
  const list = (items: string[]) => (items.length ? `<ul>${items.join("")}</ul>` : "");
  const bodyHtml =
    `<main class="max-w-7xl mx-auto px-8 pt-36 pb-16">` +
    `<nav><a href="/portfolio">Portfólio</a> / ${escapeHtml(sector.name)}</nav>` +
    `<p>Portfólio</p><h1>${escapeHtml(sector.name)}</h1>` +
    (sector.representativeness ? `<p>${escapeHtml(sector.representativeness)}</p>` : "") +
    (sector.description ? `<h2>Sobre a solução</h2><p>${escapeHtml(sector.description)}</p>` : "") +
    (sector.highlights?.length
      ? `<h2>Como atuamos</h2>${list(sector.highlights.map((h: string) => `<li>${escapeHtml(h)}</li>`))}`
      : "") +
    (area ? `<h2>Área de atuação</h2><p><a href="${areaPath(area)}">${escapeHtml(area.title)}</a></p>` : "") +
    (lawyers.length
      ? `<h2>Profissionais responsáveis</h2>${list(
          lawyers.map((m) => `<li><a href="/profissionais/${professionalSlug(m.name)}">${escapeHtml(m.name)}</a></li>`)
        )}`
      : "") +
    `<h2>Outras soluções</h2>${list(others.map((o) => `<li><a href="${portfolioPath(o)}">${escapeHtml(o.name)}</a></li>`))}` +
    `</main>`;

  const html = generateHtmlWithMeta(templateHtml, {
    title: portfolioSeoTitle(sector),
    rawTitle: true,
    description: portfolioSeoDescription(sector),
    imageUrl: portfolioImage(sector, 1200, 630),
    url,
    type: "website",
    jsonLd: [JSON.parse(JSON.stringify(service)), breadcrumbs],
    bodyHtml,
  });
  const slug = portfolioPath(sector).split("/").pop()!;
  ensureDirAndWriteFile(path.join(distDir, "solucoes", slug, "index.html"), html);
  ensureDirAndWriteFile(path.join(distDir, "solucoes", `${slug}.html`), html);
  sitemapPortfolioUrls.push(url);
});
console.log(`Prerendered ${sitemapPortfolioUrls.length} portfolio pages.`);

// 2d. Página "O Escritório" (história, filosofia, missão, visão e valores) e seus endereços antigos
const officeUrl = `${SITE_URL}${OFFICE_PATH}`;
{
  const p = (t: string) => `<p>${escapeHtml(t)}</p>`;
  const officeHtml =
    `<main class="max-w-7xl mx-auto px-8 pt-36 pb-16">` +
    `<h1>Gouvêa dos Reis Advogados</h1>${p(OFFICE_INTRO)}` +
    `<h2>Nossa história</h2>${OFFICE_HISTORY.map(p).join("")}` +
    `<h2>Filosofia</h2><h3>${escapeHtml(OFFICE_PHILOSOPHY.heading)}</h3>${p(OFFICE_PHILOSOPHY.text)}` +
    `<h2>Missão</h2>${p(OFFICE_MISSION)}` +
    `<h2>Visão</h2>${p(OFFICE_VISION)}` +
    `<h2>Valores</h2><ul>${OFFICE_VALUES.map((v) => `<li><strong>${escapeHtml(v.title)}</strong>: ${escapeHtml(v.text)}</li>`).join("")}</ul>` +
    `</main>`;
  const officePage = generateHtmlWithMeta(templateHtml, {
    title: OFFICE_TITLE,
    rawTitle: true,
    description: OFFICE_DESCRIPTION,
    imageUrl: DEFAULT_SHARE_IMAGE,
    url: officeUrl,
    type: "website",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${officeUrl}#webpage`,
        url: officeUrl,
        name: OFFICE_TITLE,
        description: OFFICE_DESCRIPTION,
        inLanguage: "pt-BR",
        about: { ...ORGANIZATION_REF, foundingDate: "1967" },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "O escritório", item: officeUrl },
        ],
      },
    ],
    bodyHtml: officeHtml,
  });
  for (const route of [OFFICE_PATH, ...OFFICE_ALIASES]) {
    const name = route.replace(/^\//, "");
    ensureDirAndWriteFile(path.join(distDir, name, "index.html"), officePage);
    ensureDirAndWriteFile(path.join(distDir, `${name}.html`), officePage);
  }
}
console.log("Prerendered office page.");

// 3. Process top-level pages
const HOME_URL = "https://www.gdr.adv.br/";
const staticPages: { route: string; title: string; description: string; canonical?: string; seoTitle?: string; noindex?: boolean; bodyHtml?: string }[] = [
  {
    route: "materiais",
    title: "Materiais e conhecimento jurídico",
    description: "Artigos, vídeos, e-books e palestras do Gouvêa dos Reis Advogados sobre direito trabalhista, tributário, empresarial, imobiliário e outros temas.",
  },
  {
    route: "blog",
    title: "Artigos e Análises Jurídicas",
    description: "Publicações técnicas, notícias jurídicas e análises sobre o cenário empresarial pelo Gouvêa dos Reis Advogados.",
    canonical: "https://www.gdr.adv.br/materiais",
  },
  {
    route: "equipe",
    title: "Profissionais",
    description: "Conheça os advogados e a equipe do Gouvêa dos Reis Advogados.",
    canonical: "https://www.gdr.adv.br/profissionais",
  },
  {
    route: "atuacao",
    title: "Áreas de Atuação",
    description: "Direito empresarial, tributário, trabalhista, imobiliário, administrativo, família e sucessões, LGPD e penal empresarial.",
    canonical: HOME_URL,
  },
  {
    route: "portfolio",
    title: "Portfólio de Soluções Jurídicas",
    description: "Soluções jurídicas do Gouvêa dos Reis Advogados: reforma tributária, NR-1, LGPD, remuneração variável e gestão de passivos.",
    canonical: HOME_URL,
  },
  {
    route: "contato",
    title: "Contato",
    seoTitle: CONTACT_SEO_TITLE,
    description: CONTACT_SEO_DESCRIPTION,
    bodyHtml:
      `<main class="max-w-3xl mx-auto px-6 pt-36 pb-16"><h1>Contato</h1>` +
      `<p>Gouvêa dos Reis Advogados — Avenida Rio Branco, 691, 3º andar, Centro Executivo Atlantis, Centro, Florianópolis (SC), 88015-203.</p>` +
      `<ul><li>WhatsApp e telefone: <a href="https://wa.me/554832229696">(48) 3222-9696</a></li>` +
      `<li>E-mail: <a href="mailto:secretaria@gdr.adv.br">secretaria@gdr.adv.br</a></li>` +
      `<li>Atendimento: segunda a sexta, das 8h às 12h e das 13h30 às 18h.</li></ul></main>`,
  },
  {
    route: "link",
    title: "Links Oficiais e Atendimento",
    description: "Canais rápidos de atendimento, WhatsApp e materiais do Gouvêa dos Reis Advogados.",
    noindex: true,
  },
  {
    route: "bio",
    title: "Links Oficiais e Atendimento",
    description: "Canais rápidos de atendimento, WhatsApp e materiais do Gouvêa dos Reis Advogados.",
    canonical: "https://www.gdr.adv.br/link",
    noindex: true,
  },
];

for (const page of staticPages) {
  const pageMeta: MetaData = {
    title: page.title,
    description: page.description,
    imageUrl: "https://res.cloudinary.com/sejeqnlu/image/upload/f_auto/q_auto/Gemini_Generated_Image_mj9hm9mj9hm9mj9h.jpg",
    url: `https://www.gdr.adv.br/${page.route}`,
    canonicalUrl: page.canonical,
    type: "website",
    seoTitle: page.seoTitle,
    noindex: page.noindex,
    bodyHtml: page.bodyHtml,
  };
  if (page.route === "materiais") {
    const listUrl = `${SITE_URL}/materiais`;
    pageMeta.jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: page.title,
        description: page.description,
        url: listUrl,
        inLanguage: "pt-BR",
        isPartOf: { "@type": "WebSite", name: "Gouvêa dos Reis Advogados", url: `${SITE_URL}/` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: materialsListing.length,
          itemListElement: materialsListing.map((m, i) => ({ "@type": "ListItem", position: i + 1, url: m.url, name: m.title })),
        },
      },
      breadcrumbLd([
        { name: "Início", url: `${SITE_URL}/` },
        { name: "Materiais", url: listUrl },
      ]),
    ];
    pageMeta.bodyHtml =
      `<main class="max-w-7xl mx-auto px-6 pt-36 pb-16"><h1>${escapeHtml(page.title)}</h1>` +
      `<p>${escapeHtml(page.description)}</p><ul>` +
      materialsListing.map((m) => `<li><a href="${m.url.replace(SITE_URL, "")}">${escapeHtml(m.title)}</a>${m.label ? ` (${escapeHtml(m.label)})` : ""}</li>`).join("") +
      `</ul></main>`;
  }
  const rendered = generateHtmlWithMeta(templateHtml, pageMeta);
  ensureDirAndWriteFile(path.join(distDir, page.route, "index.html"), rendered);
  ensureDirAndWriteFile(path.join(distDir, `${page.route}.html`), rendered);
}

// 4. Generate sitemap.xml with the indexable URLs
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries: {
  loc: string;
  lastmod?: string;
  priority: string;
  video?: { id: string; title: string; description: string };
}[] = [
  { loc: HOME_URL, lastmod: today, priority: "1.0" },
  { loc: "https://www.gdr.adv.br/materiais", lastmod: today, priority: "0.8" },
  { loc: "https://www.gdr.adv.br/profissionais", lastmod: today, priority: "0.8" },
  { loc: officeUrl, lastmod: today, priority: "0.8" },
  { loc: "https://www.gdr.adv.br/contato", lastmod: today, priority: "0.6" },
  ...sitemapProfessionalUrls.map((loc) => ({ loc, lastmod: today, priority: "0.7" })),
  ...sitemapAreaUrls.map((loc) => ({ loc, lastmod: today, priority: "0.8" })),
  ...sitemapPortfolioUrls.map((loc) => ({ loc, lastmod: today, priority: "0.7" })),
  ...Array.from(new Set(sitemapArticleUrls)).map((loc) => ({ loc, priority: "0.7" })),
  ...sitemapMaterialEntries.map((e) => ({ loc: e.loc, priority: "0.5", video: e.video })),
];
const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n` +
  sitemapEntries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeHtml(e.loc)}</loc>\n` +
        (e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : "") +
        `    <priority>${e.priority}</priority>\n` +
        (e.video
          ? `    <video:video>\n` +
            `      <video:thumbnail_loc>https://i.ytimg.com/vi/${e.video.id}/hqdefault.jpg</video:thumbnail_loc>\n` +
            `      <video:title>${escapeHtml(truncate(e.video.title, 100))}</video:title>\n` +
            `      <video:description>${escapeHtml(truncate(e.video.description, 2000))}</video:description>\n` +
            `      <video:player_loc>https://www.youtube.com/embed/${e.video.id}</video:player_loc>\n` +
            (YOUTUBE_VIDEOS[e.video.id]
              ? `      <video:duration>${YOUTUBE_VIDEOS[e.video.id].duration}</video:duration>\n` +
                `      <video:publication_date>${YOUTUBE_VIDEOS[e.video.id].publishedAt}</video:publication_date>\n`
              : "") +
            `    </video:video>\n`
          : "") +
        `  </url>`
    )
    .join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf-8");
console.log(`Sitemap generated with ${sitemapEntries.length} URLs.`);

console.log(`Prerender complete! Successfully generated ${count} article/material static pages with OpenGraph metadata.`);
