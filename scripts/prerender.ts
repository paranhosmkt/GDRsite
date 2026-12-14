import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ARTICLES_DATA, getArticleBySlug } from "../src/data/articlesData";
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
  /** Título completo, sem o sufixo " | GDR Advogados". */
  rawTitle?: boolean;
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

function generateHtmlWithMeta(template: string, meta: MetaData): string {
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description || "Gouvêa dos Reis Advogados — Advocacia Estratégica");
  const safeImg = meta.imageUrl.trim();
  const safeUrl = meta.url.trim();
  const safeCanonical = (meta.canonicalUrl || meta.url).trim();
  const safeType = meta.type || "article";
  const fullTitle = meta.rawTitle ? safeTitle : `${safeTitle} | GDR Advogados`;

  let html = template;

  // Replace <title>
  html = html.replace(/<title>.*?<\/title>/i, `<title>${fullTitle}</title>`);

  // Meta tags to inject or replace
  const ogTags = `
    <!-- Primary SEO & Social Meta (Prerendered for WhatsApp & Crawlers) -->
    <meta name="title" content="${safeTitle}" />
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
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, "")
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/gi, "")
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

// 1. Process all hardcoded articles in ARTICLES_DATA
for (const article of ARTICLES_DATA) {
  const meta: MetaData = {
    title: article.title,
    description: article.description || article.lead,
    imageUrl: article.imageUrl,
    url: `https://www.gdr.adv.br/artigo/${article.slug}`,
    type: "article",
    author: article.author,
    publishDate: article.date,
  };

  const renderedHtml = generateHtmlWithMeta(templateHtml, meta);
  sitemapArticleUrls.push(meta.url);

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

      const meta: MetaData = {
        title: item.title,
        description: item.description || item.lead || "Material exclusivo Gouvêa dos Reis Advogados",
        imageUrl: item.imageUrl || "https://res.cloudinary.com/sejeqnlu/image/upload/f_auto/q_auto/Gemini_Generated_Image_mj9hm9mj9hm9mj9h.jpg",
        url: `https://www.gdr.adv.br/artigo/${targetSlug}`,
        type: "article",
        author: item.author,
        publishDate: item.date,
      };

      const renderedHtml = generateHtmlWithMeta(templateHtml, meta);
      if (item.slug && item.category === "artigos") {
        sitemapArticleUrls.push(meta.url);
      }

      ensureDirAndWriteFile(path.join(distDir, "artigo", targetSlug, "index.html"), renderedHtml);
      ensureDirAndWriteFile(path.join(distDir, "artigo", `${targetSlug}.html`), renderedHtml);
      ensureDirAndWriteFile(path.join(distDir, "materiais", targetSlug, "index.html"), renderedHtml);
      ensureDirAndWriteFile(path.join(distDir, "materiais", `${targetSlug}.html`), renderedHtml);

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
    title: `${title} | Gouvêa dos Reis Advogados`.length <= 70 ? `${title} | Gouvêa dos Reis Advogados` : `${title} | GDR Advogados`,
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
  ensureDirAndWriteFile(path.join(distDir, "portfolio", slug, "index.html"), html);
  ensureDirAndWriteFile(path.join(distDir, "portfolio", `${slug}.html`), html);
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
const staticPages: { route: string; title: string; description: string; canonical?: string }[] = [
  {
    route: "materiais",
    title: "Materiais Educativos, Artigos e E-books",
    description: "Acesse e-books, artigos técnicos trabalhistas, tributários e imobiliários produzidos pelo Gouvêa dos Reis Advogados.",
  },
  {
    route: "blog",
    title: "Artigos e Análises Jurídicas",
    description: "Publicações técnicas, notícias jurídicas e análises sobre o cenário empresarial pelo GDR Advogados.",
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
    title: "Fale com Nossos Especialistas",
    description: "Canais de atendimento direto e consultoria jurídica personalizada do GDR Advogados.",
    canonical: HOME_URL,
  },
  {
    route: "link",
    title: "Links Oficiais e Atendimento",
    description: "Canais rápidos de atendimento, WhatsApp e materiais do Gouvêa dos Reis Advogados.",
  },
  {
    route: "bio",
    title: "Links Oficiais e Atendimento",
    description: "Canais rápidos de atendimento, WhatsApp e materiais do Gouvêa dos Reis Advogados.",
    canonical: "https://www.gdr.adv.br/link",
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
  };
  const rendered = generateHtmlWithMeta(templateHtml, pageMeta);
  ensureDirAndWriteFile(path.join(distDir, page.route, "index.html"), rendered);
  ensureDirAndWriteFile(path.join(distDir, `${page.route}.html`), rendered);
}

// 4. Generate sitemap.xml with the indexable URLs
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries: { loc: string; lastmod?: string; priority: string }[] = [
  { loc: HOME_URL, lastmod: today, priority: "1.0" },
  { loc: "https://www.gdr.adv.br/materiais", lastmod: today, priority: "0.8" },
  { loc: "https://www.gdr.adv.br/profissionais", lastmod: today, priority: "0.8" },
  { loc: officeUrl, lastmod: today, priority: "0.8" },
  ...sitemapProfessionalUrls.map((loc) => ({ loc, lastmod: today, priority: "0.7" })),
  ...sitemapAreaUrls.map((loc) => ({ loc, lastmod: today, priority: "0.8" })),
  ...sitemapPortfolioUrls.map((loc) => ({ loc, lastmod: today, priority: "0.7" })),
  ...Array.from(new Set(sitemapArticleUrls)).map((loc) => ({ loc, priority: "0.7" })),
];
const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemapEntries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeHtml(e.loc)}</loc>\n` +
        (e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : "") +
        `    <priority>${e.priority}</priority>\n  </url>`
    )
    .join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf-8");
console.log(`Sitemap generated with ${sitemapEntries.length} URLs.`);

console.log(`Prerender complete! Successfully generated ${count} article/material static pages with OpenGraph metadata.`);
