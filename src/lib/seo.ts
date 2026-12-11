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
