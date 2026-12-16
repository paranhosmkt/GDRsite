import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, Phone, PlayCircle } from "lucide-react";
import { getMaterials, SanityMaterial } from "../lib/sanity";
import {
  FALLBACK_PROFESSIONALS,
  Professional,
  findProfessional,
  firstName,
  getProfessionals,
  isAuthoredBy,
} from "../lib/team";

// Grupos de conteúdo exibidos na página do profissional, na ordem das abas.
const CONTENT_GROUPS: { id: string; label: string; categories: string[] }[] = [
  { id: "artigos", label: "Artigos", categories: ["artigos"] },
  { id: "noticias", label: "Notícias", categories: ["noticias"] },
  { id: "videos", label: "Vídeos", categories: ["videos"] },
  { id: "materiais", label: "Materiais", categories: ["ebooks", "palestras"] },
];

function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function contentImage(item: SanityMaterial): string | undefined {
  if (item.imageUrl) return item.imageUrl;
  const id = youtubeId(item.videoEmbed);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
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

function absoluteUrl(src: string): string {
  if (src.startsWith("http")) return src;
  return `${window.location.origin}${src.startsWith("/") ? "" : "/"}${src}`;
}

// Cria ou atualiza uma tag <meta>/<link> do <head> e devolve uma função que desfaz a mudança.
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

function metaTag(key: "name" | "property", id: string) {
  return () => {
    const m = document.createElement("meta");
    m.setAttribute(key, id);
    return m;
  };
}

function contentLink(item: SanityMaterial): string {
  if (item.category === "artigos" && item.slug) return `/artigo/${item.slug}`;
  return `/materiais/${item.slug || item.id}`;
}

export default function ProfessionalPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [team, setTeam] = useState<Professional[]>(FALLBACK_PROFESSIONALS);
  const [materials, setMaterials] = useState<SanityMaterial[]>([]);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  useEffect(() => {
    getProfessionals().then(setTeam);
    getMaterials().then((data) => setMaterials(data || []));
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveGroup(null);
  }, [slug]);

  const member = findProfessional(team, slug);

  const groups = useMemo(() => {
    if (!member) return [];
    const own = materials.filter((m) => isAuthoredBy(m.author, member, team));
    return CONTENT_GROUPS.map((g) => ({
      ...g,
      items: own.filter((m) => g.categories.includes(m.category)),
    })).filter((g) => g.items.length > 0);
  }, [member, materials, team]);

  // SEO: título, descrição, canonical, Open Graph e dados estruturados (os mesmos do prerender).
  useEffect(() => {
    const undo: (() => void)[] = [];
    const previousTitle = document.title;

    if (!member) {
      undo.push(setHeadTag('meta[name="robots"]', metaTag("name", "robots"), "content", "noindex"));
      return () => undo.forEach((u) => u());
    }

    const url = `${window.location.origin}/profissionais/${member.slug}`;
    const role = cleanRole(member.role);
    const honorary = member.isHonorary || member.category === "founder";
    const base = truncate(role ? `${member.name} – ${role}` : member.name, 58);
    const title = `${base} | Gouvêa dos Reis Advogados`.length <= 70 ? `${base} | Gouvêa dos Reis Advogados` : `${base} | Gouvêa dos Reis`;
    const description = truncate(
      honorary
        ? `${member.name}, sócio fundador do Gouvêa dos Reis Advogados em Florianópolis/SC. ${member.bio || ""}`
        : `${member.name}${role ? `, ${role.toLowerCase()}` : ""} no Gouvêa dos Reis Advogados, em Florianópolis/SC.${member.area ? ` Atuação: ${member.area}.` : ""}`,
      158
    );
    const image = absoluteUrl(member.imageUrl);

    document.title = title;
    undo.push(setHeadTag('meta[name="description"]', metaTag("name", "description"), "content", description));
    undo.push(
      setHeadTag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url)
    );
    undo.push(setHeadTag('meta[property="og:type"]', metaTag("property", "og:type"), "content", "profile"));
    undo.push(setHeadTag('meta[property="og:title"]', metaTag("property", "og:title"), "content", title));
    undo.push(setHeadTag('meta[property="og:description"]', metaTag("property", "og:description"), "content", description));
    undo.push(setHeadTag('meta[property="og:url"]', metaTag("property", "og:url"), "content", url));
    undo.push(setHeadTag('meta[property="og:image"]', metaTag("property", "og:image"), "content", image));

    const person: Record<string, unknown> = {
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
      worksFor: {
        "@type": "LegalService",
        name: "Gouvêa dos Reis Advogados",
        url: `${window.location.origin}/`,
        address: { "@type": "PostalAddress", addressLocality: "Florianópolis", addressRegion: "SC", addressCountry: "BR" },
      },
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.seo = "professional";
    script.textContent = JSON.stringify(person);
    // O HTML pré-renderizado já traz o mesmo schema: evita duplicar na primeira carga.
    const alreadyThere = Array.from(document.head.querySelectorAll('script[type="application/ld+json"]')).some((el) =>
      (el.textContent || "").includes(`${url}#person`)
    );
    if (!alreadyThere) {
      document.head.appendChild(script);
      undo.push(() => script.remove());
    }

    return () => {
      document.title = previousTitle;
      undo.reverse().forEach((u) => u());
    };
  }, [member]);

  if (!member) {
    return (
      <main className="pt-36 pb-24 min-h-[70vh] bg-white">
        <div className="max-w-3xl mx-auto px-8 text-center space-y-6">
          <h1 className="text-2xl sm:text-3xl font-sans font-light text-gdr-dark">Profissional não encontrado</h1>
          <p className="text-sm text-gdr-dark/60">O endereço acessado não corresponde a um profissional do escritório.</p>
          <Link
            to="/profissionais"
            className="inline-flex items-center gap-2 bg-gdr-dark text-white px-6 py-3 text-xs uppercase tracking-widest font-semibold hover:bg-gdr-beige hover:text-gdr-dark transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ver profissionais
          </Link>
        </div>
      </main>
    );
  }

  const current = groups.find((g) => g.id === activeGroup) || groups[0];
  const others = team.filter((p) => p.slug !== member.slug && p.category === member.category).slice(0, 4);

  return (
    <main className="pt-28 lg:pt-36 bg-white">
      {/* Perfil */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pb-16 lg:pb-20">
        <nav aria-label="Trilha de navegação" className="mb-8 text-[11px] uppercase tracking-widest text-gdr-dark/50">
          <Link to="/profissionais" className="hover:text-gdr-dark transition-colors">
            Profissionais
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gdr-dark/80">{member.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden bg-gdr-gray">
              <img
                src={member.imageUrl}
                alt={cleanRole(member.role) ? `${member.name}, ${cleanRole(member.role).toLowerCase()} do Gouvêa dos Reis Advogados` : member.name}
                width={800}
                height={1000}
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover object-top ${member.isHonorary ? "grayscale" : ""}`}
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.25em] text-gdr-beige font-medium">{member.role}</p>
              <h1 className="text-3xl sm:text-4xl font-sans font-light text-gdr-dark leading-tight">{member.name}</h1>
              {member.area && <p className="text-sm sm:text-base text-gdr-dark/70 leading-relaxed">{member.area}</p>}
            </div>

            {(member.email || member.phone) && !member.isHonorary && (
              <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-2 text-gdr-dark hover:text-gdr-beige transition-colors"
                  >
                    <Mail className="w-4 h-4 text-gdr-beige" />
                    {member.email}
                  </a>
                )}
                {member.phone && (
                  <span className="inline-flex items-center gap-2 text-gdr-dark">
                    <Phone className="w-4 h-4 text-gdr-beige" />
                    {member.phone}
                  </span>
                )}
              </div>
            )}

            {member.bio && (
              <div className="border-t border-gdr-border pt-8 space-y-4">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Trajetória</h2>
                <p className="text-sm sm:text-[15px] text-gdr-dark/80 font-light leading-relaxed whitespace-pre-line">
                  {member.bio}
                </p>
              </div>
            )}

            {member.credentials && member.credentials.length > 0 && (
              <div className="border-t border-gdr-border pt-8 space-y-4">
                <h2 className="text-[11px] uppercase tracking-[0.25em] text-gdr-dark/50 font-medium">Formação</h2>
                <ul className="space-y-2">
                  {member.credentials.map((c) => (
                    <li key={c} className="flex items-start gap-3 text-sm text-gdr-dark/80 font-light">
                      <span className="mt-2 w-1 h-1 rotate-45 bg-gdr-beige shrink-0" aria-hidden="true" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!member.isHonorary && (
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 bg-gdr-dark text-white px-6 py-3 text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-gdr-beige hover:text-gdr-dark transition-colors"
              >
                Fale com o escritório
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Conteúdos do profissional */}
      {!member.isHonorary && (
        <section aria-labelledby="conteudos-titulo" className="bg-gdr-gray border-y border-gdr-border py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="border-l-2 border-gdr-beige pl-6">
                <h2 id="conteudos-titulo" className="text-lg sm:text-xl font-sans font-light text-gdr-dark">
                  Conteúdos de {firstName(member)}
                </h2>
              </div>

              {groups.length > 1 && (
                <div role="tablist" aria-label="Tipo de conteúdo" className="flex flex-wrap gap-2">
                  {groups.map((g) => {
                    const selected = current?.id === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveGroup(g.id)}
                        className={`px-4 py-2 text-[10px] sm:text-xs uppercase tracking-widest font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? "bg-gdr-dark text-white border-gdr-dark"
                            : "bg-white text-gdr-dark/70 border-gdr-border hover:border-gdr-dark hover:text-gdr-dark"
                        }`}
                      >
                        {g.label} <span className="opacity-60">({g.items.length})</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {current ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {current.items.map((item) => {
                  const img = contentImage(item);
                  const isVideo = item.category === "videos";
                  return (
                    <li key={item.id}>
                      <Link
                        to={contentLink(item)}
                        className="group flex flex-col h-full bg-white border border-gdr-border hover:border-gdr-beige transition-colors"
                      >
                        <div className="relative aspect-video overflow-hidden bg-gdr-dark">
                          {img && (
                            <img
                              src={img}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          )}
                          {isVideo && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gdr-dark/25">
                              <PlayCircle className="w-12 h-12 text-white/90" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex flex-col flex-grow gap-3">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-gdr-beige font-medium">
                            {item.categoryLabel || current.label}
                            {item.date ? ` · ${item.date}` : ""}
                          </p>
                          <h3 className="text-sm sm:text-base font-sans font-medium text-gdr-dark leading-snug group-hover:text-gdr-beige transition-colors line-clamp-3">
                            {item.title}
                          </h3>
                          <span className="mt-auto inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-semibold text-gdr-dark/60 group-hover:text-gdr-dark">
                            {isVideo ? "Assistir" : item.category === "artigos" ? "Ler artigo" : "Acessar"}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-gdr-dark/60 font-light">
                Em breve, artigos, notícias e vídeos de {firstName(member)} estarão reunidos aqui.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Outros profissionais */}
      {others.length > 0 && (
        <section aria-labelledby="outros-titulo" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div className="border-l-2 border-gdr-beige pl-6">
                <h2 id="outros-titulo" className="text-lg sm:text-xl font-sans font-light text-gdr-dark">
                  Outros profissionais
                </h2>
              </div>
              <Link
                to="/profissionais"
                className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-widest font-semibold text-gdr-dark hover:text-gdr-beige transition-colors"
              >
                Ver todos
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link to={`/profissionais/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-gdr-gray">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 group-hover:scale-[1.03] ${p.isHonorary ? "grayscale" : ""}`}
                      />
                    </div>
                    <div className="pt-4 space-y-1">
                      <h3 className="text-sm font-sans font-medium text-gdr-dark group-hover:text-gdr-beige transition-colors">
                        {p.name}
                      </h3>
                      <p className="text-[11px] text-gdr-dark/60 leading-snug line-clamp-2">{p.area}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
